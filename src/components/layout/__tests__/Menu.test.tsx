import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TooltipProvider } from "@/components/ui/tooltip";
import Menu from "../Menu";
import type { Locale } from "@/i18n/i18n.config";

const mocks = vi.hoisted(() => ({
  pathname: "/",
  isAuthenticated: false,
  logout: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => mocks.pathname,
}));

vi.mock("next/image", () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...props} alt={props.alt ?? ""} />
  ),
}));

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/providers/AuthContext", () => ({
  useAuth: () => ({ isAuthenticated: mocks.isAuthenticated }),
}));

vi.mock("@/redux/services/auth/authService", () => ({
  useLogoutMutation: () => [mocks.logout],
}));

vi.mock("@/components/layout/LanguageSelector", () => ({
  default: () => <div data-testid="lang-selector" />,
}));

vi.mock("@/components/layout/ThemeToggle", () => ({
  default: () => <div data-testid="theme-toggle" />,
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      General: {
        openMenu: "Abrir menu",
        closeMenu: "Fechar menu",
      },
      Menu: {
        home: "Início",
        network: "Rede",
        dashboard: "Dashboard",
        about: "Sobre",
        contact: "Contato",
        account: "Minha Conta",
        login: "Entrar",
        logout: "Sair",
      },
    },
  }),
}));

const renderMenu = (lang: Locale = "pt") =>
  render(
    <TooltipProvider>
      <Menu lang={lang} />
    </TooltipProvider>,
  );

describe("Menu - active route highlighting & UX", () => {
  beforeEach(() => {
    mocks.pathname = "/";
    mocks.isAuthenticated = false;
    mocks.logout.mockReset();
    document.body.style.overflow = "";
  });

  it("renders visible navigation labels on desktop", () => {
    renderMenu();
    for (const label of ["Início", "Rede", "Dashboard", "Sobre", "Contato"]) {
      expect(screen.getByRole("link", { name: label })).toBeInTheDocument();
      expect(screen.getByText(label)).toBeVisible();
    }
  });

  it("marks Home as active when pathname is root", () => {
    renderMenu();
    const homeLinks = screen.getAllByRole("link", { name: "Início" });
    expect(homeLinks.length).toBeGreaterThanOrEqual(1);
    for (const link of homeLinks) {
      expect(link).toHaveAttribute("aria-current", "page");
    }
    for (const link of screen.getAllByRole("link", { name: "Sobre" })) {
      expect(link).not.toHaveAttribute("aria-current");
    }
  });

  it("strips locale prefix and highlights nested account subroutes", () => {
    mocks.pathname = "/en/account/admin/analyses";
    mocks.isAuthenticated = true;
    renderMenu("en");

    for (const link of screen.getAllByRole("link", { name: "Minha Conta" })) {
      expect(link).toHaveAttribute("aria-current", "page");
    }
    for (const link of screen.getAllByRole("link", { name: "Início" })) {
      expect(link).not.toHaveAttribute("aria-current");
    }
    expect(screen.getByRole("button", { name: "Sair" })).toBeInTheDocument();
  });

  it("marks Login as active when on /login and hides account actions", () => {
    mocks.pathname = "/login";
    renderMenu();
    for (const link of screen.getAllByRole("link", { name: "Entrar" })) {
      expect(link).toHaveAttribute("aria-current", "page");
    }
    expect(screen.queryByRole("link", { name: "Minha Conta" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Sair" })).toBeNull();
  });

  it("opens mobile drawer and closes on Escape key and backdrop click", async () => {
    const user = userEvent.setup();
    renderMenu();

    const trigger = screen.getByRole("button", { name: "Abrir menu" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("dialog", { name: "Abrir menu" })).toBeInTheDocument();
    expect(document.body.style.overflow).toBe("hidden");

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.body.style.overflow).toBe("");

    await user.click(trigger);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.click(screen.getByTestId("mobile-menu-backdrop"));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
