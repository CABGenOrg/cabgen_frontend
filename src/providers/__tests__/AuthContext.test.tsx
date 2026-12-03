import "@testing-library/jest-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { AuthProvider, useAuth } from "../AuthContext";

const mocks = vi.hoisted(() => ({
  query: {
    data: undefined as unknown,
    error: undefined as unknown,
    isLoading: false,
    isUninitialized: false,
    refetch: vi.fn(),
  },
  pathname: "/",
}));

vi.mock("next/navigation", () => ({
  usePathname: () => mocks.pathname,
}));

vi.mock("@/redux/services/auth/authService", () => ({
  useGetMeQuery: () => mocks.query,
}));

const user = { id: "1", username: "alice", user_role: "user" };

const Probe = () => {
  const { user, isAuthenticated, isLoading, isServiceUnavailable, refetchMe } =
    useAuth();
  return (
    <div>
      <span>{user?.username ?? "none"}</span>
      <span>{isAuthenticated ? "auth" : "anon"}</span>
      <span>{isLoading ? "loading" : "ready"}</span>
      <span>{isServiceUnavailable ? "unavailable" : "ok"}</span>
      <button onClick={() => void refetchMe()}>refetch</button>
    </div>
  );
};

const renderAuth = (initialUser?: Parameters<typeof AuthProvider>[0]["initialUser"]) =>
  render(
    <AuthProvider initialUser={initialUser}>
      <Probe />
    </AuthProvider>,
  );

describe("AuthContext", () => {
  beforeEach(() => {
    mocks.query.data = undefined;
    mocks.query.error = undefined;
    mocks.query.isLoading = false;
    mocks.query.isUninitialized = false;
    mocks.query.refetch.mockClear();
    mocks.pathname = "/";
  });

  it("is loading and anonymous while /me is resolving", () => {
    mocks.query.isLoading = true;
    renderAuth();
    expect(screen.getByText("loading")).toBeInTheDocument();
    expect(screen.getByText("anon")).toBeInTheDocument();
  });

  it("is authenticated when /me returns a user", () => {
    mocks.query.data = user;
    renderAuth();
    expect(screen.getByText("alice")).toBeInTheDocument();
    expect(screen.getByText("auth")).toBeInTheDocument();
    expect(screen.getByText("ready")).toBeInTheDocument();
  });

  it("falls back to initialUser when /me has no data", () => {
    renderAuth(user);
    expect(screen.getByText("alice")).toBeInTheDocument();
    expect(screen.getByText("auth")).toBeInTheDocument();
    expect(screen.getByText("ready")).toBeInTheDocument();
  });

  it("keeps account pages authenticated while still resolving", () => {
    mocks.pathname = "/account";
    mocks.query.isUninitialized = true;
    renderAuth();
    expect(screen.getByText("auth")).toBeInTheDocument();
    expect(screen.getByText("loading")).toBeInTheDocument();
  });

  it.each(["FETCH_ERROR", "TIMEOUT_ERROR", 500, 503] as const)(
    "marks service unavailable on %s error without user",
    (status) => {
      mocks.query.error = { status };
      renderAuth();
      expect(screen.getByText("unavailable")).toBeInTheDocument();
      expect(screen.getByText("anon")).toBeInTheDocument();
    },
  );

  it("does not mark client errors as service unavailable", () => {
    mocks.query.error = { status: 404 };
    renderAuth();
    expect(screen.getByText("ok")).toBeInTheDocument();
  });

  it("does not mark service unavailable when user exists", () => {
    mocks.query.data = user;
    mocks.query.error = { status: 503 };
    renderAuth();
    expect(screen.getByText("auth")).toBeInTheDocument();
    expect(screen.getByText("ok")).toBeInTheDocument();
  });

  it("refetchMe calls the query refetch", async () => {
    renderAuth();
    await screen.getByText("refetch").click();
    expect(mocks.query.refetch).toHaveBeenCalledTimes(1);
  });
});
