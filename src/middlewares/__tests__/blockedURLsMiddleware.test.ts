import { afterEach, describe, expect, it, vi } from "vitest";
import blockedURLsMiddleware from "../blockedURLsMiddleware";
import { event, makeNext, makeRequest } from "./makeRequest";

describe("blockedURLsMiddleware", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("redirects blocked URLs to home", async () => {
    vi.stubEnv("BLOCKED_URLS", "/admin");
    const middleware = blockedURLsMiddleware(makeNext());

    const response = await middleware(makeRequest("/admin"), event);

    expect(response?.headers.get("location")).toBe("http://localhost:3000/");
  });

  it("strips the non-default locale prefix before matching", async () => {
    vi.stubEnv("BLOCKED_URLS", "/admin");
    const middleware = blockedURLsMiddleware(makeNext());

    const response = await middleware(makeRequest("/en/admin"), event);

    expect(response?.headers.get("location")).toBe(
      "http://localhost:3000/en",
    );
  });

  it("matches case-insensitively", async () => {
    vi.stubEnv("BLOCKED_URLS", "/admin");
    const middleware = blockedURLsMiddleware(makeNext());

    const response = await middleware(makeRequest("/ADMIN"), event);

    expect(response?.headers.get("location")).toBe("http://localhost:3000/");
  });

  it("escapes regex special characters in patterns", async () => {
    vi.stubEnv("BLOCKED_URLS", "/foo.bar");
    const next = makeNext();
    const middleware = blockedURLsMiddleware(next);

    const response = await middleware(makeRequest("/foo.bar"), event);
    await middleware(makeRequest("/fooxbar"), event);

    expect(response?.headers.get("location")).toBe("http://localhost:3000/");
    expect(next).toHaveBeenCalledTimes(1);
  });

  it("does not block URLs with a different path segment", async () => {
    vi.stubEnv("BLOCKED_URLS", "/admin");
    const next = makeNext();
    const middleware = blockedURLsMiddleware(next);

    await middleware(makeRequest("/about"), event);

    expect(next).toHaveBeenCalledTimes(1);
  });

  it("still matches default-locale-prefixed paths", async () => {
    vi.stubEnv("BLOCKED_URLS", "/account");
    const middleware = blockedURLsMiddleware(makeNext());

    const response = await middleware(makeRequest("/pt/account"), event);

    expect(response?.headers.get("location")).toBe("http://localhost:3000/");
  });

  it("calls next when BLOCKED_URLS is unset", async () => {
    const next = makeNext();
    const middleware = blockedURLsMiddleware(next);

    await middleware(makeRequest("/admin"), event);

    expect(next).toHaveBeenCalledTimes(1);
  });

  it("calls next when BLOCKED_URLS has no usable patterns", async () => {
    vi.stubEnv("BLOCKED_URLS", " , ");
    const next = makeNext();
    const middleware = blockedURLsMiddleware(next);

    await middleware(makeRequest("/admin"), event);

    expect(next).toHaveBeenCalledTimes(1);
  });
});
