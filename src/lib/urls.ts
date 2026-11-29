import { NextRequest } from "next/server";
import { i18n } from "@/i18n/i18n.config";

export const buildURLWithLanguage = (request: NextRequest, URLPath: string) => {
  const firstSegment = request.nextUrl.pathname.split("/")[1];
  const isValidLocale = (i18n.locales as readonly string[]).includes(
    firstSegment,
  );

  const lang = isValidLocale ? firstSegment : i18n.defaultLocale;
  const prefix = lang === i18n.defaultLocale ? "" : `/${lang}`;
  const path = URLPath === "/" ? "" : URLPath;

  return new URL(`${prefix}${path}` || "/", request.url);
};

export const getSafeExternalUrl = (
  raw: string | undefined,
  fallback = "",
): string => {
  if (!raw) return fallback;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return fallback;
    }
    return parsed.toString();
  } catch {
    return fallback;
  }
};
