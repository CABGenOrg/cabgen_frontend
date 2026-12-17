import { describe, expect, it } from "vitest";
import {
  getGeneFamily,
  normalizeGene,
  normalizeMlst,
  normalizePlasmid,
  normalizeSpecies,
} from "../geneNormalization";

describe("geneNormalization", () => {
  it("normalizes species by collapsing spaces and removing subspecies suffixes", () => {
    expect(normalizeSpecies("  Klebsiella   pneumoniae subsp pneumoniae ")).toBe(
      "Klebsiella pneumoniae",
    );
    expect(normalizeSpecies("Escherichia coli subsp. coli")).toBe(
      "Escherichia coli",
    );
    expect(normalizeSpecies("Acinetobacter baumannii")).toBe(
      "Acinetobacter baumannii",
    );
  });

  it("normalizes genes and tracks inexact asterisk markers", () => {
    expect(normalizeGene(" NDM-1* ")).toEqual({ name: "NDM-1", inexact: true });
    expect(normalizeGene("KPC-2")).toEqual({ name: "KPC-2", inexact: false });
    expect(normalizeGene("")).toEqual({ name: "", inexact: false });
  });

  it("extracts gene families preserving OXA sub-numbers", () => {
    expect(getGeneFamily("KPC-2")).toBe("KPC");
    expect(getGeneFamily("NDM-1*")).toBe("NDM");
    expect(getGeneFamily("OXA-23")).toBe("OXA-23");
    expect(getGeneFamily("oxa-58*")).toBe("OXA-58");
    expect(getGeneFamily("sul1")).toBe("sul1");
    expect(getGeneFamily("   ")).toBe("");
  });

  it("normalizes plasmid replicons by stripping allele suffixes", () => {
    expect(normalizePlasmid("IncFIB(K)_1_Kpn3")).toBe("IncFIB(K)");
    expect(normalizePlasmid("IncX3_1")).toBe("IncX3");
    expect(normalizePlasmid("ColRNAI")).toBe("ColRNAI");
    expect(normalizePlasmid("  ")).toBe("");
  });

  it("normalizes MLST values treating unavailable entries as null", () => {
    expect(normalizeMlst(null)).toBeNull();
    expect(normalizeMlst("   ")).toBeNull();
    expect(normalizeMlst("Not available for this species")).toBeNull();
    expect(normalizeMlst(" 258 ")).toBe("258");
    expect(normalizeMlst("New ST")).toBe("New ST");
  });
});
