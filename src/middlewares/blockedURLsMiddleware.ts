import { MiddlewareFactory } from "./chain";
import {
  NextFetchEvent,
  NextMiddleware,
  NextRequest,
  NextResponse,
} from "next/server";
import { buildURLWithLanguage } from "@/lib/urls";
import { i18n } from "@/i18n/i18n.config";

const nonDefaultLocales = i18n.locales.filter(
  (locale) => locale !== i18n.defaultLocale,
);
const localePrefixRegex = new RegExp(
  `^/(${nonDefaultLocales.join("|")})(?=/|$)`,
);

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

let cachedRaw = "";
let cachedRegex: RegExp | null = null;

const getBlockedRegex = (raw: string): RegExp | null => {
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    const patterns = raw
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean)
      .map(escapeRegex);
    cachedRegex = patterns.length > 0 ? new RegExp(patterns.join("|"), "i") : null;
  }
  return cachedRegex;
};

const blockedURLsMiddleware: MiddlewareFactory = (next: NextMiddleware) => {
  return async (request: NextRequest, _next: NextFetchEvent) => {
    const blockedURLs = process.env.BLOCKED_URLS || "";
    const regex = getBlockedRegex(blockedURLs);

    if (regex) {
      const pathWithoutLocale =
        request.nextUrl.pathname.replace(localePrefixRegex, "") || "/";

      if (regex.test(pathWithoutLocale)) {
        return NextResponse.redirect(buildURLWithLanguage(request, "/"));
      }
    }

    return next(request, _next);
  };
};

export default blockedURLsMiddleware;
