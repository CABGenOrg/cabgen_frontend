import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { POST } from "../route";

const makeJsonRequest = (
  body: string,
  headers: Record<string, string> = {},
  url = "http://localhost:3000/api/locale",
) =>
  new NextRequest(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body,
  });

describe("POST /api/locale", () => {
  it.each(["pt", "en", "es"])(
    "sets HttpOnly NEXT_LOCALE cookie for valid locale '%s'",
    async (locale) => {
      const res = await POST(makeJsonRequest(JSON.stringify({ locale })));

      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ locale });
      expect(res.headers.get("Cache-Control")).toBe("private, no-store");
      const cookie = res.cookies.get("NEXT_LOCALE");
      expect(cookie?.value).toBe(locale);
      expect(cookie?.httpOnly).toBe(true);
      expect(cookie?.sameSite).toBe("lax");
      expect(cookie?.path).toBe("/");
      expect(cookie?.secure).toBe(false);
    },
  );

  it("marks cookie secure when x-forwarded-proto is https", async () => {
    const res = await POST(
      makeJsonRequest(JSON.stringify({ locale: "pt" }), {
        "x-forwarded-proto": "https",
      }),
    );

    expect(res.status).toBe(200);
    expect(res.cookies.get("NEXT_LOCALE")?.secure).toBe(true);
  });

  it("returns 400 for unsupported or missing locale", async () => {
    const unsupported = await POST(
      makeJsonRequest(JSON.stringify({ locale: "fr" })),
    );
    expect(unsupported.status).toBe(400);

    const missing = await POST(makeJsonRequest(JSON.stringify({})));
    expect(missing.status).toBe(400);
  });

  it("returns 400 for invalid JSON body", async () => {
    const res = await POST(makeJsonRequest("{invalid"));
    expect(res.status).toBe(400);
  });
});
