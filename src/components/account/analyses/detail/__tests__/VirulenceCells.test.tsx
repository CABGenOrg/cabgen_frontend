import "@testing-library/jest-dom";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AcquiredResistanceCell } from "../AcquiredResistanceCell";
import { MutationsCell } from "../MutationsCell";
import { PlasmidCell } from "../PlasmidCell";
import { VfdbCell } from "../VfdbCell";
import type { MetricsDict } from "../ResistanceBadges";

type MockDict = MetricsDict;

const mockDict = {
  amrClasses: {
    beta_lactam: "Beta-lactams",
    aminoglycoside: "Aminoglycosides",
    quinolone_phenicol: "Quinolones & Phenicols",
    mls: "MLS",
    folate_pathway: "Folate Pathway",
    fosfomycin: "Fosfomycin",
    tetracycline: "Tetracyclines",
    polymyxin: "Polymyxins",
    glycopeptide: "Glycopeptides",
    oxazolidinone: "Oxazolidinones",
    other: "Other",
  },
  amrAlerts: {
    carbapenemase: "Carbapenemase",
    esbl: "ESBL",
  },
  virulenceUi: {
    totalGenes: "Total genes",
    affectedClasses: "Affected classes",
    avgConfidence: "Average confidence",
    exactAlleles: "100% alleles",
    viewByClass: "By Class",
    viewTable: "Table",
    searchPlaceholder: "Search gene or antimicrobial...",
    confidenceAll: "All",
    confidence100: "100%",
    confidenceBelow100: "< 100%",
    allClasses: "All classes",
    gene: "Gene",
    class: "Class",
    allele: "Allele",
    change: "Change",
    drugs: "Drugs",
    alerts: "Alerts",
    noResults: "No results",
    carbapenemaseAlert: "Carbapenemase detected",
    esblAlert: "ESBL detected",
    identity: "Identity",
    coverage: "Coverage",
    database: "Database",
    locus: "Locus",
    organism: "Organism",
    description: "Description",
    expandAll: "Expand all",
    collapseAll: "Collapse all",
    uncategorized: "Uncategorized",
    vfdbSearchPlaceholder: "Search vfdb...",
  },
  noneDetected: "None detected",
  filterPlaceholder: "Filter...",
  noMatches: "No matching items",
  showAll: "Show all",
  showLess: "Show less",
  alleleConfidence: "Allele confidence",
  mutations: "Mutations",
  genes: "Genes",
  drugs: "Drugs",
  alerts: "Alerts",
} as unknown as MockDict;

describe("AcquiredResistanceCell", () => {
  it("shows em dash for empty input", () => {
    render(<AcquiredResistanceCell value={[]} dict={mockDict} />);
    expect(screen.getByText("—")).toBeTruthy();
  });

  it("renders resistance genes grouped by class", () => {
    const value = [
      "blaNDM-7_1 (resistance to carbapenem) (allele confidence 100.00)",
      "erm(B)_1 (resistance to clindamycin/erythromycin) (allele confidence 99.86)",
    ];

    render(<AcquiredResistanceCell value={value} dict={mockDict} />);

    expect(screen.getByText("Beta-lactams (1)")).toBeTruthy();
    expect(screen.getByText("MLS (1)")).toBeTruthy();
    expect(screen.getByText("blaNDM-7")).toBeTruthy();
    expect(screen.getByText("erm(B)")).toBeTruthy();
  });

  it("shows controls when more than 3 genes", () => {
    const value = [
      "blaNDM-7_1 (resistance to carbapenem) (allele confidence 100.00)",
      "erm(B)_1 (resistance to clindamycin) (allele confidence 99.86)",
      "aph(3')-III_1 (resistance to amikacin) (allele confidence 100.00)",
      "aac(3)-IIa_1 (resistance to gentamicin) (allele confidence 99.77)",
    ];

    render(<AcquiredResistanceCell value={value} dict={mockDict} />);

    expect(screen.getByPlaceholderText("Search gene or antimicrobial...")).toBeTruthy();
    expect(screen.getByText("By Class")).toBeTruthy();
    expect(screen.getByText("Table")).toBeTruthy();
  });

  it("filters by search term", async () => {
    const user = userEvent.setup();
    const value = [
      "blaNDM-7_1 (resistance to carbapenem) (allele confidence 100.00)",
      "erm(B)_1 (resistance to clindamycin) (allele confidence 99.86)",
      "aph(3')-III_1 (resistance to amikacin) (allele confidence 100.00)",
      "aac(3)-IIa_1 (resistance to gentamicin) (allele confidence 99.77)",
    ];

    render(<AcquiredResistanceCell value={value} dict={mockDict} />);

    const input = screen.getByPlaceholderText("Search gene or antimicrobial...");
    await user.type(input, "blaNDM");

    expect(screen.getByText("blaNDM-7")).toBeTruthy();
    expect(screen.queryByText("erm(B)")).not.toBeTruthy();
  });

  it("renders clinical alerts", () => {
    const value = [
      "blaNDM-7_1 (resistance to carbapenem) (allele confidence 100.00)",
      "blaCTX-M-15_1 (resistance to cephalosporin) (allele confidence 100.00)",
      "erm(B)_1 (resistance to clindamycin) (allele confidence 99.86)",
    ];

    render(<AcquiredResistanceCell value={value} dict={mockDict} />);

    expect(screen.getByText(/Carbapenemase \(1\)/)).toBeTruthy();
    expect(screen.getByText(/ESBL \(1\)/)).toBeTruthy();
  });

  it("switches to table view", async () => {
    const user = userEvent.setup();
    const value = [
      "blaNDM-7_1 (resistance to carbapenem) (allele confidence 100.00)",
      "erm(B)_1 (resistance to clindamycin) (allele confidence 99.86)",
      "aph(3')-III_1 (resistance to amikacin) (allele confidence 100.00)",
      "aac(3)-IIa_1 (resistance to gentamicin) (allele confidence 99.77)",
    ];

    render(<AcquiredResistanceCell value={value} dict={mockDict} />);

    await user.click(screen.getByText("Table"));

    expect(screen.getByText("Allele confidence")).toBeTruthy();
    expect(screen.getByText("Drugs")).toBeTruthy();
    expect(screen.getByText("Alerts")).toBeTruthy();
  });
});

describe("MutationsCell", () => {
  it("shows em dash for empty input", () => {
    render(<MutationsCell value={[]} />);
    expect(screen.getByText("—")).toBeTruthy();
  });

  it("renders mutation cards", () => {
    const value = ["pmrB: L14Q", "mcrA G650E (detail)"];

    render(<MutationsCell value={value} />);

    expect(screen.getByText("pmrB")).toBeTruthy();
    expect(screen.getByText("L14Q")).toBeTruthy();
    expect(screen.getByText("mcrA")).toBeTruthy();
    expect(screen.getByText("G650E")).toBeTruthy();
    expect(screen.getByText("detail")).toBeTruthy();
  });

  it("applies highlight style when highlight prop is true", () => {
    const value = ["pmrB: L14Q"];

    const { container } = render(<MutationsCell value={value} highlight />);

    const card = container.querySelector("[class*='border-red']");
    expect(card).toBeTruthy();
  });
});

describe("PlasmidCell", () => {
  it("shows em dash for empty input", () => {
    render(<PlasmidCell value={[]} dict={mockDict} />);
    expect(screen.getByText("—")).toBeTruthy();
  });

  it("renders plasmid cards", () => {
    const value = [
      "rep11a_1_repA(pB82) (IDENTITY: 100.00 COVERAGE: 100.00 DATABASE: plasmidfinder)",
    ];

    render(<PlasmidCell value={value} dict={mockDict} />);

    expect(screen.getByText("rep11a_1_repA(pB82)")).toBeTruthy();
    expect(screen.getByText("Identity: 100.00%")).toBeTruthy();
    expect(screen.getByText("Coverage: 100.00%")).toBeTruthy();
    expect(screen.getByText("Database: plasmidfinder")).toBeTruthy();
  });
});

describe("VfdbCell", () => {
  it("shows em dash for empty input", () => {
    render(<VfdbCell value={[]} dict={mockDict} />);
    expect(screen.getByText("—")).toBeTruthy();
  });

  it("renders vfdb entries", () => {
    const value = [
      "AcrAB Locus: contig_60 acriflavine resistance protein B [AcrAB (VF0568) - Antimicrobial activity/Competitive advantage (VFC0325)] [Klebsiella pneumoniae]",
      "fimA Locus: contig_83 type 1 major fimbrial subunit precursor [fimA (VF0566) - Adherence (VFC0001)] [Klebsiella pneumoniae]",
    ];

    render(<VfdbCell value={value} dict={mockDict} />);

    expect(screen.getByText("AcrAB")).toBeTruthy();
    expect(screen.getByText("Locus: contig_60")).toBeTruthy();
    expect(screen.getByText("acriflavine resistance protein B")).toBeTruthy();
    expect(screen.getByText("fimA")).toBeTruthy();
    expect(screen.getByText("Locus: contig_83")).toBeTruthy();
  });

  it("shows search input when many gene groups", () => {
    const value = [
      "AcrAB Locus: contig_60 acriflavine resistance protein B [AcrAB (VF0568) - Antimicrobial activity/Competitive advantage (VFC0325)] [Klebsiella pneumoniae]",
      "fimA Locus: contig_83 type 1 major fimbrial subunit precursor [fimA (VF0566) - Adherence (VFC0001)] [Klebsiella pneumoniae]",
      "fimB Locus: contig_83 tyrosine recombinase [fimB (VF0566) - Adherence (VFC0001)] [Klebsiella pneumoniae]",
      "fimC Locus: contig_83 periplasmic chaperone [fimC (VF0566) - Adherence (VFC0001)] [Klebsiella pneumoniae]",
    ];

    render(<VfdbCell value={value} dict={mockDict} />);

    expect(screen.getByPlaceholderText("Search vfdb...")).toBeTruthy();
  });

  it("filters by search term", async () => {
    const user = userEvent.setup();
    const value = [
      "AcrAB Locus: contig_60 acriflavine resistance protein B [AcrAB (VF0568) - Antimicrobial activity/Competitive advantage (VFC0325)] [Klebsiella pneumoniae]",
      "fimA Locus: contig_83 type 1 major fimbrial subunit precursor [fimA (VF0566) - Adherence (VFC0001)] [Klebsiella pneumoniae]",
      "fimB Locus: contig_83 tyrosine recombinase [fimB (VF0566) - Adherence (VFC0001)] [Klebsiella pneumoniae]",
      "fimC Locus: contig_83 periplasmic chaperone [fimC (VF0566) - Adherence (VFC0001)] [Klebsiella pneumoniae]",
    ];

    render(<VfdbCell value={value} dict={mockDict} />);

    const input = screen.getByPlaceholderText("Search vfdb...");
    await user.type(input, "fimA");

    expect(screen.getByText("fimA")).toBeTruthy();
    expect(screen.queryByText("AcrAB")).not.toBeTruthy();
  });

  it("adds title attribute with raw entries", () => {
    const raw =
      "AcrAB Locus: contig_60 acriflavine resistance protein B [AcrAB (VF0568) - Antimicrobial activity/Competitive advantage (VFC0325)] [Klebsiella pneumoniae]";

    const { container } = render(<VfdbCell value={[raw]} dict={mockDict} />);

    const card = container.querySelector("[title*='AcrAB']");
    expect(card).toBeTruthy();
  });

  it("renders category badge with color class", () => {
    const raw =
      "AcrAB Locus: contig_60 acriflavine resistance protein B [AcrAB (VF0568) - Antimicrobial activity/Competitive advantage (VFC0325)] [Klebsiella pneumoniae]";

    render(<VfdbCell value={[raw]} dict={mockDict} />);

    const badge = screen.getByText("Antimicrobial activity/Competitive advantage");
    expect(badge).toBeTruthy();
    expect(badge.className).toContain("bg-");
  });

  it("truncates long organism text", () => {
    const raw =
      "AcrAB Locus: contig_60 acriflavine resistance protein B [AcrAB (VF0568) - Antimicrobial activity/Competitive advantage (VFC0325)] [Klebsiella pneumoniae subsp. pneumoniae NTUH-K2044]";

    const { container } = render(<VfdbCell value={[raw]} dict={mockDict} />);

    const organism = container.querySelector("[class*='line-clamp-2']");
    expect(organism).toBeTruthy();
  });
});
