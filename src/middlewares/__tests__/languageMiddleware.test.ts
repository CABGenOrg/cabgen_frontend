import { describe, expect, it } from "vitest";
import type { NextResponse } from "next/server";
import languageMiddleware, { getLocale } from "../languageMiddleware";
import { event, makeNext, makeRequest } from "./makeRequest";

// middleware return type is Response | NextResponse; only NextResponse has cookies
const cookiesOf = (response: unknown) => (response as NextResponse).cookies;

describe("languageMiddleware", () => {
  it("returns no response for public files", async () => {
    const middleware = languageMiddleware(makeNext());

    const response = await middleware(makeRequest("/favicon.ico"), event);

    expect(response).toBeUndefined();
  });

  it("rewrites locale-less paths to the default locale", async () => {
    const middleware = languageMiddleware(makeNext());

    const response = await middleware(makeRequest("/"), event);

    expect(response?.headers.get("x-middleware-rewrite")).toBe(
      "http://localhost:3000/pt",
    );
    expect(response?.headers.get("location")).toBeNull();
    expect(response?.headers.get("x-locale")).toBe("pt");
    expect(cookiesOf(response).get("NEXT_LOCALE")?.value).toBe("pt");
    expect(cookiesOf(response).get("NEXT_LOCALE")?.httpOnly).toBe(true);
  });

  it("redirects to the negotiated non-default locale", async () => {
    const middleware = languageMiddleware(makeNext());

    const response = await middleware(
      makeRequest("/about", { headers: { "accept-language": "en" } }),
      event,
    );

    expect(response?.headers.get("location")).toBe(
      "http://localhost:3000/en/about",
    );
    expect(response?.headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("keeps the search string when redirecting", async () => {
    const middleware = languageMiddleware(makeNext());

    const response = await middleware(
      makeRequest("/about?tab=1", { headers: { "accept-language": "es" } }),
      event,
    );

    expect(response?.headers.get("location")).toBe(
      "http://localhost:3000/es/about?tab=1",
    );
  });

  it("prefers the NEXT_LOCALE cookie over negotiation", async () => {
    const middleware = languageMiddleware(makeNext());

    const response = await middleware(
      makeRequest("/about", {
        headers: { "accept-language": "pt" },
        cookies: { NEXT_LOCALE: "en" },
      }),
      event,
    );

    expect(response?.headers.get("location")).toBe(
      "http://localhost:3000/en/about",
    );
  });

  it("redirects the default-locale prefix to the bare path", async () => {
    const middleware = languageMiddleware(makeNext());

    const response = await middleware(makeRequest("/pt"), event);

    expect(response?.headers.get("location")).toBe("http://localhost:3000/");
    expect(cookiesOf(response).get("NEXT_LOCALE")?.value).toBe("pt");
    expect(cookiesOf(response).get("NEXT_LOCALE")?.httpOnly).toBe(true);
    expect(response?.headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("strips the default-locale prefix from nested paths", async () => {
    const middleware = languageMiddleware(makeNext());

    const response = await middleware(makeRequest("/pt/about"), event);

    expect(response?.headers.get("location")).toBe(
      "http://localhost:3000/about",
    );
  });

  it("propagates non-default locales through request headers", async () => {
    const next = makeNext();
    const middleware = languageMiddleware(next);

    const response = await middleware(makeRequest("/es/about"), event);

    expect(next).not.toHaveBeenCalled();
    expect(response?.headers.get("x-locale")).toBe("es");
    expect(cookiesOf(response).get("NEXT_LOCALE")?.value).toBe("es");
    expect(cookiesOf(response).get("NEXT_LOCALE")?.httpOnly).toBe(true);
    expect(
      response?.headers.get("x-middleware-request-cookie"),
    ).toContain("NEXT_LOCALE=es");
  });
});

describe("getLocale", () => {
  it("matches a supported language from accept-language", async () => {
    expect(
      getLocale(
        makeRequest("/about", {
          headers: { "accept-language": "es-ES,es;q=0.9,en;q=0.8" },
        }),
      ),
    ).toBe("es");
  });

  it("falls back to the default locale on unmatched languages", async () => {
    expect(getLocale(makeRequest("/about"))).toBe("pt");
  });
});
