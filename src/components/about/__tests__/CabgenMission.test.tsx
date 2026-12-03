import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import CabgenMission from "../CabgenMission";

vi.mock("next/image", () => ({
  default: ({ src, alt }: Record<string, unknown>) => (
    // eslint-disable-next-line @next/next/no-img-element -- plain img is the mock target
    <img src={src as string} alt={alt as string} data-testid="image" />
  ),
}));

vi.mock("@/i18n/getTranslateServer", () => ({
  getTranslateServer: () => ({
    dictionary: {
      About: {
        CabgenMission: {
          sectionTitle: "Nossa missão",
          sectionSubtitle: "Vigilância genômica",
          sectionDescriptionFirstParagraph: "Primeiro parágrafo da missão.",
          sectionDescriptionSecondParagraph: "Segundo parágrafo da missão.",
          articleBtn: "Ler artigo",
        },
      },
    },
  }),
}));

describe("CabgenMission - Rendering", () => {
  it("renders translated mission title and description", () => {
    const { container } = render(<CabgenMission lang="pt" />);
    expect(screen.getByText("Nossa missão")).toBeTruthy();
    expect(screen.getByText("Vigilância genômica")).toBeTruthy();
    // Paragraphs are split by <br /> inside the same <p>
    const paragraph = container.querySelector("p");
    expect(paragraph?.textContent).toContain("Primeiro parágrafo da missão.");
    expect(paragraph?.textContent).toContain("Segundo parágrafo da missão.");
  });

  it("renders article button linking to the Frontiers article", () => {
    render(<CabgenMission lang="pt" />);
    const btn = screen.getByRole("button", { name: "Ler artigo" });
    expect(btn).toBeTruthy();
    const link = btn.closest("a") as HTMLAnchorElement;
    expect(link.getAttribute("href")).toBe(
      "https://www.frontiersin.org/journals/microbiology/articles/10.3389/fmicb.2022.893474/full",
    );
    expect(link.getAttribute("target")).toBe("_blank");
  });

  it("renders CABGen logo image", () => {
    render(<CabgenMission lang="pt" />);
    const img = screen.getByTestId("image") as HTMLImageElement;
    expect(img.getAttribute("src")).toBe("/About/CABGen_Simbolo.png");
    expect(img.getAttribute("alt")).toBe("CABGen logo");
  });

  it("uses section id for anchor navigation", () => {
    const { container } = render(<CabgenMission lang="pt" />);
    expect(container.querySelector('section[id="cabgen-mission"]')).toBeTruthy();
  });
});
