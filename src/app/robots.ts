import type { MetadataRoute } from "next";
import { getPublicRuntimeConfig } from "@/lib/runtimeConfig";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getPublicRuntimeConfig().officialUrl.replace(/\/+$/, "");

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/account/",
        "/api/",
        "/maintenance",
        "/reset-password",
        "/confirm-email-update",
        "/tickets/",
      ],
    },
    ...(baseUrl ? { sitemap: `${baseUrl}/sitemap.xml` } : {}),
  };
}
