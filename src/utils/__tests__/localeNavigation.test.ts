import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { switchLocale } from "../localeNavigation";

describe("switchLocale", () => {
  const navigateMock = vi.fn();
  const fetchMock = vi.fn();

  beforeEach(() => {
    navigateMock.mockReset();
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("posts the new locale to /api/locale and navigates to targetUrl", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ locale: "pt" })));

    await switchLocale("pt", "/about", navigateMock);

    expect(fetchMock).toHaveBeenCalledWith("/api/locale", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ locale: "pt" }),
    });
    expect(navigateMock).toHaveBeenCalledWith("/about");
  });

  it("still navigates to targetUrl if the /api/locale request fails", async () => {
    fetchMock.mockRejectedValue(new Error("network down"));

    await switchLocale("en", "/en/about", navigateMock);

    expect(navigateMock).toHaveBeenCalledWith("/en/about");
  });
});
