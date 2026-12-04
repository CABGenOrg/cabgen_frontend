import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import GenomicSurveillance from "../GenomicSurveillance";

vi.mock("next/image", () => ({
  default: ({ src, alt }: Record<string, unknown>) => (
    // eslint-disable-next-line @next/next/no-img-element -- plain img is the mock target
    <img src={src as string} alt={alt as string} data-testid="image" />
  ),
}));

vi.mock("@/i18n/getTranslateServer", () => ({
  getTranslateServer: () => ({
    dictionary: {
      Home: {
        GenomicSurveillance: {
          sectionTitle: "Vigilância genômica",
          sectionSubtitle: "Rede Nacional",
          sectionDescription: "Monitoramento contínuo de patógenos.",
          learMoreBtn: "Saiba mais",
        },
      },
    },
  }),
}));

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

describe("GenomicSurveillance - Rendering", () => {
  it("renders heading with title and bold subtitle", () => {
    render(<GenomicSurveillance lang="pt" />);
    const heading = screen.getByText("Vigilância genômica").closest("h2");
    expect(heading?.textContent).toContain("Vigilância genômica");
    expect(heading?.textContent).toContain("Rede Nacional");
    expect(screen.getByText("Rede Nacional").tagName).toBe("SPAN");
  });

  it("renders translated description", () => {
    render(<GenomicSurveillance lang="pt" />);
    expect(
      screen.getByText("Monitoramento contínuo de patógenos."),
    ).toBeTruthy();
  });

  it("renders learn more button linking to the network page", () => {
    render(<GenomicSurveillance lang="pt" />);
    const btn = screen.getByRole("button", { name: "Saiba mais" });
    const link = btn.closest("a") as HTMLAnchorElement;
    expect(link.getAttribute("href")).toBe("/network");
  });

  it("renders network symbol image", () => {
    render(<GenomicSurveillance lang="pt" />);
    const img = screen.getByTestId("image") as HTMLImageElement;
    expect(img.getAttribute("src")).toBe("/Home/rede_simbolo.png");
    expect(img.getAttribute("alt")).toBe("genomic network symbol");
  });

  it("uses section id for anchor navigation", () => {
    const { container } = render(<GenomicSurveillance lang="pt" />);
    expect(
      container.querySelector('section[id="genomic-surveillance"]'),
    ).toBeTruthy();
  });
});
