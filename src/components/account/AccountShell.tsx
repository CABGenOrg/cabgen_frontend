"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  UserCog,
  DnaIcon,
  LucideSearch,
  LayoutDashboard,
  Shield,
  LockIcon,
  PanelLeft,
} from "lucide-react";
import { Sidebar, SidebarItem } from "@/components/account/Sidebar";
import AdminNav from "@/components/account/admin/AdminNav";
import { useAuth } from "@/providers/AuthContext";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import { i18n } from "@/i18n/i18n.config";
import Breadcrumbs, {
  type BreadcrumbItem,
} from "@/components/layout/Breadcrumbs";
import Loading from "@/components/common/Loading";
import { sanitizeReturnTo } from "@/hooks/useUrlQueryState";

interface SidebarLink {
  linkName: string;
  icon: React.ReactNode;
  link: string;
  disabled: boolean;
}

const AccountShell = ({ children }: { children: React.ReactNode }) => {
  const lang = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const {
    dictionary: { Account: AccountDict, General, Errors },
  } = getTranslateClient(lang);
  const {
    user,
    isAuthenticated,
    isLoading,
    isServiceUnavailable,
    refetchMe,
  } = useAuth();
  const isAdmin = user?.user_role === "Admin";
  const isAdminSection = pathname.includes("/account/admin/");
  const segments = pathname.split("/").filter(Boolean);
  const accountIdx = segments.indexOf("account");
  const rel = accountIdx >= 0 ? segments.slice(accountIdx) : segments;
  const isAnalysisDetail = rel.length === 3 && rel[1] === "analysis";
  const fromAdmin = searchParams.get("from") === "admin";
  const isAdminAnalysisDetail = isAnalysisDetail && fromAdmin;

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !isServiceUnavailable) {
      const loginPath =
        lang === i18n.defaultLocale ? "/login" : `/${lang}/login`;
      router.replace(loginPath);
    }
  }, [isLoading, isAuthenticated, isServiceUnavailable, lang, router]);

  const breadcrumbs = useMemo<BreadcrumbItem[]>(() => {
    const adminLabels: Record<string, string> = {
      users: AccountDict.admin.users,
      origins: AccountDict.admin.origins,
      sequencers: AccountDict.admin.sequencers,
      "sample-sources": AccountDict.admin.sampleSources,
      microorganisms: AccountDict.admin.microorganisms,
      laboratories: AccountDict.admin.laboratories,
      "health-services": AccountDict.admin.healthServices,
      samples: AccountDict.admin.allSamples,
      analyses: AccountDict.admin.allAnalyses,
      tickets: AccountDict.admin.tickets,
      emails: AccountDict.admin.emails.title,
      audit: AccountDict.admin.audit.title,
    };

    const crumbMap: Record<string, string> = {
      account: AccountDict.sidebar.overview,
      sequences: AccountDict.sidebar.sequences,
      analysis: AccountDict.sidebar.analysis,
      "my-account": AccountDict.sidebar.myAccount,
      security: AccountDict.sidebar.security,
      admin: AccountDict.sidebar.admin,
      ...adminLabels,
    };

    const segments = pathname.split("/").filter(Boolean);
    const items: BreadcrumbItem[] = [];
    let currentPath = "";

    for (const segment of segments) {
      if ((i18n.locales as readonly string[]).includes(segment)) continue;
      currentPath += `/${segment}`;
      const label = crumbMap[segment];
      if (!label) continue;
      items.push({ label, href: currentPath });
    }

    const accountIdx = segments.indexOf("account");
    const rel = accountIdx >= 0 ? segments.slice(accountIdx) : segments;
    if (rel.length === 3 && rel[1] === "analysis") {
      const detailLabel = AccountDict.analyses.detail.title;
      const fromAdmin = searchParams.get("from") === "admin";
      const fallbackHref = fromAdmin
        ? "/account/admin/analyses"
        : "/account/analysis";
      const backHref = sanitizeReturnTo(
        searchParams.get("returnTo"),
        fallbackHref,
      );
      if (fromAdmin) {
        return [
          { label: AccountDict.sidebar.overview, href: "/account" },
          { label: AccountDict.sidebar.admin, href: "/account/admin" },
          {
            label: AccountDict.admin.allAnalyses,
            href: backHref,
          },
          { label: detailLabel },
        ];
      }
      return [
        { label: AccountDict.sidebar.overview, href: "/account" },
        { label: AccountDict.sidebar.analysis, href: backHref },
        { label: detailLabel },
      ];
    }

    return items.map((item, idx) =>
      idx === items.length - 1 ? { label: item.label } : item,
    );
  }, [pathname, AccountDict, searchParams]);

  const sidebarLinks: SidebarLink[] = [
    {
      linkName: AccountDict.sidebar.overview,
      link: "/account",
      icon: <LayoutDashboard size={22} />,
      disabled: false,
    },
    {
      linkName: AccountDict.sidebar.sequences,
      link: "/account/sequences",
      icon: <DnaIcon size={22} />,
      disabled: false,
    },
    {
      linkName: AccountDict.sidebar.analysis,
      link: "/account/analysis",
      icon: <LucideSearch size={22} />,
      disabled: false,
    },
    {
      linkName: AccountDict.sidebar.myAccount,
      link: "/account/my-account",
      icon: <UserCog size={22} />,
      disabled: false,
    },
    {
      linkName: AccountDict.sidebar.security,
      link: "/account/security",
      icon: <LockIcon size={22} />,
      disabled: false,
    },
  ];

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center py-16">
        <Loading />
      </div>
    );
  }

  if (isServiceUnavailable) {
    return (
      <div
        role="alert"
        className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center"
      >
        <h1 className="text-xl font-semibold">
          {Errors.serviceUnavailableTitle}
        </h1>
        <p>{Errors.serviceUnavailableDescription}</p>
        <button
          type="button"
          onClick={refetchMe}
          className="rounded-lg bg-cabgen-400 px-4 py-2 text-white hover:bg-cabgen-300 transition-colors"
        >
          {Errors.retry}
        </button>
      </div>
    );
  }

  if (!user) return null;

  const currentSection = breadcrumbs[breadcrumbs.length - 1]?.label;

  return (
    <div className="flex flex-col md:flex-row gap-3 md:gap-5 flex-1">
      <div className="md:hidden sticky top-20 z-20 flex items-center gap-3 px-4 py-2.5 bg-card border-b border-border">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="inline-flex items-center justify-center h-9 w-9 rounded-lg bg-cabgen-400 dark:bg-slate-800 text-white hover:bg-cabgen-500 dark:hover:bg-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cabgen-200"
          aria-label={General.openMenu}
        >
          <PanelLeft size={19} />
        </button>
        {currentSection && (
          <span className="text-sm font-medium text-foreground truncate">
            {currentSection}
          </span>
        )}
      </div>

      <Sidebar
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      >
        {sidebarLinks.slice(0, 3).map(({ linkName, icon, link, disabled }) => (
          <SidebarItem
            key={link}
            icon={icon}
            text={linkName}
            href={link}
            disabled={disabled}
            active={
              link === "/account/analysis" && isAdminAnalysisDetail
                ? false
                : undefined
            }
          />
        ))}
        <li
          aria-hidden="true"
          className="my-2 border-t border-white/15 dark:border-border"
        />
        {sidebarLinks.slice(3).map(({ linkName, icon, link, disabled }) => (
          <SidebarItem
            key={link}
            icon={icon}
            text={linkName}
            href={link}
            disabled={disabled}
          />
        ))}
        {isAdmin && (
          <SidebarItem
            icon={<Shield size={22} />}
            text={AccountDict.sidebar.admin}
            href="/account/admin"
            active={isAdminAnalysisDetail ? true : undefined}
          />
        )}
      </Sidebar>
      <div className="w-full py-3 md:py-5 px-4 md:px-0 md:pr-4 min-w-0">
        <Breadcrumbs items={breadcrumbs} />
        {isAdminSection && <AdminNav />}
        {children}
      </div>
    </div>
  );
};

export default AccountShell;
