import { describe, expect, it } from "vitest";
import {
  parsePlasmids,
  parseVfdb,
  toListEntries,
} from "../parseVirulenceMetrics";

describe("toListEntries (re-export)", () => {
  it("re-exports from parseResistance", () => {
    expect(toListEntries(["a", "b"])).toEqual(["a", "b"]);
  });
});

describe("parsePlasmids", () => {
  it("returns empty array for empty input", () => {
    expect(parsePlasmids(null)).toEqual([]);
    expect(parsePlasmids(undefined)).toEqual([]);
    expect(parsePlasmids("")).toEqual([]);
    expect(parsePlasmids([])).toEqual([]);
  });

  it("parses valid plasmid entry", () => {
    const entry =
      "rep11a_1_repA(pB82) (IDENTITY: 100.00 COVERAGE: 100.00 DATABASE: plasmidfinder)";
    const result = parsePlasmids([entry]);

    expect(result).toHaveLength(1);
    expect(result[0].name).toBe("rep11a_1_repA(pB82)");
    expect(result[0].identity).toBe(100);
    expect(result[0].coverage).toBe(100);
    expect(result[0].database).toBe("plasmidfinder");
  });

  it("parses comma-separated string input", () => {
    const input =
      "rep11a_1_repA(pB82) (IDENTITY: 100.00 COVERAGE: 100.00 DATABASE: plasmidfinder), repA(pB82) (IDENTITY: 98.50 COVERAGE: 95.00 DATABASE: plasmidfinder)";
    const result = parsePlasmids(input);

    expect(result).toHaveLength(2);
    expect(result[1].name).toBe("repA(pB82)");
    expect(result[1].identity).toBe(98.5);
  });

  it("handles invalid format without crashing", () => {
    const result = parsePlasmids(["invalid plasmid"]);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe("invalid plasmid");
    expect(result[0].identity).toBeNull();
    expect(result[0].coverage).toBeNull();
    expect(result[0].database).toBeNull();
  });
});

describe("parseVfdb", () => {
  const newFormatEntry =
    "AcrAB Locus: contig_60 acriflavine resistance protein B [AcrAB (VF0568) - Antimicrobial activity/Competitive advantage (VFC0325)] [Klebsiella pneumoniae subsp. pneumoniae NTUH-K2044]";

  const oldFormatEntry =
    "LFJEFIAM_01911: sgrA (sgrA cell wall anchored protein SgrA) [SgrA (VF0540) - Adherence (VFC0001)] [Enterococcus faecium DO]";

  it("returns empty array for empty input", () => {
    expect(parseVfdb(null)).toEqual([]);
    expect(parseVfdb(undefined)).toEqual([]);
    expect(parseVfdb("")).toEqual([]);
    expect(parseVfdb([])).toEqual([]);
  });

  it("parses new format with Locus prefix", () => {
    const result = parseVfdb([newFormatEntry]);
    expect(result).toHaveLength(1);

    const entry = result[0];
    expect(entry.gene).toBe("AcrAB");
    expect(entry.locus).toBe("contig_60");
    expect(entry.description).toBe("acriflavine resistance protein B");
    expect(entry.vfId).toBe("VF0568");
    expect(entry.vfcId).toBe("VFC0325");
    expect(entry.category).toBe("Antimicrobial activity/Competitive advantage");
    expect(entry.organism).toBe("Klebsiella pneumoniae subsp. pneumoniae NTUH-K2044");
  });

  it("parses old format with locus: prefix", () => {
    const result = parseVfdb([oldFormatEntry]);
    expect(result).toHaveLength(1);

    const entry = result[0];
    expect(entry.locus).toBe("LFJEFIAM_01911");
    expect(entry.gene).toBe("sgrA");
    expect(entry.vfId).toBe("VF0540");
    expect(entry.vfcId).toBe("VFC0001");
    expect(entry.category).toBe("Adherence");
    expect(entry.organism).toBe("Enterococcus faecium DO");
  });

  it("cleans duplicated gene from description", () => {
    const entry =
      "acrB Locus: contig_60 ((acrB) acriflavine resistance protein B [AcrAB (VF0568) - Antimicrobial activity/Competitive advantage (VFC0325)] [Klebsiella pneumoniae]";
    const result = parseVfdb([entry]);

    expect(result[0].description).toBe("acriflavine resistance protein B");
  });

  it("falls back to raw as gene for invalid format", () => {
    const result = parseVfdb(["some invalid vfdb entry"]);
    expect(result).toHaveLength(1);
    expect(result[0].gene).toBe("some invalid vfdb entry");
    expect(result[0].locus).toBe("");
    expect(result[0].description).toBe("");
  });

  it("parses comma-separated string input", () => {
    const input = `${newFormatEntry}, ${oldFormatEntry}`;
    const result = parseVfdb(input);

    expect(result).toHaveLength(2);
    expect(result[0].gene).toBe("AcrAB");
    expect(result[1].gene).toBe("sgrA");
  });
});
