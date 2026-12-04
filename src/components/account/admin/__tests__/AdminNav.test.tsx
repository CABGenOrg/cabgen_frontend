import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminNav from "../AdminNav";

const mocks = vi.hoisted(() => ({
  pathname: "/account/admin/users",
  push: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => mocks.pathname,
  useRouter: () => ({ push: mocks.push }),
}));

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      Account: {
        admin: {
          users: "Usuários",
          origins: "Origens",
          sequencers: "Sequenciadores",
          sampleSources: "Fontes de amostra",
          healthServices: "Serviços de saúde",
          microorganisms: "Microrganismos",
          laboratories: "Laboratórios",
          tickets: "Tickets",
          allSamples: "Todas as amostras",
          allAnalyses: "Todas as análises",
          audit: { title: "Auditoria" },
        },
      },
    },
  }),
}));

const expectedTabs = [
  { label: "Usuários", href: "/account/admin/users" },
  { label: "Origens", href: "/account/admin/origins" },
  { label: "Sequenciadores", href: "/account/admin/sequencers" },
  { label: "Fontes de amostra", href: "/account/admin/sample-sources" },
  { label: "Serviços de saúde", href: "/account/admin/health-services" },
  { label: "Microrganismos", href: "/account/admin/microorganisms" },
  { label: "Laboratórios", href: "/account/admin/laboratories" },
  { label: "Tickets", href: "/account/admin/tickets" },
  { label: "Todas as amostras", href: "/account/admin/samples" },
  { label: "Todas as análises", href: "/account/admin/analyses" },
  { label: "Auditoria", href: "/account/admin/audit" },
];

describe("AdminNav", () => {
  beforeEach(() => {
    mocks.pathname = "/account/admin/users";
    mocks.push.mockReset();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders one button per admin tab", () => {
    render(<AdminNav />);
    expect(screen.getAllByRole("button")).toHaveLength(expectedTabs.length);
    for (const { label } of expectedTabs) {
      expect(screen.getByRole("button", { name: label })).toBeTruthy();
    }
  });

  it("marks the tab matching the pathname as current page", () => {
    render(<AdminNav />);
    const active = screen.getByRole("button", { name: "Usuários" });
    expect(active).toHaveAttribute("aria-current", "page");
    const inactive = screen.getByRole("button", { name: "Auditoria" });
    expect(inactive).not.toHaveAttribute("aria-current");
  });

  it("updates the active tab when the pathname changes", () => {
    mocks.pathname = "/account/admin/audit";
    render(<AdminNav />);
    expect(screen.getByRole("button", { name: "Auditoria" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(
      screen.getByRole("button", { name: "Usuários" }),
    ).not.toHaveAttribute("aria-current");
  });

  it("navigates to the tab href on click", async () => {
    const user = userEvent.setup();
    render(<AdminNav />);
    await user.click(screen.getByRole("button", { name: "Origens" }));
    expect(mocks.push).toHaveBeenCalledWith("/account/admin/origins");
    await user.click(screen.getByRole("button", { name: "Auditoria" }));
    expect(mocks.push).toHaveBeenCalledWith("/account/admin/audit");
  });
});
