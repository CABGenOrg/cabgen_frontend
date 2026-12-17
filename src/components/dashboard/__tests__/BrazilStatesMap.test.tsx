import "@testing-library/jest-dom";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import BrazilStatesMap from "../BrazilStatesMap";
import type { StateDatum } from "@/lib/dashboard/types";

const labels = {
  title: "Distribuição por Estado (UF)",
  description: "Bolhas proporcionais por estado",
  ariaLabel: "Mapa do Brasil",
  rankingTitle: "Ranking por Estado",
  outsideBrazil: "Outros (fora do Brasil)",
  noStateSamples: "Sem amostras geolocalizadas",
  selectedTitle: "Detalhe do Estado",
  selectHint: "Selecione um estado",
  samplesLabel: "amostras",
  carbapenemaseRate: "Taxa de carbapenemase",
  topSpecies: "Espécie principal",
  topCarbapenemase: "Carbapenemase principal",
  none: "Nenhuma",
  legendLow: "Menor volume",
  legendHigh: "Maior volume",
};

const states: StateDatum[] = [
  {
    ibgeCode: "52",
    uf: "GO",
    name: "Goiás",
    region: "Centro-Oeste",
    count: 10,
    carbapenemaseCount: 8,
    carbapenemasePct: 80,
    topSpecies: "Klebsiella pneumoniae",
    topCarbapenemase: "KPC-2",
    lat: -16.6869,
    lon: -49.2648,
  },
  {
    ibgeCode: "23",
    uf: "CE",
    name: "Ceará",
    region: "Nordeste",
    count: 3,
    carbapenemaseCount: 2,
    carbapenemasePct: 67,
    topSpecies: "Acinetobacter baumannii",
    topCarbapenemase: "OXA-23",
    lat: -3.7172,
    lon: -38.5433,
  },
];

describe("BrazilStatesMap", () => {
  it("renders all 27 state paths, Brazil-only badge, bubbles and outside-Brazil chip", () => {
    const { container } = render(
      <BrazilStatesMap
        states={states}
        brazilSamples={13}
        outsideBrazil={2}
        brazilOnlyBadge="Somente Brasil no mapa"
        labels={labels}
      />,
    );

    expect(screen.getByRole("img", { name: "Mapa do Brasil" })).toBeInTheDocument();
    expect(container.querySelectorAll('svg[role="img"] path')).toHaveLength(27);
    expect(screen.getByText(/Somente Brasil no mapa:/)).toBeInTheDocument();
    expect(screen.getByText(/Outros \(fora do Brasil\):/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Goiás (GO): 10 amostras" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ceará (CE): 3 amostras" })).toBeInTheDocument();
  });

  it("updates selected state details when clicking another state bubble or ranking item", () => {
    render(
      <BrazilStatesMap
        states={states}
        brazilSamples={13}
        outsideBrazil={0}
        brazilOnlyBadge="Somente Brasil no mapa"
        labels={labels}
      />,
    );

    expect(screen.getByText("KPC-2")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Ceará (CE): 3 amostras" }),
    );

    expect(screen.getByText("OXA-23")).toBeInTheDocument();
    expect(screen.getByText("Acinetobacter baumannii")).toBeInTheDocument();
  });

  it("shows empty state text when there are no geolocated states", () => {
    render(
      <BrazilStatesMap
        states={[]}
        brazilSamples={0}
        outsideBrazil={0}
        brazilOnlyBadge="Somente Brasil no mapa"
        labels={labels}
      />,
    );

    expect(screen.getByText("Sem amostras geolocalizadas")).toBeInTheDocument();
    expect(screen.getByText("Selecione um estado")).toBeInTheDocument();
  });
});
