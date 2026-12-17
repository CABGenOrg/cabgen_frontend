"use client";

import React from "react";
import { usePathname } from "next/navigation";
import CustomLink from "@/components/common/CustomLink";
import {
  Users,
  Globe,
  Cpu,
  FlaskConical,
  HeartPulse,
  Bug,
  Microscope,
  MessageSquare,
  Mail,
  Dna,
  Search,
  ScrollText,
} from "lucide-react";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";

const adminTabs = [
  { icon: Users, href: "/account/admin/users", dictKey: "users" },
  { icon: Globe, href: "/account/admin/origins", dictKey: "origins" },
  { icon: Cpu, href: "/account/admin/sequencers", dictKey: "sequencers" },
  {
    icon: FlaskConical,
    href: "/account/admin/sample-sources",
    dictKey: "sampleSources",
  },
  {
    icon: HeartPulse,
    href: "/account/admin/health-services",
    dictKey: "healthServices",
  },
  {
    icon: Bug,
    href: "/account/admin/microorganisms",
    dictKey: "microorganisms",
  },
  {
    icon: Microscope,
    href: "/account/admin/laboratories",
    dictKey: "laboratories",
  },
  { icon: MessageSquare, href: "/account/admin/tickets", dictKey: "tickets" },
  { icon: Mail, href: "/account/admin/emails", dictKey: "emails" },
  { icon: Dna, href: "/account/admin/samples", dictKey: "allSamples" },
  { icon: Search, href: "/account/admin/analyses", dictKey: "allAnalyses" },
  { icon: ScrollText, href: "/account/admin/audit", dictKey: "audit" },
] as const;

const AdminNav = () => {
  const pathname = usePathname();
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict },
  } = getTranslateClient(lang);
  const dict = AccountDict.admin;

  return (
    <nav className="flex flex-wrap justify-center gap-1.5 p-2 mb-5 bg-muted/50 rounded-lg border border-border">
      {adminTabs.map(({ icon: Icon, href, dictKey }) => {
        const active = pathname.includes(href);
        const label =
          dictKey === "audit"
            ? dict.audit.title
            : dictKey === "emails"
              ? dict.emails.title
              : dict[dictKey];
        return (
          <CustomLink
            key={href}
            href={href}
            title={label}
            aria-label={label}
            aria-current={active ? "page" : undefined}
            className={`inline-flex items-center justify-center gap-1.5 h-9 w-9 md:h-auto md:w-auto md:px-3 md:py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cabgen-200 ${
              active
                ? "bg-cabgen-200 text-white shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-accent"
            }`}
          >
            <Icon size={16} className="shrink-0" />
            <span className="hidden md:inline">{label}</span>
          </CustomLink>
        );
      })}
    </nav>
  );
};

export default AdminNav;
