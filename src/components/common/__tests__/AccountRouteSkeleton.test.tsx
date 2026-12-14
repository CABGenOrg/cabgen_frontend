import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { AccountRouteSkeleton } from "../Skeletons";

const mocks = vi.hoisted(() => ({
  pathname: "/account",
}));

vi.mock("next/navigation", () => ({
  usePathname: () => mocks.pathname,
}));

describe("AccountRouteSkeleton", () => {
  beforeEach(() => {
    mocks.pathname = "/account";
  });

  it.each([
    ["/account", "overview-skeleton"],
    ["/en/account", "overview-skeleton"],
    ["/account/admin", "admin-overview-skeleton"],
    ["/es/account/admin", "admin-overview-skeleton"],
    ["/account/admin/emails", "admin-emails-skeleton"],
    ["/account/my-account", "my-account-skeleton"],
    ["/account/security", "security-skeleton"],
    ["/account/sequences", "page-content-skeleton"],
    ["/account/admin/users", "page-content-skeleton"],
  ])("renders %s with %s", (pathname, testId) => {
    mocks.pathname = pathname;
    render(<AccountRouteSkeleton />);
    expect(screen.getByTestId(testId)).toBeInTheDocument();
  });
});
