"use client";

import React from "react";
import Image from "next/image";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePathname, useParams, useRouter } from "next/navigation";
import { i18n, Locale } from "@/i18n/i18n.config";
import { setLocaleCookie } from "@/utils/cookies";

const LanguageSelector = () => {
  const { lang } = useParams();
  const router = useRouter();
  const pathName = usePathname();
  const currentLocale = (
    Array.isArray(lang) ? lang[0] : (lang ?? i18n.defaultLocale)
  ) as Locale;

  const redirectedPathName = (newLocale: string) => {
    const search =
      typeof window !== "undefined" ? window.location.search : "";
    if (!pathName) {
      return newLocale === i18n.defaultLocale
        ? `/${search}`
        : `/${newLocale}${search}`;
    }

    const segments = pathName.split("/");
    const firstSegment = segments[1];

    const hasLocalePrefix = i18n.locales.includes(firstSegment as Locale);
    const pathWithoutLocale = hasLocalePrefix
      ? segments.slice(2)
      : segments.slice(1);

    const rest = pathWithoutLocale.join("/");

    if (newLocale === i18n.defaultLocale) {
      return `/${rest}${search}`;
    }
    return `/${newLocale}${rest ? `/${rest}` : ""}${search}`;
  };

  const changeLanguageURL = (newLanguage: Locale) => {
    if (newLanguage === currentLocale) return;
    const url = redirectedPathName(newLanguage);
    setLocaleCookie(newLanguage);
    router.replace(url);
  };

  const languages = [
    {
      flag: (
        <Image
          className="w-5 h-4"
          src="/Menu/br.png"
          alt="Brazil flag"
          width={80}
          height={64}
        />
      ),
      name: "Português",
      value: "pt",
    },
    {
      flag: (
        <Image
          className="w-5 h-4"
          src="/Menu/us.png"
          alt="USA flag"
          width={80}
          height={64}
        />
      ),
      name: "English",
      value: "en",
    },
    {
      flag: (
        <Image
          className="w-5 h-4"
          src="/Menu/es.png"
          alt="Spain flag"
          width={80}
          height={64}
        />
      ),
      name: "Español",
      value: "es",
    },
  ];

  return (
    <Select
      onValueChange={changeLanguageURL}
      value={currentLocale}
    >
      <SelectTrigger className="h-9 w-auto min-w-[136px] gap-1.5 px-2.5 whitespace-nowrap bg-white/15 hover:bg-white/25 border-white/25 text-white dark:bg-white/10 dark:hover:bg-white/15 dark:border-white/15 dark:text-slate-100 transition-colors focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-0">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {languages.map(({ flag, name, value }, idx) => (
          <SelectItem key={idx} value={value}>
            <div className="flex gap-2 flex-row justify-center items-center">
              {flag}
              {name}
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default LanguageSelector;