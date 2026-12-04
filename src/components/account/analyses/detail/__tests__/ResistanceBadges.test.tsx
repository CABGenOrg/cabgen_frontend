import "@testing-library/jest-dom";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  AlertBadge,
  ClinicalAlerts,
  ConfidenceBadge,
  GeneChip,
} from "../ResistanceBadges";
import type { ParsedResistanceGene } from "@/utils/parseVirulenceMetrics";
import type { MetricsDict } from "../ResistanceBadges";

const dict = {
  amrAlerts: { carbapenemase: "Carbapenemase", esbl: "ESBL" },
  virulenceUi: {
    carbapenemaseAlert: "Carbapenemase detectada",
    esblAlert: "ESBL detectado",
    allele: "Alelo",
  },
  alleleConfidence: "Confiança do alelo",
} as unknown as MetricsDict;

const gene = (over: Partial<ParsedResistanceGene> = {}) =>
  ({
    raw: "blaNDM-7_1 (resistance to carbapenem) (allele confidence 100.00)",
    fullGene: "blaNDM-7_1",
    gene: "blaNDM-7",
    allele: "1",
    drugs: ["carbapenem"],
    confidence: 100,
    classKey: "beta_lactam",
    ...over,
  }) as ParsedResistanceGene;

describe("ConfidenceBadge", () => {
  it("shows em dash when confidence is null", () => {
    render(<ConfidenceBadge confidence={null} label="Confiança do alelo" />);
    expect(screen.getByText("Confiança do alelo: —")).toBeTruthy();
  });

  it("colors exact alleles green", () => {
    render(<ConfidenceBadge confidence={100} label="Confiança do alelo" />);
    const badge = screen.getByText("Confiança do alelo: 100.00%");
    expect(badge.className).toContain("bg-green-100");
  });

  it("colors high confidence blue and low confidence yellow", () => {
    const { unmount } = render(
      <ConfidenceBadge confidence={99.5} label="Confiança do alelo" />,
    );
    expect(screen.getByText("Confiança do alelo: 99.50%").className).toContain(
      "bg-blue-100",
    );
    unmount();

    render(<ConfidenceBadge confidence={50} label="Confiança do alelo" />);
    expect(screen.getByText("Confiança do alelo: 50.00%").className).toContain(
      "bg-yellow-100",
    );
  });
});

describe("AlertBadge", () => {
  it("renders carbapenemase alert with red styling", () => {
    render(
      <AlertBadge alert="carbapenemase" gene="blaNDM-7" dict={dict} />,
    );
    const badge = screen.getByText("Carbapenemase");
    expect(badge.className).toContain("bg-red-100");
  });

  it("renders esbl alert with yellow styling", () => {
    render(<AlertBadge alert="esbl" gene="blaCTX-M-15" dict={dict} />);
    const badge = screen.getByText("ESBL");
    expect(badge.className).toContain("bg-yellow-100");
  });
});

describe("ClinicalAlerts", () => {
  it("renders nothing when no gene has alerts", () => {
    const { container } = render(
      <ClinicalAlerts genes={[gene()]} dict={dict} />,
    );
    expect(container.textContent).toBe("");
  });

  it("groups alerts by type with counts", () => {
    render(
      <ClinicalAlerts
        genes={[
          gene({ alert: "carbapenemase" }),
          gene({
            gene: "blaCTX-M-15",
            alert: "esbl",
          }),
          gene({
            gene: "blaKPC-2",
            alert: "carbapenemase",
          }),
        ]}
        dict={dict}
      />,
    );

    expect(screen.getByText(/Carbapenemase \(2\)/)).toBeTruthy();
    expect(screen.getByText(/ESBL \(1\)/)).toBeTruthy();
  });
});

describe("GeneChip", () => {
  it("renders gene, allele, alert, confidence and drugs", () => {
    render(<GeneChip gene={gene({ alert: "carbapenemase" })} dict={dict} />);

    expect(screen.getByText("blaNDM-7")).toBeTruthy();
    expect(screen.getByText("Alelo 1")).toBeTruthy();
    expect(screen.getByText("Carbapenemase")).toBeTruthy();
    expect(screen.getByText("Confiança do alelo: 100.00%")).toBeTruthy();
    expect(screen.getByText("carbapenem")).toBeTruthy();
  });

  it("omits allele and drug badges when absent", () => {
    render(
      <GeneChip
        gene={gene({ allele: null, drugs: [], confidence: null })}
        dict={dict}
      />,
    );

    expect(screen.queryByText(/^Alelo/)).toBeNull();
    expect(screen.getByText("Confiança do alelo: —")).toBeTruthy();
  });
});
