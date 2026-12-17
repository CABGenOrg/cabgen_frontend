import "@testing-library/jest-dom";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import DashboardCatalogTable, {
  type DashboardCatalogLabels,
} from "../DashboardCatalogTable";
import type {
  CountDatum,
  DashboardSampleRow,
  GeneDatum,
  MlstDatum,
  PlasmidDatum,
  SpeciesStateDatum,
} from "@/lib/dashboard/types";

const labels: DashboardCatalogLabels = {
  title: "Consulta Completa por Categoria",
  description: "Busque e ordene todos os registros agregados.",
  searchPlaceholder: "Buscar na aba atual...",
  samplesSearchPlaceholder: "Ex.: goias kpc-2 ou klebsiella st258...",
  clearSearch: "Limpar busca",
  noResults: "Nenhum registro encontrado.",
  tabs: {
    species: "Espécies",
    samples: "Amostras",
    speciesByState: "Espécie × Estado",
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
    state: "Estado",
    samples: "Amostras",
    year: "Ano",
    material: "Material",
    carbapenemases: "Carbapenemases",
    otherResistance: "Outras Resistências",
    plasmids: "Plasmídeos",
    none: "—",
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

const speciesByState: SpeciesStateDatum[] = [
  {
    species: "Klebsiella pneumoniae",
    state: "Goiás",
    uf: "GO",
    isOutsideBrazil: false,
    count: 8,
    percentage: 57,
  },
  {
    species: "Acinetobacter baumannii",
    state: "Outro",
    uf: null,
    isOutsideBrazil: true,
    count: 2,
    percentage: 14,
  },
];

const sampleRows: DashboardSampleRow[] = [
  {
    species: "Klebsiella pneumoniae",
    state: "Goiás",
    uf: "GO",
    isOutsideBrazil: false,
    year: 2026,
    material: "Sangue total",
    mlst: "ST258",
    carbapenemases: ["KPC-2"],
    otherResistance: [{ gene: "CTX-M-14", resistanceClass: "esbl" }],
    plasmids: ["IncFIB(K)"],
  },
  {
    species: "Acinetobacter baumannii",
    state: "Outro",
    uf: null,
    isOutsideBrazil: true,
    year: 2025,
    material: "Aspirado traqueal",
    mlst: "ST2",
    carbapenemases: ["OXA-23"],
    otherResistance: [],
    plasmids: [],
  },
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
  const renderTable = (totalSamples = 14) =>
    render(
      <DashboardCatalogTable
        species={species}
        totalSamples={totalSamples}
        genes={genes}
        mlst={mlst}
        plasmids={plasmids}
        speciesByState={speciesByState}
        sampleRows={sampleRows}
        classLabels={classLabels}
        outsideBrazilLabel="Fora do Brasil (Outro)"
        labels={labels}
      />,
    );

  it("renders all 6 tabs with Amostras active by default, excludes ID columns and switches tabs", () => {
    renderTable();

    expect(screen.getByRole("tab", { name: /Amostras/i })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(
      screen.queryByRole("columnheader", { name: /^id$/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("KPC-2")).toBeInTheDocument();
    expect(screen.getByText("CTX-M-14")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /^Espécies/i }));
    expect(screen.getByText("Klebsiella pneumoniae")).toBeInTheDocument();
    expect(screen.getByText("71%")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Espécie × Estado/i }));
    expect(screen.getByText("GO")).toBeInTheDocument();
    expect(screen.getByText("Fora do Brasil (Outro)")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /MLST/i }));
    expect(screen.getByText("ST258")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Plasmídeos/i }));
    expect(screen.getByText("IncFIB(K)")).toBeInTheDocument();
  });

  it("filters individualized samples with multi-term AND search (state + gene)", () => {
    renderTable();

    fireEvent.click(screen.getByRole("tab", { name: /Amostras/i }));
    const input = screen.getByPlaceholderText(labels.samplesSearchPlaceholder);

    fireEvent.change(input, { target: { value: "goias kpc-2" } });
    expect(screen.getByText("Goiás")).toBeInTheDocument();
    expect(screen.queryByText("Fora do Brasil (Outro)")).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: "fora do brasil oxa-23" } });
    expect(screen.getByText("Fora do Brasil (Outro)")).toBeInTheDocument();
    expect(screen.queryByText("Goiás")).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: "goias oxa-23" } });
    expect(screen.getByText("Nenhum registro encontrado.")).toBeInTheDocument();
  });

  it("filters case- and accent-insensitively, clears search and handles empty results", () => {
    renderTable();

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

  it("sorts columns and paginates 50 per page resetting page on tab or search change", () => {
    renderTable(60);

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
