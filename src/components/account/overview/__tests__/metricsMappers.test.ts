import { describe, expect, it } from "vitest";
import {
  mapStatusData,
  mapTypeData,
  mapDurationData,
  mapTopSpeciesData,
  mapTopGenesData,
  mapMonthlyData,
  mapNetworkData,
  mapTopCountriesData,
  mapQueueWaitData,
  mapStepSummaryData,
  mapStepPercentileData,
} from "../metricsMappers";
import { BAR_COLORS, STATUS_COLORS } from "../ChartPrimitives";
import type {
  AnalysesByStatus,
  AnalysisTypeMetric,
  CountryMetric,
  GeneMetric,
  SpeciesMetric,
} from "@/redux/services/admin/adminMetricsService";

const analysisType = (
  type: string,
  count: number,
  avg = 0,
  p95 = 0,
): AnalysisTypeMetric => ({
  type,
  count,
  avg_duration_seconds: avg,
  p95_duration_seconds: p95,
});

// fixtures are partial/unknown keys by design: the mapper iterates Object.entries
const status = (counts: Record<string, number>) => counts as AnalysesByStatus;

describe("mapStatusData", () => {
  const statusValues = { done: "Concluídas", failed: "Falhas" };

  it("keeps only positive counts with dict label and status color", () => {
    expect(mapStatusData(status({ done: 3, failed: 0 }), statusValues)).toEqual([
      { name: "Concluídas", value: 3, fill: STATUS_COLORS.done },
    ]);
  });

  it("capitalizes unknown keys and falls back to failed color", () => {
    expect(mapStatusData(status({ queued: 2 }), statusValues)).toEqual([
      { name: "Queued", value: 2, fill: STATUS_COLORS.failed },
    ]);
  });

  it("returns [] for undefined input", () => {
    expect(mapStatusData(undefined, statusValues)).toEqual([]);
  });
});

describe("mapTypeData", () => {
  it("filters zero counts, translates names and cycles palette", () => {
    const byType = [
      analysisType("ARIBA", 2),
      analysisType("mydb", 0),
      analysisType("cgmlst", 1),
      analysisType("custom", 1),
      analysisType("last", 1),
    ];
    expect(mapTypeData(byType, { ariba: "ARIBA" }, ["a", "b", "c"])).toEqual([
      { name: "ARIBA", value: 2, fill: "a" },
      { name: "cgmlst", value: 1, fill: "b" },
      { name: "custom", value: 1, fill: "c" },
      { name: "last", value: 1, fill: "a" },
    ]);
  });

  it("falls back to raw type when dict misses", () => {
    expect(mapTypeData([analysisType("MYDB", 5)], {})[0].name).toBe("MYDB");
  });
});

describe("mapDurationData", () => {
  it("converts seconds to minutes and filters zero counts", () => {
    const byType = [
      analysisType("ariba", 2, 90, 180),
      analysisType("mydb", 0, 999, 999),
    ];
    expect(mapDurationData(byType, { ariba: "ARIBA" })).toEqual([
      { name: "ARIBA", avg: 1.5, p95: 3 },
    ]);
  });
});

describe("mapTopSpeciesData", () => {
  const species = (i: number): SpeciesMetric => ({
    species: `sp${i}`,
    count: i + 1,
  });

  it("keeps top 10 and sums the rest into an others bucket", () => {
    const result = mapTopSpeciesData(
      Array.from({ length: 12 }, (_, i) => species(i)),
      "Outros",
    );
    expect(result).toHaveLength(11);
    expect(result[9]).toEqual({ name: "sp9", value: 10, fill: BAR_COLORS[9] });
    expect(result[10]).toEqual({
      name: "Outros",
      value: 11 + 12,
      fill: BAR_COLORS[10],
    });
  });

  it("omits others bucket when 10 or fewer species", () => {
    const result = mapTopSpeciesData(
      Array.from({ length: 10 }, (_, i) => species(i)),
      "Outros",
    );
    expect(result).toHaveLength(10);
    expect(result.some((d) => d.name === "Outros")).toBe(false);
  });

  it("filters zero counts", () => {
    expect(
      mapTopSpeciesData([{ species: "none", count: 0 }], "Outros"),
    ).toEqual([]);
  });
});

describe("mapTopGenesData", () => {
  it("uses first word of gene name, filters zeros and caps at 10", () => {
    const genes: GeneMetric[] = [
      { gene: "blaNDM-7 variant", count: 5 },
      { gene: "erm(B)_1", count: 0 },
      ...Array.from({ length: 11 }, (_, i) => ({ gene: `g${i}`, count: 1 })),
    ];
    const result = mapTopGenesData(genes);
    expect(result).toHaveLength(10);
    expect(result[0]).toEqual({
      name: "blaNDM-7",
      value: 5,
      fill: BAR_COLORS[0],
    });
    expect(result.some((d) => d.name === "erm(B)_1")).toBe(false);
  });
});

describe("mapMonthlyData", () => {
  it("formats valid months with locale and UTC timezone", () => {
    const [datum] = mapMonthlyData([{ month: "2026-12", count: 4 }], "pt");
    expect(datum.value).toBe(4);
    expect(datum.name).toBe(
      new Date("2026-12-01T00:00:00Z").toLocaleDateString("pt", {
        month: "short",
        year: "2-digit",
        timeZone: "UTC",
      }),
    );
  });

  it("keeps raw string for invalid months", () => {
    const [datum] = mapMonthlyData([{ month: "bad-month", count: 1 }], "pt");
    expect(datum.name).toBe("bad-month");
  });
});

describe("mapNetworkData", () => {
  it("labels in/out entries and drops zeros", () => {
    expect(
      mapNetworkData({ in_network: 5, out_network: 0 }, "Sim", "Não"),
    ).toEqual([{ name: "Sim", value: 5, fill: "#16a34a" }]);
  });

  it("returns [] for undefined metric", () => {
    expect(mapNetworkData(undefined, "Sim", "Não")).toEqual([]);
  });
});

describe("mapTopCountriesData", () => {
  it("filters zeros and caps at 10", () => {
    const countries: CountryMetric[] = [
      { country: "BRA", count: 3 },
      { country: "ARG", count: 0 },
      ...Array.from({ length: 11 }, (_, i) => ({ country: `c${i}`, count: 1 })),
    ];
    const result = mapTopCountriesData(countries);
    expect(result).toHaveLength(10);
    expect(result[0]).toEqual({ name: "BRA", value: 3, fill: BAR_COLORS[0] });
  });
});

describe("mapQueueWaitData", () => {
  it("converts seconds to minutes", () => {
    expect(
      mapQueueWaitData({ avg_seconds: 90, p95_seconds: 300 }, "Média"),
    ).toEqual([
      { name: "Média", value: 1.5, fill: "#0A6354" },
      { name: "P95", value: 5, fill: "#F59E0B" },
    ]);
  });

  it("returns [] for undefined metric", () => {
    expect(mapQueueWaitData(undefined, "Média")).toEqual([]);
  });
});

describe("mapStepSummaryData & mapStepPercentileData", () => {
  const sampleStats = [
    {
      step: "fastqc",
      total_runs: 10,
      average_duration: 120000,
      min_duration: 30000,
      max_duration: 300000,
      p50_duration: 90000,
      p95_duration: 240000,
      p99_duration: 270000,
    },
    {
      step: "unused_step",
      total_runs: 0,
      average_duration: 0,
      min_duration: 0,
      max_duration: 0,
      p50_duration: 0,
      p95_duration: 0,
      p99_duration: 0,
    },
  ];

  it("maps summary durations from ms to minutes and filters steps with zero runs", () => {
    expect(mapStepSummaryData(sampleStats)).toEqual([
      { name: "fastqc", min: 0.5, avg: 2, max: 5 },
    ]);
    expect(mapStepSummaryData(undefined)).toEqual([]);
  });

  it("maps percentile durations from ms to minutes and filters steps with zero runs", () => {
    expect(mapStepPercentileData(sampleStats)).toEqual([
      { name: "fastqc", p50: 1.5, p95: 4, p99: 4.5 },
    ]);
    expect(mapStepPercentileData(undefined)).toEqual([]);
  });
});
