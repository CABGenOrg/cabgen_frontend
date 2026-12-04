import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import WarningBanner from "../WarningBanner";

const mocks = vi.hoisted(() => ({
  health: {
    data: undefined as { message: string } | undefined,
    isLoading: false,
  },
}));

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      warnings: {
        maintenance:
          "O CABGen está em manutenção. Acesse o {link}site oficial{endLink} para mais informações.",
        degraded: "Serviço em modo degradado.",
      },
    },
  }),
}));

vi.mock("@/redux/services/health/healthService", () => ({
  useGetHealthQuery: () => ({ ...mocks.health }),
}));

describe("WarningBanner", () => {
  beforeEach(() => {
    mocks.health.data = undefined;
    mocks.health.isLoading = false;
  });

  it("renders nothing while health is loading", () => {
    mocks.health.isLoading = true;
    const { container } = render(<WarningBanner />);
    expect(container.firstChild).toBeNull();
  });

  it("renders nothing when health is ok and no warning key is given", () => {
    mocks.health.data = { message: "ok" };
    const { container } = render(<WarningBanner />);
    expect(container.firstChild).toBeNull();
  });

  it("renders nothing when the message has no dictionary entry", () => {
    mocks.health.data = { message: "unknown-key" };
    const { container } = render(<WarningBanner />);
    expect(container.firstChild).toBeNull();
  });

  it("renders warning from health message with official link", () => {
    mocks.health.data = { message: "maintenance" };
    render(<WarningBanner officialUrl="https://gov.br/cabgen" />);
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain(
      "O CABGen está em manutenção. Acesse o ",
    );
    expect(alert.textContent).toContain(" para mais informações.");
    const link = screen.getByRole("link", { name: "site oficial" });
    expect(link.getAttribute("href")).toBe("https://gov.br/cabgen");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("prefers health message over the warning key", () => {
    mocks.health.data = { message: "maintenance" };
    render(<WarningBanner officialUrl="https://gov.br/cabgen" warningKey="degraded" />);
    expect(screen.getByRole("alert").textContent).toContain("manutenção");
    expect(screen.queryByText("Serviço em modo degradado.")).toBeNull();
  });

  it("falls back to warning key when health is ok", () => {
    mocks.health.data = { message: "ok" };
    render(<WarningBanner warningKey="degraded" />);
    expect(screen.getByRole("alert").textContent).toContain(
      "Serviço em modo degradado.",
    );
  });

  it("falls back to # when officialUrl is unsafe", () => {
    mocks.health.data = { message: "maintenance" };
    render(<WarningBanner officialUrl="javascript:alert(1)" />);
    const link = screen.getByRole("link", { name: "site oficial" });
    expect(link.getAttribute("href")).toBe("#");
  });
});
