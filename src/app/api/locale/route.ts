import { NextRequest, NextResponse } from "next/server";
import { i18n, type Locale } from "@/i18n/i18n.config";

const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export async function POST(request: NextRequest) {
  let body: { locale?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const locale = body?.locale;
  if (
    typeof locale !== "string" ||
    !(i18n.locales as readonly string[]).includes(locale)
  ) {
    return NextResponse.json({ error: "Invalid locale" }, { status: 400 });
  }

  const res = NextResponse.json({ locale: locale as Locale }, { status: 200 });
  res.headers.set("Cache-Control", "private, no-store");
  res.cookies.set("NEXT_LOCALE", locale, {
    path: "/",
    maxAge: LOCALE_COOKIE_MAX_AGE,
    httpOnly: true,
    sameSite: "lax",
    secure:
      request.nextUrl.protocol === "https:" ||
      request.headers.get("x-forwarded-proto") === "https",
  });
  return res;
}
