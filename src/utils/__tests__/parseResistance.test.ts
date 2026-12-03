import { describe, expect, it } from "vitest";
import {
  groupAcquiredResistance,
  parseMutationEntry,
  toListEntries,
} from "../parseResistance";

describe("toListEntries", () => {
  it("returns empty array for null/undefined/empty string", () => {
    expect(toListEntries(null)).toEqual([]);
    expect(toListEntries(undefined)).toEqual([]);
    expect(toListEntries("")).toEqual([]);
  });

  it("trims and filters empty items from array input", () => {
    expect(toListEntries([" a ", "", " b"])).toEqual(["a", "b"]);
  });

  it("splits comma-separated string into array", () => {
    expect(toListEntries("a, b, c")).toEqual(["a", "b", "c"]);
  });

  it("splits newline-separated string into array", () => {
    expect(toListEntries("a\nb\nc")).toEqual(["a", "b", "c"]);
  });

  it("splits semicolon-separated string into array", () => {
    expect(toListEntries("a;b;c")).toEqual(["a", "b", "c"]);
  });
});

describe("groupAcquiredResistance", () => {
  const validEntry = "blaNDM-7_1 (resistance to carbapenem) (allele confidence 100.00)";

  it("returns empty array for empty input", () => {
    expect(groupAcquiredResistance(null)).toEqual([]);
    expect(groupAcquiredResistance([])).toEqual([]);
    expect(groupAcquiredResistance("")).toEqual([]);
  });

  it("parses a single valid entry", () => {
    const result = groupAcquiredResistance([validEntry]);
    expect(result).toHaveLength(1);
    expect(result[0].classKey).toBe("beta_lactam");
    expect(result[0].genes).toHaveLength(1);

    const gene = result[0].genes[0];
    expect(gene.gene).toBe("blaNDM-7");
    expect(gene.allele).toBe("1");
    expect(gene.drugs).toEqual(["carbapenem"]);
    expect(gene.confidence).toBe(100);
    expect(gene.alert).toBe("carbapenemase");
  });

  it("parses a comma-separated string input", () => {
    const input = `${validEntry}, erm(B)_1 (resistance to clindamycin/erythromycin) (allele confidence 99.86)`;
    const result = groupAcquiredResistance(input);
    expect(result).toHaveLength(2);

    const classKeys = result.map((g) => g.classKey);
    expect(classKeys).toContain("beta_lactam");
    expect(classKeys).toContain("mls");
  });

  it("detects ESBL alert", () => {
    const entry = "blaCTX-M-15_1 (resistance to cephalosporin) (allele confidence 100.00)";
    const result = groupAcquiredResistance([entry]);
    expect(result[0].genes[0].alert).toBe("esbl");
  });

  it("maps drugs to correct classes", () => {
    const cases = [
      { entry: "erm(B)_1 (resistance to clindamycin/erythromycin) (allele confidence 99.86)", expected: "mls" },
      { entry: "aph(3')-III_1 (resistance to amikacin/kanamycin) (allele confidence 100.00)", expected: "aminoglycoside" },
      { entry: "aac(3)-IIa_1 (resistance to gentamicin) (allele confidence 99.77)", expected: "aminoglycoside" },
      { entry: "msr(C)_1 (resistance to erythromycin) (allele confidence 99.50)", expected: "mls" },
      { entry: "ant(6)-Ia_1 (resistance to streptomycin) (allele confidence 98.20)", expected: "aminoglycoside" },
      { entry: "vanA_1 (resistance to vancomycin) (allele confidence 100.00)", expected: "glycopeptide" },
      { entry: "mcr-1.1_1 (resistance to colistin) (allele confidence 100.00)", expected: "polymyxin" },
      { entry: "tetA_1 (resistance to tetracycline) (allele confidence 95.00)", expected: "tetracycline" },
    ];

    for (const { entry, expected } of cases) {
      const result = groupAcquiredResistance([entry]);
      expect(result[0].classKey).toBe(expected);
    }
  });

  it("falls back to 'other' for unmapped drugs", () => {
    const entry = "xyzA_1 (resistance to someDrug) (allele confidence 99.00)";
    const result = groupAcquiredResistance([entry]);
    expect(result[0].classKey).toBe("other");
  });

  it("handles invalid format without crashing", () => {
    const result = groupAcquiredResistance(["invalid entry"]);
    expect(result).toHaveLength(1);
    expect(result[0].classKey).toBe("other");
    expect(result[0].genes[0].confidence).toBeNull();
    expect(result[0].genes[0].allele).toBeNull();
  });

  it("groups multiple genes by class in clinical order", () => {
    const input = [
      "blaNDM-7_1 (resistance to carbapenem) (allele confidence 100.00)",
      "erm(B)_1 (resistance to clindamycin) (allele confidence 99.86)",
      "aph(3')-III_1 (resistance to amikacin) (allele confidence 100.00)",
      "aac(3)-IIa_1 (resistance to gentamicin) (allele confidence 99.77)",
    ];

    const result = groupAcquiredResistance(input);
    const classKeys = result.map((g) => g.classKey);

    expect(classKeys).toEqual(["beta_lactam", "aminoglycoside", "mls"]);
  });
});

describe("parseMutationEntry", () => {
  it("parses gene: change format", () => {
    expect(parseMutationEntry("pmrB: L14Q")).toEqual({
      raw: "pmrB: L14Q",
      gene: "pmrB",
      change: "L14Q",
      detail: null,
    });
  });

  it("parses gene change format", () => {
    expect(parseMutationEntry("pmrB L14Q")).toEqual({
      raw: "pmrB L14Q",
      gene: "pmrB",
      change: "L14Q",
      detail: null,
    });
  });

  it("parses gene change with detail", () => {
    expect(parseMutationEntry("pmrB L14Q (some detail)")).toEqual({
      raw: "pmrB L14Q (some detail)",
      gene: "pmrB",
      change: "L14Q",
      detail: "some detail",
    });
  });

  it("falls back to gene-only for invalid format", () => {
    const result = parseMutationEntry("singleword");
    expect(result.gene).toBe("singleword");
    expect(result.change).toBeNull();
    expect(result.detail).toBeNull();
  });
});
