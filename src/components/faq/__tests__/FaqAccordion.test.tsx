import "@testing-library/jest-dom";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FaqAccordion, { type FaqSection } from "../FaqAccordion";

const sections: FaqSection[] = [
  {
    heading: "Sobre",
    items: [
      {
        question: "Como citar o CABGen?",
        answer:
          "Use o DOI: https://doi.org/10.3389/fmicb.2022.893474 (Frontiers).",
      },
    ],
  },
  {
    heading: "Análises",
    items: [
      {
        question: "Qual o limite de upload?",
        answer: "Análise com até 10 GB por requisição.",
      },
    ],
  },
];

describe("FaqAccordion", () => {
  it("renders sections, questions and turns URLs into external links", () => {
    render(
      <FaqAccordion
        title="FAQ"
        subtitle="Perguntas Frequentes"
        sections={sections}
        searchPlaceholder="Buscar..."
        noResults="Nenhuma pergunta encontrada."
      />,
    );

    expect(screen.getByText("Sobre")).toBeTruthy();
    expect(screen.getByText("Como citar o CABGen?")).toBeTruthy();
    const link = screen.getByRole("link", {
      name: "https://doi.org/10.3389/fmicb.2022.893474",
    });
    expect(link).toHaveAttribute(
      "href",
      "https://doi.org/10.3389/fmicb.2022.893474",
    );
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("filters case- and accent-insensitively on question and answer and supports clearing", async () => {
    const user = userEvent.setup();
    render(
      <FaqAccordion
        title="FAQ"
        sections={sections}
        searchPlaceholder="Buscar..."
        noResults="Nenhuma pergunta encontrada."
        resultsCount="{count} perguntas encontradas"
        resultsCountSg="{count} pergunta encontrada"
      />,
    );

    const input = screen.getByRole("searchbox", { name: "Buscar..." });
    await user.type(input, "analise");

    expect(screen.getByText("1 pergunta encontrada")).toBeTruthy();
    expect(screen.getByText("Qual o limite de upload?")).toBeTruthy();
    expect(screen.queryByText("Como citar o CABGen?")).toBeNull();
    expect(
      screen.getByText("Qual o limite de upload?").closest("details"),
    ).toHaveAttribute("open");

    await user.clear(input);
    await user.type(input, "inexistente");
    expect(screen.getByText("Nenhuma pergunta encontrada.")).toBeTruthy();
    expect(screen.queryByText(/encontrada$/)).toBeNull();

    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.getByText("Como citar o CABGen?")).toBeTruthy();
    expect(screen.getByText("Qual o limite de upload?")).toBeTruthy();
    expect(
      screen.getByText("Qual o limite de upload?").closest("details"),
    ).not.toHaveAttribute("open");
  });

  it("shows plural count and does not auto-expand when more than 5 items match", async () => {
    const user = userEvent.setup();
    const manySections: FaqSection[] = [
      {
        heading: "Muitas",
        items: Array.from({ length: 6 }, (_, i) => ({
          question: `Pergunta cabgen ${i + 1}`,
          answer: `Resposta ${i + 1}`,
        })),
      },
    ];
    render(
      <FaqAccordion
        title="FAQ"
        sections={manySections}
        searchPlaceholder="Buscar..."
        resultsCount="{count} perguntas encontradas"
        resultsCountSg="{count} pergunta encontrada"
      />,
    );

    await user.type(
      screen.getByRole("searchbox", { name: "Buscar..." }),
      "cabgen",
    );

    expect(screen.getByText("6 perguntas encontradas")).toBeTruthy();
    expect(
      screen.getByText("Pergunta cabgen 1").closest("details"),
    ).not.toHaveAttribute("open");
  });
});
