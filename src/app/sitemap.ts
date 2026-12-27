import type { MetadataRoute } from "next";
import { i18n } from "@/i18n/i18n.config";
import { getPublicRuntimeConfig } from "@/lib/runtimeConfig";

export const dynamic = "force-dynamic";

const PUBLIC_ROUTES = [
  "",
  "/about",
  "/network",
  "/dashboard",
  "/faq",
  "/contact",
  "/privacy-policy",
  "/terms-of-use",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getPublicRuntimeConfig().officialUrl.replace(/\/+$/, "");
  if (!baseUrl) return [];

  const lastModified = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const route of PUBLIC_ROUTES) {
    for (const locale of i18n.locales) {
      const url =
        locale === i18n.defaultLocale
          ? `${baseUrl}${route || "/"}`
          : `${baseUrl}/${locale}${route}`;
      entries.push({ url, lastModified });
    }
  }

  return entries;
}
