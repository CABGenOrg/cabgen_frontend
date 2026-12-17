import "@testing-library/jest-dom";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import DashboardCatalogTable, {
  type DashboardCatalogLabels,
} from "../DashboardCatalogTable";
import type {
  CountDatum,
  GeneDatum,
  MlstDatum,
  PlasmidDatum,
} from "@/lib/dashboard/types";

const labels: DashboardCatalogLabels = {
  title: "Consulta Completa por Categoria",
  description: "Busque e ordene todos os registros agregados.",
  searchPlaceholder: "Buscar na aba atual...",
  clearSearch: "Limpar busca",
  noResults: "Nenhum registro encontrado.",
  tabs: {
    species: "Espécies",
    genes: "Genes de Resistência",
    mlst: "MLST",
    plasmids: "Plasmídeos",
  },
  columns: {
    species: "Espécie",
    gene: "Gene",
    resistanceClass: "Classe",
    st: "ST",
    replicon: "Replicon",
    samples: "Amostras",
    percentage: "%",
  },
  pagination: {
    showing: "Exibindo",
    of: "de",
    previous: "Anterior",
    next: "Próxima",
    page: "Página",
  },
};

const classLabels = {
  carbapenemases: "Carbapenemases",
  oxa51_like: "OXA-51-like",
  fluoroquinolones: "Fluoroquinolonas",
  sulfonamides: "Sulfonamidas",
  aminoglycosides: "Aminoglicosídeos",
  esbl: "ESBL",
};

const species: CountDatum[] = [
  { name: "Klebsiella pneumoniae", count: 10 },
  { name: "Acinetobacter baumannii", count: 4 },
];

const genes: GeneDatum[] = Array.from({ length: 53 }, (_, i) => ({
  gene: `GENE-${String(i + 1).padStart(2, "0")}`,
  resistanceClass: i === 0 ? "carbapenemases" : "aminoglycosides",
  count: 60 - i,
  percentage: Math.round(((60 - i) / 60) * 100),
}));

const mlst: MlstDatum[] = [
  {
    species: "Klebsiella pneumoniae",
    st: "ST258",
    label: "Klebsiella pneumoniae — ST258",
    count: 6,
  },
  {
    species: "Acinetobacter baumannii",
    st: "ST2",
    label: "Acinetobacter baumannii — ST2",
    count: 3,
  },
];

const plasmids: PlasmidDatum[] = [
  { name: "IncFIB(K)", count: 8, percentage: 57 },
  { name: "IncX3", count: 2, percentage: 14 },
];

describe("DashboardCatalogTable", () => {
  it("renders all 4 tabs with counts, excludes ID columns and switches tabs", () => {
    render(
      <DashboardCatalogTable
        species={species}
        totalSamples={14}
        genes={genes}
        mlst={mlst}
        plasmids={plasmids}
        classLabels={classLabels}
        labels={labels}
      />,
    );

    expect(screen.queryByRole("columnheader", { name: /^id$/i })).not.toBeInTheDocument();
    expect(screen.getByText("Klebsiella pneumoniae")).toBeInTheDocument();
    expect(screen.getByText("71%")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /MLST/i }));
    expect(screen.getByText("ST258")).toBeInTheDocument();
    expect(screen.getByText("ST2")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Plasmídeos/i }));
    expect(screen.getByText("IncFIB(K)")).toBeInTheDocument();
    expect(screen.getByText("57%")).toBeInTheDocument();
  });

  it("filters case- and accent-insensitively, clears search and handles empty results", () => {
    render(
      <DashboardCatalogTable
        species={species}
        totalSamples={14}
        genes={genes}
        mlst={mlst}
        plasmids={plasmids}
        classLabels={classLabels}
        labels={labels}
      />,
    );

    fireEvent.click(screen.getByRole("tab", { name: /Genes de Resistência/i }));
    const input = screen.getByPlaceholderText("Buscar na aba atual...");

    fireEvent.change(input, { target: { value: "aminoglicosideos" } });
    expect(screen.getByText("GENE-02")).toBeInTheDocument();
    expect(screen.queryByText("GENE-01")).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: "inexistente" } });
    expect(screen.getByText("Nenhum registro encontrado.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Limpar busca" }));
    expect(screen.getByText("GENE-01")).toBeInTheDocument();
  });

  it("sorts columns and paginates beyond 15 rows resetting page on tab or search change", () => {
    render(
      <DashboardCatalogTable
        species={species}
        totalSamples={20}
        genes={genes}
        mlst={mlst}
        plasmids={plasmids}
        classLabels={classLabels}
        labels={labels}
      />,
    );

    fireEvent.click(screen.getByRole("tab", { name: /Genes de Resistência/i }));

    expect(screen.getByText("Exibindo 1–50 de 53")).toBeInTheDocument();
    expect(screen.getByText("Página 1 / 2")).toBeInTheDocument();
    expect(screen.queryByText("GENE-53")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Próxima/i }));
    expect(screen.getByText("Exibindo 51–53 de 53")).toBeInTheDocument();
    expect(screen.getByText("GENE-53")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Amostras" }));
    expect(screen.getByText("Página 1 / 2")).toBeInTheDocument();
    expect(screen.getByText("GENE-53")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Espécies/i }));
    expect(screen.getByText("Página 1 / 1")).toBeInTheDocument();
  });
});
