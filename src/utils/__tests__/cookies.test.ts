import { describe, expect, it, vi } from "vitest";
import { setLocaleCookie } from "../cookies";

describe("setLocaleCookie", () => {
  it("sets NEXT_LOCALE cookie", () => {
    setLocaleCookie("pt");
    expect(document.cookie).toContain("NEXT_LOCALE=pt");
  });

  it("overwrites previous locale", () => {
    setLocaleCookie("pt");
    setLocaleCookie("en");
    expect(document.cookie).toContain("NEXT_LOCALE=en");
    expect(document.cookie).not.toContain("NEXT_LOCALE=pt");
  });

  it("writes a year-long cookie without Secure over http", () => {
    const setter = vi.fn();
    Object.defineProperty(document, "cookie", {
      configurable: true,
      set: setter,
      get: () => "",
    });

    setLocaleCookie("en");

    expect(setter).toHaveBeenCalledWith(
      "NEXT_LOCALE=en; path=/; max-age=31536000; SameSite=Lax",
    );
    Reflect.deleteProperty(document, "cookie");
  });
});
