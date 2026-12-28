import { describe, expect, it, vi } from "vitest";
import { switchLocale } from "../localeNavigation";

describe("switchLocale", () => {
  it("navigates to targetUrl via the provided navigate callback", () => {
    const navigateMock = vi.fn();

    switchLocale("/pt/about", navigateMock);

    expect(navigateMock).toHaveBeenCalledTimes(1);
    expect(navigateMock).toHaveBeenCalledWith("/pt/about");
  });
});
