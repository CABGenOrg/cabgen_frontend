import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import AntimicrobialResistance from "../AntimicrobialResistance";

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
        AntimicrobialResistance: {
          sectionTitle: "Resistência antimicrobiana",
          sectionSubtitle: "Uma ameaça global",
          sectionDescription: "Bactérias resistentes a antibióticos.",
          omsBtn: "Site da OMS",
          nationalPlanBtn: "Plano nacional",
          confessionsOfABacteriaBtn: "Confissões de uma bactéria",
        },
      },
    },
  }),
}));

const getHeadingSpans = () =>
  Array.from(
    screen.getByText("Resistência antimicrobiana").closest("h2")
      ?.children ?? [],
  ).filter((el) => el.tagName === "SPAN") as HTMLElement[];

describe("AntimicrobialResistance - Rendering", () => {
  it("renders heading with title and subtitle spans", () => {
    render(<AntimicrobialResistance lang="pt" />);
    const spans = getHeadingSpans();
    expect(spans[0]?.textContent).toBe("Resistência antimicrobiana");
    expect(spans[1]?.textContent).toBe("Uma ameaça global");
  });

  it("renders translated description", () => {
    render(<AntimicrobialResistance lang="pt" />);
    expect(
      screen.getByText("Bactérias resistentes a antibióticos."),
    ).toBeTruthy();
  });

  it("renders OMS button linking to the WHO fact sheet", () => {
    render(<AntimicrobialResistance lang="pt" />);
    const link = screen
      .getByRole("button", { name: "Site da OMS" })
      .closest("a") as HTMLAnchorElement;
    expect(link.getAttribute("href")).toBe(
      "https://www.who.int/news-room/fact-sheets/detail/antimicrobial-resistance",
    );
    expect(link.getAttribute("target")).toBe("_blank");
  });

  it("renders national plan button linking to the Anvisa document", () => {
    render(<AntimicrobialResistance lang="pt" />);
    const link = screen
      .getByRole("button", { name: "Plano nacional" })
      .closest("a") as HTMLAnchorElement;
    expect(link.getAttribute("href")).toBe(
      "https://www.gov.br/anvisa/pt-br/assuntos/servicosdesaude/prevencao-e-controle-de-infeccao-e-resistencia-microbiana/pnpciras-e-pan-servicos-de-saude/pan-servicos-de-saude-2023-2027-final-15-12-2023.pdf",
    );
    expect(link.getAttribute("target")).toBe("_blank");
  });

  it("renders confessions button linking to the YouTube channel", () => {
    render(<AntimicrobialResistance lang="pt" />);
    const link = screen
      .getByRole("button", { name: "Confissões de uma bactéria" })
      .closest("a") as HTMLAnchorElement;
    expect(link.getAttribute("href")).toBe(
      "https://www.youtube.com/@ConfissoesdeumaBacteria",
    );
    expect(link.getAttribute("target")).toBe("_blank");
  });

  it("renders bacteria image", () => {
    render(<AntimicrobialResistance lang="pt" />);
    const img = screen.getByTestId("image") as HTMLImageElement;
    expect(img.getAttribute("src")).toBe("/Home/TeriExplicando2.png");
    expect(img.getAttribute("alt")).toBe("bad bacteria");
  });

  it("uses section id for anchor navigation", () => {
    const { container } = render(<AntimicrobialResistance lang="pt" />);
    expect(
      container.querySelector('section[id="antimicrobial-resistance"]'),
    ).toBeTruthy();
  });
});
