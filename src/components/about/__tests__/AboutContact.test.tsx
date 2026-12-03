import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import AboutContact from "../AboutContact";

vi.mock("@/i18n/getTranslateServer", () => ({
  getTranslateServer: () => ({
    dictionary: {
      About: {
        AboutContact: {
          sectionTitle: "Fale conosco",
          sectionDescription: "Entre em contato com a equipe CABGen.",
          contactBtn: "Contato",
        },
      },
    },
  }),
}));

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

describe("AboutContact - Rendering", () => {
  it("renders translated title and description", () => {
    render(<AboutContact lang="pt" />);
    expect(screen.getByText("Fale conosco")).toBeTruthy();
    expect(screen.getByText("Entre em contato com a equipe CABGen.")).toBeTruthy();
  });

  it("renders contact button linking to contact page", () => {
    render(<AboutContact lang="pt" />);
    const btn = screen.getByRole("button", { name: "Contato" });
    expect(btn).toBeTruthy();
    const link = btn.closest("a") as HTMLAnchorElement;
    expect(link.getAttribute("href")).toBe("/contact");
  });

  it("uses section id for anchor navigation", () => {
    const { container } = render(<AboutContact lang="pt" />);
    expect(container.querySelector('section[id="cabgen-contact"]')).toBeTruthy();
  });
});
