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
    <nav className="flex flex-wrap justify-center gap-1 p-2 mb-4 bg-muted/50 rounded-lg border border-border">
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
            className={`h-10 w-10 inline-flex items-center justify-center rounded-md transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cabgen-200 ${
              active
                ? "bg-cabgen-200 text-white ring-2 ring-cabgen-200 ring-offset-1"
                : "text-muted-foreground hover:bg-accent"
            }`}
          >
            <Icon size={18} />
          </CustomLink>
        );
      })}
    </nav>
  );
};

export default AdminNav;
