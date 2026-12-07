import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import {
  useUrlQueryState,
  sanitizeReturnTo,
  buildReturnToHref,
  parsePositiveInt,
} from "../useUrlQueryState";

const mocks = vi.hoisted(() => ({
  pathname: "/account/analysis",
  search: "",
  push: vi.fn(),
  replace: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => mocks.pathname,
  useSearchParams: () => new URLSearchParams(mocks.search),
  useRouter: () => ({ push: mocks.push, replace: mocks.replace }),
}));

describe("useUrlQueryState", () => {
  beforeEach(() => {
    mocks.pathname = "/account/analysis";
    mocks.search = "";
    mocks.push.mockReset();
    mocks.replace.mockReset();
  });

  it("returns default values when searchParams is empty", () => {
    const { result } = renderHook(() =>
      useUrlQueryState({ q: "", type: "", page: "1" }),
    );
    expect(result.current.values).toEqual({ q: "", type: "", page: "1" });
    expect(result.current.queryString).toBe("");
  });

  it("initializes values from searchParams", () => {
    mocks.search = "q=KPC&type=assembly&page=3";
    const { result } = renderHook(() =>
      useUrlQueryState({ q: "", type: "", page: "1" }),
    );
    expect(result.current.values).toEqual({
      q: "KPC",
      type: "assembly",
      page: "3",
    });
    expect(result.current.queryString).toBe("q=KPC&type=assembly&page=3");
  });

  it("calls router.replace with scroll: false and omits default/empty values", () => {
    const { result } = renderHook(() =>
      useUrlQueryState({ q: "", type: "", page: "1" }),
    );

    act(() => {
      result.current.setParams({ q: "ecoli", page: "2" });
    });

    expect(mocks.replace).toHaveBeenCalledWith(
      "/account/analysis?q=ecoli&page=2",
      { scroll: false },
    );
    expect(result.current.values).toEqual({ q: "ecoli", type: "", page: "2" });

    act(() => {
      result.current.setParams({ q: "", page: "1" });
    });

    expect(mocks.replace).toHaveBeenLastCalledWith("/account/analysis", {
      scroll: false,
    });
  });

  it("preserves unrelated search params while updating managed params", () => {
    mocks.search = "from=admin";
    const { result } = renderHook(() =>
      useUrlQueryState({ q: "", page: "1" }),
    );

    act(() => {
      result.current.setParams({ q: "kleb" });
    });

    expect(mocks.replace).toHaveBeenCalledWith(
      "/account/analysis?from=admin&q=kleb",
      { scroll: false },
    );
    // queryString only includes active managed params
    expect(result.current.queryString).toBe("q=kleb");
  });

  it("resets all managed params on resetParams", () => {
    mocks.search = "q=abc&type=fastqc&page=4";
    const { result } = renderHook(() =>
      useUrlQueryState({ q: "", type: "", page: "1" }),
    );

    act(() => {
      result.current.resetParams();
    });

    expect(mocks.replace).toHaveBeenCalledWith("/account/analysis", {
      scroll: false,
    });
    expect(result.current.values).toEqual({ q: "", type: "", page: "1" });
  });

  it("syncs values when searchParams changes externally (back/forward)", () => {
    const { result, rerender } = renderHook(() =>
      useUrlQueryState({ q: "", page: "1" }),
    );
    expect(result.current.values).toEqual({ q: "", page: "1" });

    mocks.search = "q=restored&page=5";
    rerender();

    expect(result.current.values).toEqual({ q: "restored", page: "5" });
  });
});

describe("sanitizeReturnTo", () => {
  it("returns fallback when empty or invalid", () => {
    expect(sanitizeReturnTo(null, "/account/analysis")).toBe("/account/analysis");
    expect(sanitizeReturnTo("", "/account/analysis")).toBe("/account/analysis");
    expect(sanitizeReturnTo("https://evil.com/account", "/account/analysis")).toBe(
      "/account/analysis",
    );
    expect(sanitizeReturnTo("//evil.com/account", "/account/analysis")).toBe(
      "/account/analysis",
    );
    expect(sanitizeReturnTo("/login", "/account/analysis")).toBe(
      "/account/analysis",
    );
    expect(sanitizeReturnTo("/account-fake", "/account/analysis")).toBe(
      "/account/analysis",
    );
    expect(sanitizeReturnTo("/account\\evil", "/account/analysis")).toBe(
      "/account/analysis",
    );
  });

  it("allows valid /account paths and strips locale prefix", () => {
    expect(
      sanitizeReturnTo("/account/analysis?q=test&page=2", "/account/analysis"),
    ).toBe("/account/analysis?q=test&page=2");
    expect(
      sanitizeReturnTo(
        "/en/account/admin/analyses?type=assembly&page=3",
        "/account/admin/analyses",
      ),
    ).toBe("/account/admin/analyses?type=assembly&page=3");
    expect(
      sanitizeReturnTo("/es/account/sequences?q=sample", "/account/sequences"),
    ).toBe("/account/sequences?q=sample");
  });
});

describe("buildReturnToHref & parsePositiveInt", () => {
  it("builds locale-agnostic hrefs", () => {
    expect(buildReturnToHref("/account/analysis", "")).toBe("/account/analysis");
    expect(buildReturnToHref("/en/account/analysis", "q=a&page=2")).toBe(
      "/account/analysis?q=a&page=2",
    );
  });

  it("parses positive integers safely", () => {
    expect(parsePositiveInt(undefined)).toBe(1);
    expect(parsePositiveInt("0")).toBe(1);
    expect(parsePositiveInt("-5")).toBe(1);
    expect(parsePositiveInt("abc")).toBe(1);
    expect(parsePositiveInt("3")).toBe(3);
  });
});
