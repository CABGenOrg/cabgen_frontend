import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import AdminSessionRefresh from "../AdminSessionRefresh";

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  refresh: vi.fn(),
  replace: vi.fn(),
  auth: {
    user: null as { username: string; user_role: string } | null,
    isLoading: false,
  },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mocks.push,
    refresh: mocks.refresh,
    replace: mocks.replace,
  }),
}));

vi.mock("@/providers/AuthContext", () => ({
  useAuth: () => mocks.auth,
}));

vi.mock("@/components/common/Loading", () => ({
  default: () => <div data-testid="loading" />,
}));

describe("AdminSessionRefresh", () => {
  beforeEach(() => {
    mocks.auth.user = null;
    mocks.auth.isLoading = false;
    mocks.push.mockReset();
    mocks.refresh.mockReset();
    mocks.replace.mockReset();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders Loading while auth is loading", () => {
    mocks.auth.isLoading = true;
    render(<AdminSessionRefresh />);
    expect(screen.getByTestId("loading")).toBeTruthy();
    expect(mocks.refresh).not.toHaveBeenCalled();
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("refreshes the router exactly once for an admin user", async () => {
    mocks.auth.user = { username: "ana", user_role: "Admin" };
    mocks.auth.isLoading = true;
    const { rerender } = render(<AdminSessionRefresh />);

    mocks.auth.isLoading = false;
    rerender(<AdminSessionRefresh />);
    await vi.waitFor(() => expect(mocks.refresh).toHaveBeenCalledTimes(1));

    // new user object re-runs the effect; the ref guard keeps it at one
    mocks.auth.user = { username: "ana", user_role: "Admin" };
    rerender(<AdminSessionRefresh />);
    expect(mocks.refresh).toHaveBeenCalledTimes(1);
  });

  it("redirects non-admin users to /account", async () => {
    mocks.auth.user = { username: "maria", user_role: "User" };
    render(<AdminSessionRefresh />);
    await vi.waitFor(() =>
      expect(mocks.replace).toHaveBeenCalledWith("/account"),
    );
    expect(mocks.refresh).not.toHaveBeenCalled();
  });

  it("does not redirect admin users to /account", async () => {
    mocks.auth.user = { username: "ana", user_role: "Admin" };
    render(<AdminSessionRefresh />);
    await vi.waitFor(() => expect(mocks.refresh).toHaveBeenCalled());
    expect(mocks.replace).not.toHaveBeenCalled();
  });
});
