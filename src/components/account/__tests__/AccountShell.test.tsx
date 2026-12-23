import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, within, fireEvent } from "@testing-library/react";
import AccountShell from "../AccountShell";

const mocks = vi.hoisted(() => ({
  router: { replace: vi.fn() },
  pathname: "/account" as string,
  search: "" as string,
  lang: "pt" as string,
  auth: {
    user: null as { user_role?: string } | null,
    isAuthenticated: false,
    isLoading: false,
    isServiceUnavailable: false,
    refetchMe: vi.fn(),
  },
}));

vi.mock("next/navigation", () => ({
  usePathname: () => mocks.pathname,
  useRouter: () => mocks.router,
  useSearchParams: () => new URLSearchParams(mocks.search),
}));

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => mocks.lang,
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      General: { openMenu: "Abrir menu", closeMenu: "Fechar menu" },
      Errors: {
        serviceUnavailableTitle: "Serviço indisponível",
        serviceUnavailableDescription: "Tente novamente mais tarde.",
        retry: "Tentar novamente",
      },
      Account: {
        sidebar: {
          overview: "Visão geral",
          sequences: "Sequências",
          analysis: "Análises",
          myAccount: "Minha conta",
          security: "Segurança",
          admin: "Admin",
        },
        admin: {
          users: "Usuários",
          emails: { title: "E-mails" },
          allAnalyses: "Todas as análises",
          audit: { title: "Auditoria" },
        },
        analyses: { detail: { title: "Detalhes da análise" } },
      },
    },
  }),
}));

vi.mock("@/providers/AuthContext", () => ({
  useAuth: () => mocks.auth,
}));

vi.mock("@/components/account/admin/AdminNav", () => ({
  default: () => <div data-testid="admin-nav" />,
}));

const authenticate = (userRole = "Common") => {
  mocks.auth.user = { user_role: userRole };
  mocks.auth.isAuthenticated = true;
};

const renderShell = () =>
  render(<AccountShell>
    <p>conteúdo</p>
  </AccountShell>);

beforeEach(() => {
  mocks.pathname = "/account";
  mocks.search = "";
  mocks.lang = "pt";
  mocks.router.replace.mockClear();
  mocks.auth.user = null;
  mocks.auth.isAuthenticated = false;
  mocks.auth.isLoading = false;
  mocks.auth.isServiceUnavailable = false;
  mocks.auth.refetchMe.mockClear();
});

describe("AccountShell - auth states", () => {
  it("renders only the loading state while auth is loading", () => {
    mocks.auth.isLoading = true;
    renderShell();
    expect(screen.getByRole("status")).toBeTruthy();
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.queryByText("conteúdo")).toBeNull();
  });

  it("renders the service unavailable alert and retries on demand", () => {
    mocks.auth.isServiceUnavailable = true;
    renderShell();
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.getByText("Serviço indisponível")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(mocks.auth.refetchMe).toHaveBeenCalledTimes(1);
  });

  it("redirects to login and renders nothing when unauthenticated", () => {
    const { container } = renderShell();
    expect(mocks.router.replace).toHaveBeenCalledWith("/login");
    expect(container.innerHTML).toBe("");
  });

  it("redirects to the localized login for non-default locales", () => {
    mocks.lang = "en";
    renderShell();
    expect(mocks.router.replace).toHaveBeenCalledWith("/en/login");
  });
});

describe("AccountShell - shell rendering", () => {
  it("renders all sidebar links, breadcrumbs and children", () => {
    authenticate();
    renderShell();
    for (const name of [
      "Visão geral",
      "Sequências",
      "Análises",
      "Minha conta",
      "Segurança",
    ]) {
      expect(screen.getByRole("link", { name })).toBeTruthy();
    }
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(nav).getByText("Visão geral")).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByText("conteúdo")).toBeTruthy();
  });

  it("hides the admin link for non-admin users", () => {
    authenticate();
    renderShell();
    expect(screen.queryByRole("link", { name: "Admin" })).toBeNull();
  });

  it("shows the admin link for admin users", () => {
    authenticate("Admin");
    renderShell();
    expect(screen.getByRole("link", { name: "Admin" })).toBeTruthy();
  });

  it("shows AdminNav only inside the admin section", () => {
    authenticate("Admin");
    mocks.pathname = "/account/admin/users";
    const { unmount } = renderShell();
    expect(screen.getByTestId("admin-nav")).toBeTruthy();
    unmount();

    mocks.pathname = "/account/sequences";
    renderShell();
    expect(screen.queryByTestId("admin-nav")).toBeNull();
  });
});

describe("AccountShell - breadcrumbs", () => {
  it("builds admin breadcrumbs with translated labels and hrefs", () => {
    authenticate();
    mocks.pathname = "/account/admin/users";
    renderShell();
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    const users = within(nav).getByText("Usuários");
    expect(users).toHaveAttribute("aria-current", "page");
    expect(within(nav).queryByRole("link", { name: "Usuários" })).toBeNull();
    expect(within(nav).getByRole("link", { name: "Visão geral" }).getAttribute("href")).toBe("/account");
    expect(within(nav).getByRole("link", { name: "Admin" }).getAttribute("href")).toBe("/account/admin");
  });

  it("builds admin-origin breadcrumbs for an analysis detail", () => {
    authenticate();
    mocks.pathname = "/account/analysis/42";
    mocks.search = "from=admin";
    renderShell();
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    const allAnalyses = within(nav).getByRole("link", { name: "Todas as análises" });
    expect(allAnalyses.getAttribute("href")).toBe("/account/admin/analyses");
    expect(within(nav).getByText("Detalhes da análise")).toBeTruthy();
  });

  it("preserves sanitized returnTo in breadcrumbs and skips locale segment", () => {
    authenticate();
    mocks.lang = "en";
    mocks.pathname = "/en/account/analysis/42";
    mocks.search = `from=admin&returnTo=${encodeURIComponent("/account/admin/analyses?type=assembly&page=2")}`;
    renderShell();
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(nav).getByRole("link", { name: "Visão geral" }).getAttribute("href")).toBe("/en/account");
    expect(within(nav).getByRole("link", { name: "Todas as análises" }).getAttribute("href")).toBe(
      "/en/account/admin/analyses?type=assembly&page=2",
    );
  });

  it("builds user breadcrumbs for an analysis detail", () => {
    authenticate();
    mocks.pathname = "/account/analysis/42";
    renderShell();
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    const analysis = within(nav).getByRole("link", { name: "Análises" });
    expect(analysis.getAttribute("href")).toBe("/account/analysis");
    expect(within(nav).getByText("Detalhes da análise")).toBeTruthy();
    expect(within(nav).queryByText("Todas as análises")).toBeNull();
  });

  it("highlights Admin instead of Análises in sidebar for admin-origin analysis detail", () => {
    authenticate("Admin");
    mocks.pathname = "/account/analysis/42";
    mocks.search = "from=admin";
    renderShell();
    const sidebar = within(screen.getByRole("complementary"));
    expect(
      sidebar.getByRole("link", { name: "Admin" }).getAttribute("aria-current"),
    ).toBe("page");
    expect(
      sidebar.getByRole("link", { name: "Análises" }).getAttribute("aria-current"),
    ).toBeNull();
  });

  it("highlights Admin instead of Análises on localized admin-origin analysis detail", () => {
    authenticate("Admin");
    mocks.lang = "en";
    mocks.pathname = "/en/account/analysis/42";
    mocks.search = "from=admin";
    renderShell();
    const sidebar = within(screen.getByRole("complementary"));
    expect(
      sidebar.getByRole("link", { name: "Admin" }).getAttribute("aria-current"),
    ).toBe("page");
    expect(
      sidebar.getByRole("link", { name: "Análises" }).getAttribute("aria-current"),
    ).toBeNull();
  });

  it("highlights Análises instead of Admin when admin views own analysis detail", () => {
    authenticate("Admin");
    mocks.pathname = "/account/analysis/42";
    renderShell();
    const sidebar = within(screen.getByRole("complementary"));
    expect(
      sidebar.getByRole("link", { name: "Análises" }).getAttribute("aria-current"),
    ).toBe("page");
    expect(
      sidebar.getByRole("link", { name: "Admin" }).getAttribute("aria-current"),
    ).toBeNull();
  });
});
