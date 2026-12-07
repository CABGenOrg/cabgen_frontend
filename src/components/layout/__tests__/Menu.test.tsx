import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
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

describe("Menu - active route highlighting", () => {
  beforeEach(() => {
    mocks.pathname = "/";
    mocks.isAuthenticated = false;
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
  });

  it("marks Login as active when on /login", () => {
    mocks.pathname = "/login";
    renderMenu();
    for (const link of screen.getAllByRole("link", { name: "Entrar" })) {
      expect(link).toHaveAttribute("aria-current", "page");
    }
  });
});
