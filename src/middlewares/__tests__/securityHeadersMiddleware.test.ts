import { NextMiddleware, NextRequest, NextResponse } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import securityHeadersMiddleware from "../securityHeadersMiddleware";
import { event, makeRequest } from "./makeRequest";

const getDirective = (csp: string | null | undefined, name: string) =>
  csp
    ?.split(";")
    .map((d) => d.trim())
    .find((d) => d.startsWith(`${name} `));

describe("securityHeadersMiddleware", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("sets a nonce-based Content-Security-Policy on request and response", async () => {
    vi.stubEnv("NODE_ENV", "production");
    let capturedNonce: string | null = null;
    let capturedCsp: string | null = null;

    const next = vi.fn(async (req: NextRequest) => {
      capturedNonce = req.headers.get("x-nonce");
      capturedCsp = req.headers.get("Content-Security-Policy");
      return NextResponse.next();
    });
    const middleware = securityHeadersMiddleware(
      next as unknown as NextMiddleware,
    );

    const response = await middleware(makeRequest("/"), event);

    const csp = response?.headers.get("Content-Security-Policy");
    expect(capturedNonce).toBeTruthy();
    expect(capturedCsp).toBe(csp);
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("font-src 'self' data: https://fonts.gstatic.com");

    const scriptSrc = getDirective(csp, "script-src");
    expect(scriptSrc).toContain(`'nonce-${capturedNonce}'`);
    expect(scriptSrc).toContain("'strict-dynamic'");
    expect(scriptSrc).not.toContain("'unsafe-inline'");
  });

  it("generates a unique nonce per request", async () => {
    const next = vi.fn(async () => NextResponse.next());
    const middleware = securityHeadersMiddleware(
      next as unknown as NextMiddleware,
    );

    const first = await middleware(makeRequest("/"), event);
    const second = await middleware(makeRequest("/"), event);

    expect(first?.headers.get("Content-Security-Policy")).not.toBe(
      second?.headers.get("Content-Security-Policy"),
    );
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
