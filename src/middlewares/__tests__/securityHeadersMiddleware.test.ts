import { NextMiddleware, NextResponse } from "next/server";
import { describe, expect, it, vi } from "vitest";
import securityHeadersMiddleware from "../securityHeadersMiddleware";
import { event, makeRequest } from "./makeRequest";

describe("securityHeadersMiddleware", () => {
  it("sets the Content-Security-Policy header on the next response", async () => {
    const next = vi.fn(async () => NextResponse.next());
    const middleware = securityHeadersMiddleware(
      next as unknown as NextMiddleware,
    );

    const response = await middleware(makeRequest("/"), event);

    const csp = response?.headers.get("Content-Security-Policy");
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("script-src");
    expect(csp).toContain("font-src 'self' data: https://fonts.gstatic.com");
    expect(csp).toContain("frame-src 'none'");
  });

  it("returns undefined responses unchanged", async () => {
    const next = vi.fn(async () => undefined);
    const middleware = securityHeadersMiddleware(
      next as unknown as NextMiddleware,
    );

    const response = await middleware(makeRequest("/favicon.ico"), event);

    expect(response).toBeUndefined();
  });
});
