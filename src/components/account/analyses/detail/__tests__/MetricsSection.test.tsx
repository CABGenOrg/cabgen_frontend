import "@testing-library/jest-dom";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  MetricsSection,
  VirulenceCard,
  VirulenceSummary,
} from "../MetricsSection";
import type { AnalysisResponse } from "@/redux/services/analyses/analysesService";
import type { MetricsDict } from "../ResistanceBadges";

const dict = {
  acquiredResistance: "Resistência Adquirida",
  poliMutations: "Mutações Polimixina",
  otherMutations: "Outras Mutações",
  plasmid: "Plasmídeo",
  vfdb: "VFDB",
} as unknown as MetricsDict;

describe("MetricsSection", () => {
  it("renders title and formatted row values", () => {
    render(
      <MetricsSection
        title="Genômica"
        rows={[
          { label: "N50", value: 1234567 },
          { label: "Completude", value: "98.50%" },
        ]}
      />,
    );
    expect(screen.getByText("Genômica")).toBeTruthy();
    expect(screen.getByText("1234567")).toBeTruthy();
    expect(screen.getByText("98.50%")).toBeTruthy();
  });

  it("shows em dash for empty values and joins arrays", () => {
    render(
      <MetricsSection
        title="Genômica"
        rows={[
          { label: "Cobertura", value: undefined },
          { label: "Genes", value: ["a", "b"] },
          { label: "Vazio", value: [] },
        ]}
      />,
    );
    expect(screen.getAllByText("—").length).toBe(2);
    expect(screen.getByText("a, b")).toBeTruthy();
  });

  it("prefers render node over value", () => {
    render(
      <MetricsSection
        title="Genômica"
        rows={[{ label: "Estado", value: "done", render: <b>Concluído</b> }]}
      />,
    );
    expect(screen.getByText("Concluído")).toBeTruthy();
    expect(screen.queryByText("done")).toBeNull();
  });

  it("wraps labels with description in a tooltip trigger", () => {
    render(
      <MetricsSection
        title="Genômica"
        rows={[
          {
            label: "N50",
            value: 1000,
            description: "Maior contig da montagem",
          },
        ]}
      />,
    );
    const trigger = screen.getByText("N50");
    expect(trigger.className).toContain("cursor-help");
  });
});

describe("VirulenceCard", () => {
  it("renders children when expanded (default)", () => {
    render(
      <VirulenceCard title="Resistência Adquirida">
        <span>conteúdo</span>
      </VirulenceCard>,
    );
    expect(screen.getByText("conteúdo")).toBeTruthy();
  });

  it("hides children when collapsed", () => {
    render(
      <VirulenceCard title="Resistência Adquirida" expanded={false}>
        <span>conteúdo</span>
      </VirulenceCard>,
    );
    expect(screen.queryByText("conteúdo")).toBeNull();
    expect(screen.getByText("Resistência Adquirida")).toBeTruthy();
  });

  it("wraps title with description tooltip trigger", () => {
    render(
      <VirulenceCard title="VFDB" description="Fatores de virulência">
        <span>conteúdo</span>
      </VirulenceCard>,
    );
    expect(screen.getByText("VFDB").className).toContain("cursor-help");
  });
});

describe("VirulenceSummary", () => {
  it("counts entries per category from metrics", () => {
    const metrics = {
      acquired_resistance: [
        "blaNDM-7_1 (resistance to carbapenem) (allele confidence 100.00)",
        "erm(B)_1 (resistance to clindamycin/erythromycin) (allele confidence 99.86)",
      ],
      poli_mutations: ["pmrB: L14Q"],
      other_mutations: [],
      plasmid: [
        "rep11a_1_repA(pB82) (IDENTITY: 100.00 COVERAGE: 100.00 DATABASE: plasmidfinder)",
      ],
      vfdb: [
        "fimA Locus: contig_83 type 1 major fimbrial subunit precursor [fimA (VF0566) - Adherence (VFC0001)] [Klebsiella pneumoniae]",
      ],
    } as unknown as AnalysisResponse["metrics"];

    render(<VirulenceSummary metrics={metrics} dict={dict} />);

    const card = (label: string) =>
      screen.getByText(label).parentElement?.textContent ?? "";
    expect(card("Resistência Adquirida")).toBe("2Resistência Adquirida");
    expect(card("Mutações Polimixina")).toBe("1Mutações Polimixina");
    expect(card("Outras Mutações")).toBe("0Outras Mutações");
    expect(card("Plasmídeo")).toBe("1Plasmídeo");
    expect(card("VFDB")).toBe("1VFDB");
  });

  it("renders zero counts when metrics is undefined", () => {
    render(
      <VirulenceSummary
        metrics={undefined as unknown as AnalysisResponse["metrics"]}
        dict={dict}
      />,
    );
    expect(screen.getAllByText("0").length).toBe(5);
  });
});
