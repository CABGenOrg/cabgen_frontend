import { i18n, Locale } from "@/i18n/i18n.config";
import {
  NextFetchEvent,
  NextMiddleware,
  NextRequest,
  NextResponse,
} from "next/server";
import { MiddlewareFactory } from "./chain";
import { match as matchLocale } from "@formatjs/intl-localematcher";
import Negotiator from "negotiator";

const PUBLIC_FILE = /\.(.*)$/;
const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

const getLocaleCookieOptions = (request: NextRequest) => ({
  path: "/",
  maxAge: LOCALE_COOKIE_MAX_AGE,
  httpOnly: true,
  sameSite: "lax" as const,
  secure:
    request.nextUrl.protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https",
});

const withRequestLocaleCookie = (request: NextRequest, locale: string) => {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-locale", locale);
  const filteredCookie = (request.headers.get("cookie") ?? "")
    .split(/;\s*/)
    .filter((c) => c && !c.startsWith("NEXT_LOCALE="))
    .join("; ");
  requestHeaders.set(
    "cookie",
    filteredCookie
      ? `NEXT_LOCALE=${locale}; ${filteredCookie}`
      : `NEXT_LOCALE=${locale}`,
  );
  return requestHeaders;
};

export const getLocale = (request: NextRequest): string | undefined => {
  const negotiatorHeaders: Record<string, string> = {};
  request.headers.forEach((value, key) => (negotiatorHeaders[key] = value));
  const locales: string[] = [...i18n.locales];
  const languages = new Negotiator({ headers: negotiatorHeaders }).languages();
  try {
    const locale = matchLocale(languages, locales, i18n.defaultLocale);
    return locale;
  } catch {
    return i18n.defaultLocale;
  }
};

const languageMiddleware: MiddlewareFactory = (next: NextMiddleware) => {
  return async (request: NextRequest, _next: NextFetchEvent) => {
    const pathname = request.nextUrl.pathname;

    if (PUBLIC_FILE.test(pathname)) {
      return;
    }

    const pathnameIsMissingLocale = i18n.locales.every(
      (locale) =>
        !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`,
    );

    if (pathnameIsMissingLocale) {
      const cookieLocale = request.cookies.get("NEXT_LOCALE")?.value;
      const locale =
        cookieLocale && i18n.locales.includes(cookieLocale as Locale)
          ? cookieLocale
          : (getLocale(request) ?? i18n.defaultLocale);
      const search = request.nextUrl.search;

      if (locale === i18n.defaultLocale) {
        const targetPath = pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
        const newURL = new URL(`${targetPath}${search}`, request.url);
        const requestHeaders = withRequestLocaleCookie(request, locale);
        const res = NextResponse.rewrite(newURL, {
          request: { headers: requestHeaders },
        });
        res.cookies.set("NEXT_LOCALE", locale, getLocaleCookieOptions(request));
        res.headers.set("x-locale", locale);
        return res;
      }

      const newURL = new URL(
        `/${locale}${pathname.startsWith("/") ? "" : "/"}${pathname}${search}`,
        request.url,
      );
      const res = NextResponse.redirect(newURL);
      res.headers.set("Cache-Control", "private, no-store");
      return res;
    }

    const defaultLocalePrefix = `/${i18n.defaultLocale}`;
    if (
      pathname === defaultLocalePrefix ||
      pathname.startsWith(`${defaultLocalePrefix}/`)
    ) {
      const strippedPath = pathname.slice(defaultLocalePrefix.length) || "/";
      const newURL = new URL(
        `${strippedPath}${request.nextUrl.search}`,
        request.url,
      );
      const res = NextResponse.redirect(newURL);
      res.cookies.set(
        "NEXT_LOCALE",
        i18n.defaultLocale,
        getLocaleCookieOptions(request),
      );
      res.headers.set("Cache-Control", "private, no-store");
      return res;
    }

    // Path has locale prefix (e.g. /en/..., /es/...) — last middleware: propagate locale
    // to RSC via supported mechanism (NextResponse.next with request headers). The locale
    // is injected into the request Cookie header (replacing any existing NEXT_LOCALE) so
    // server components and the not-found boundary read it via cookies().
    const localeFromPath = pathname.split("/")[1];
    if ((i18n.locales as readonly string[]).includes(localeFromPath)) {
      const requestHeaders = withRequestLocaleCookie(request, localeFromPath);
      const res = NextResponse.next({ request: { headers: requestHeaders } });
      res.cookies.set(
        "NEXT_LOCALE",
        localeFromPath,
        getLocaleCookieOptions(request),
      );
      res.headers.set("x-locale", localeFromPath);
      return res;
    }

    return next(request, _next);
  };
};

export default languageMiddleware;
