import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import RedirectIfAuthenticated from "../RedirectIfAuthenticated";

const mocks = vi.hoisted(() => ({
  router: { replace: vi.fn() },
  auth: { user: null as unknown },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => mocks.router,
}));

vi.mock("@/providers/AuthContext", () => ({
  useAuth: () => mocks.auth,
}));

describe("RedirectIfAuthenticated", () => {
  beforeEach(() => {
    mocks.router.replace.mockClear();
    mocks.auth.user = null;
  });

  it("renders nothing", () => {
    const { container } = render(<RedirectIfAuthenticated />);
    expect(container.innerHTML).toBe("");
  });

  it("redirects to account page when user is authenticated", () => {
    mocks.auth.user = { id: "user-1" };
    render(<RedirectIfAuthenticated />);
    expect(mocks.router.replace).toHaveBeenCalledWith("/account");
  });

  it("does not redirect when user is not authenticated", () => {
    render(<RedirectIfAuthenticated />);
    expect(mocks.router.replace).not.toHaveBeenCalled();
  });
});
