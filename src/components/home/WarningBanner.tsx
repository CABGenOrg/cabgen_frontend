"use client";

import React, { useMemo } from "react";
import { useGetHealthQuery } from "@/redux/services/health/healthService";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import { getSafeExternalUrl } from "@/lib/urls";

export interface WarningBannerProps {
  officialUrl?: string;
  warningKey?: string;
}

const renderMessage = (message: string, url: string): React.ReactNode => {
  const parts = message.split("{link}");
  if (parts.length !== 2) return message;

  const [before, rest] = parts;
  const [linkText, after] = rest.split("{endLink}");

  return (
    <>
      {before}
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="underline hover:text-yellow-400 transition-colors"
      >
        {linkText}
      </a>
      {after}
    </>
  );
};

const WarningBanner = ({ officialUrl, warningKey }: WarningBannerProps) => {
  const lang = useLanguage();
  const { dictionary } = getTranslateClient(lang);
  const { data: health, isLoading } = useGetHealthQuery();
  const safeOfficialUrl = getSafeExternalUrl(officialUrl, "#");

  const messageKey = useMemo(() => {
    if (health?.message && health.message !== "ok") {
      return health.message;
    }
    return warningKey || null;
  }, [health, warningKey]);

  if (isLoading || !messageKey) return null;

  const warnings = dictionary.warnings as Record<string, string>;
  const message = warnings[messageKey];
  if (!message) return null;

  return (
    <div
      className="bg-red-600 text-white text-center py-3 px-4"
      role="alert"
      aria-live="polite"
    >
      <div className="md:text-lg">
        {renderMessage(message, safeOfficialUrl)}
      </div>
    </div>
  );
};

export default WarningBanner;
