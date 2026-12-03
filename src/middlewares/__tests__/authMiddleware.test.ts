import { describe, expect, it } from "vitest";
import authMiddleware from "../authMiddleware";
import { event, makeNext, makeRequest } from "./makeRequest";

describe("authMiddleware", () => {
  it("redirects account pages to login when no cookies", async () => {
    const middleware = authMiddleware(makeNext());
    const request = makeRequest("/account");

    const response = await middleware(request, event);

    expect(response?.headers.get("location")).toBe(
      "http://localhost:3000/login",
    );
    expect(response?.status).toBe(307);
  });

  it("redirects nested account pages to login when no cookies", async () => {
    const middleware = authMiddleware(makeNext());
    const request = makeRequest("/account/samples");

    const response = await middleware(request, event);

    expect(response?.headers.get("location")).toBe(
      "http://localhost:3000/login",
    );
  });

  it("preserves the locale when redirecting", async () => {
    const middleware = authMiddleware(makeNext());
    const request = makeRequest("/en/account");

    const response = await middleware(request, event);

    expect(response?.headers.get("location")).toBe(
      "http://localhost:3000/en/login",
    );
  });

  it("calls next when the access cookie is present", async () => {
    const next = makeNext();
    const middleware = authMiddleware(next);
    const request = makeRequest("/account", {
      cookies: { AccessCookie: "token" },
    });

    const response = await middleware(request, event);

    expect(response).toBe(next.mock.results[0]?.value);
  });

  it("calls next when only the refresh cookie is present", async () => {
    const next = makeNext();
    const middleware = authMiddleware(next);
    const request = makeRequest("/account", {
      cookies: { RefreshCookie: "token" },
    });

    middleware(request, event);

    expect(next).toHaveBeenCalledTimes(1);
  });

  it("calls next for non-account pages without cookies", async () => {
    const next = makeNext();
    const middleware = authMiddleware(next);

    await middleware(makeRequest("/about"), event);

    expect(next).toHaveBeenCalledTimes(1);
  });
});
