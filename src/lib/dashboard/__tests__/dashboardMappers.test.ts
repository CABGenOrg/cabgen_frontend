import { describe, expect, it } from "vitest";
import {
  buildDashboardData,
  buildScopedDashboardData,
} from "../dashboardMappers";
import { dashboardFixture } from "../mocks/dashboardFixture";
import type { DashboardSample } from "../types";

const makeSample = (
  overrides: Partial<DashboardSample>,
): DashboardSample => ({
  id: "id-1",
  species: "Klebsiella pneumoniae",
  plasmids: [],
  mlst: "11",
  carbapenemases: [],
  oxa51_like: [],
  fluoroquinolones: [],
  sulfonamides: [],
  aminoglycosides: [],
  esbl: [],
  state: "Goiás",
  material: "Sangue total",
  year: 2026,
  latitude: -16.6869,
  longitude: -49.2648,
  ...overrides,
});

describe("buildDashboardData", () => {
  it("returns empty totals and collections for no samples", () => {
    expect(buildDashboardData([], "Outras")).toEqual({
      totals: {
        samples: 0,
        species: 0,
        states: 0,
        genes: 0,
        sequenceTypes: 0,
        plasmids: 0,
        carbapenemasePct: 0,
        mdrPct: 0,
        coProducers: 0,
        brazilSamples: 0,
        outsideBrazil: 0,
        newStCount: 0,
      },
      species: [],
      samplesByYear: [],
      yearSeries: [],
      states: [],
      speciesByState: [],
      resistanceByClass: [
        { className: "carbapenemases", count: 0, percentage: 0 },
        { className: "oxa51_like", count: 0, percentage: 0 },
        { className: "fluoroquinolones", count: 0, percentage: 0 },
        { className: "sulfonamides", count: 0, percentage: 0 },
        { className: "aminoglycosides", count: 0, percentage: 0 },
        { className: "esbl", count: 0, percentage: 0 },
      ],
      topGenes: [],
      allGenes: [],
      speciesClassHeatmap: [],
      carbapenemasesByYear: [],
      carbapenemaseFamilies: [],
      coResistance: [],
      topMlst: [],
      allMlst: [],
      topPlasmids: [],
      allPlasmids: [],
      materials: [],
      sampleRows: [],
    });
  });

  it("aggregates fixture samples across geography, resistance, clones and materials", () => {
    const data = buildDashboardData(dashboardFixture, "Outras");

    expect(data.totals.samples).toBe(dashboardFixture.length);
    expect(data.totals.states).toBe(5);
    expect(data.totals.species).toBe(6);
    expect(data.totals.brazilSamples).toBe(16);
    expect(data.totals.outsideBrazil).toBe(2);
    expect(data.speciesByState.some((row) => row.isOutsideBrazil && row.state === "Outro")).toBe(true);
    expect(data.speciesByState.some((row) => row.uf === "GO" && !row.isOutsideBrazil)).toBe(true);
    expect(data.totals.newStCount).toBe(2);
    expect(data.totals.coProducers).toBeGreaterThanOrEqual(2);
    expect(data.totals.carbapenemasePct).toBeGreaterThan(0);
    expect(data.totals.mdrPct).toBeGreaterThan(0);

    expect(data.species[0].name).toBe("Klebsiella pneumoniae");
    expect(data.yearSeries).toHaveLength(6);
    expect(data.yearSeries[5]).toBe("Outras");
    expect(data.samplesByYear.map((y) => y.year)).toEqual([2025, 2026]);

    expect(data.states[0].uf).toBe("GO");
    expect(data.states.some((s) => s.name === "Outro")).toBe(false);
    expect(data.resistanceByClass).toHaveLength(6);
    expect(data.topGenes.length).toBeGreaterThan(0);
    expect(data.speciesClassHeatmap.length).toBeGreaterThan(0);
    expect(data.carbapenemaseFamilies).toContain("KPC");
    expect(data.carbapenemasesByYear.map((r) => r.year)).toEqual([2025, 2026]);
    expect(data.topMlst.length).toBeGreaterThan(0);
    expect(data.topPlasmids.length).toBeGreaterThan(0);
    expect(data.materials.length).toBeGreaterThan(0);
  });

  it("deduplicates starred genes, detects co-producers and MDR, and groups overflow species", () => {
    const samples: DashboardSample[] = [
      makeSample({
        id: "1",
        species: "Species A",
        year: 2025,
        carbapenemases: ["KPC-2", "NDM-1"],
        fluoroquinolones: ["OqxA"],
        esbl: ["CTX-M-15"],
        plasmids: ["IncX3_1"],
        mlst: "New ST",
        state: "Outro",
        material: "Sangue",
      }),
      makeSample({
        id: "2",
        species: "Species A subsp x",
        year: 2025,
        carbapenemases: ["NDM-1*"],
        plasmids: ["IncX3_2"],
        mlst: "Not available for this species",
        state: "Goiás",
        material: "Sangue",
      }),
      makeSample({ id: "3", species: "Species B", year: 2026, mlst: "258" }),
      makeSample({ id: "4", species: "Species C", year: 2026, mlst: "11" }),
      makeSample({ id: "5", species: "Species D", year: 2026, mlst: "11" }),
      makeSample({ id: "6", species: "Species E", year: 2026, mlst: "17" }),
      makeSample({ id: "7", species: "Species F", year: 2026, mlst: "48" }),
    ];

    const data = buildDashboardData(samples, "Others");

    expect(data.totals).toEqual({
      samples: 7,
      species: 6,
      states: 1,
      genes: 4,
      sequenceTypes: 4,
      plasmids: 1,
      carbapenemasePct: 29,
      mdrPct: 14,
      coProducers: 1,
      brazilSamples: 6,
      outsideBrazil: 1,
      newStCount: 1,
    });

    expect(data.yearSeries).toEqual([
      "Species A",
      "Species B",
      "Species C",
      "Species D",
      "Species E",
      "Others",
    ]);

    expect(data.topMlst[0]).toEqual({
      species: "Species B",
      st: "ST258",
      label: "Species B — ST258",
      count: 1,
    });
    expect(data.topPlasmids).toEqual([{ name: "IncX3", count: 2 }]);
    expect(data.materials.find((m) => m.material === "Sangue")?.carbapenemasePct).toBe(100);
    expect(data.materials.find((m) => m.material === "Sangue total")?.carbapenemasePct).toBe(0);
  });

  it("exposes unsliced allGenes, allMlst and allPlasmids beyond top chart limits", () => {
    const samples: DashboardSample[] = Array.from({ length: 18 }, (_, idx) =>
      makeSample({
        id: `sample-${idx}`,
        species: `Species ${idx + 1}`,
        mlst: String(100 + idx),
        carbapenemases: [`GENE-${idx + 1}`],
        plasmids: [`IncX${idx + 1}_1`],
      }),
    );

    const data = buildDashboardData(samples, "Outras");

    expect(data.topGenes).toHaveLength(15);
    expect(data.allGenes).toHaveLength(18);
    expect(data.topMlst).toHaveLength(12);
    expect(data.allMlst).toHaveLength(18);
    expect(data.topPlasmids).toHaveLength(12);
    expect(data.allPlasmids).toHaveLength(18);
  });

  it("builds isolated brazil and outside scopes and omits IDs from sampleRows", () => {
    const scoped = buildScopedDashboardData(dashboardFixture, "Outras");

    expect(scoped.all.totals.samples).toBe(18);
    expect(scoped.brazil.totals.samples).toBe(16);
    expect(scoped.brazil.totals.outsideBrazil).toBe(0);
    expect(scoped.brazil.sampleRows.every((r) => !r.isOutsideBrazil)).toBe(true);

    expect(scoped.outside.totals.samples).toBe(2);
    expect(scoped.outside.totals.brazilSamples).toBe(0);
    expect(scoped.outside.states).toHaveLength(0);
    expect(scoped.outside.sampleRows.every((r) => r.isOutsideBrazil)).toBe(true);

    expect(scoped.byState["52"].totals.samples).toBeGreaterThan(0);
    expect(scoped.byState["52"].sampleRows.every((r) => r.uf === "GO")).toBe(true);

    expect("id" in scoped.all.sampleRows[0]).toBe(false);
  });
});
