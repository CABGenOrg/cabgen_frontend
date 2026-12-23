import type {
  AnalysesByStatus,
  AnalysisTypeMetric,
  CountryMetric,
  GeneMetric,
  MonthMetric,
  NetworkMetric,
  QueueWaitMetric,
  SpeciesMetric,
  StepElapsedTimeMetric,
} from "@/redux/services/admin/adminMetricsService";
import {
  BAR_COLORS,
  STATUS_COLORS,
  type ChartDatum,
  type DurationDatum,
  type MonthDatum,
  type StepSummaryDatum,
  type StepPercentileDatum,
} from "./ChartPrimitives";

export const mapStatusData = (
  byStatus: AnalysesByStatus | undefined,
  statusValues: Record<string, string>,
): ChartDatum[] =>
  Object.entries(byStatus ?? {})
    .filter(([, value]) => value > 0)
    .map(([key, value]) => {
      const lower = key.toLowerCase();
      return {
        name: statusValues[lower] ?? key[0].toUpperCase() + key.slice(1),
        value,
        fill: STATUS_COLORS[lower] ?? STATUS_COLORS.failed,
      };
    });

export const mapTypeData = (
  byType: AnalysisTypeMetric[] | undefined,
  analysisTypeDict: Record<string, string>,
  palette: string[] = BAR_COLORS,
): ChartDatum[] =>
  (byType ?? [])
    .filter((t) => t.count > 0)
    .map((t, i) => ({
      name: analysisTypeDict[t.type.toLowerCase()] ?? t.type,
      value: t.count,
      fill: palette[i % palette.length],
    }));

export const mapDurationData = (
  byType: AnalysisTypeMetric[] | undefined,
  analysisTypeDict: Record<string, string>,
): DurationDatum[] =>
  (byType ?? [])
    .filter((t) => t.count > 0)
    .map((t) => ({
      name: analysisTypeDict[t.type.toLowerCase()] ?? t.type,
      avg: t.avg_duration_seconds / 60,
      p95: t.p95_duration_seconds / 60,
    }));

export const mapTopSpeciesData = (
  speciesList: SpeciesMetric[] | undefined,
  othersLabel: string,
): ChartDatum[] => {
  const all = (speciesList ?? []).filter((s) => s.count > 0);
  const top10 = all.slice(0, 10);
  const othersCount = all.slice(10).reduce((sum, s) => sum + s.count, 0);
  return [
    ...top10.map((s, i) => ({
      name: s.species,
      value: s.count,
      fill: BAR_COLORS[i % BAR_COLORS.length],
    })),
    ...(othersCount > 0
      ? [{ name: othersLabel, value: othersCount, fill: BAR_COLORS[10] }]
      : []),
  ];
};

export const mapTopGenesData = (
  genes: GeneMetric[] | undefined,
): ChartDatum[] =>
  (genes ?? [])
    .filter((g) => g.count > 0)
    .slice(0, 10)
    .map((g, i) => ({
      name: g.gene.split(" ")[0],
      value: g.count,
      fill: BAR_COLORS[i % BAR_COLORS.length],
    }));

export const mapMonthlyData = (
  months: MonthMetric[] | undefined,
  lang: string,
): MonthDatum[] =>
  (months ?? []).map((m) => {
    const d = new Date(`${m.month}-01T00:00:00Z`);
    return {
      name: isNaN(d.getTime())
        ? m.month
        : d.toLocaleDateString(lang, {
            month: "short",
            year: "2-digit",
            timeZone: "UTC",
          }),
      value: m.count,
    };
  });

export const mapNetworkData = (
  metric: NetworkMetric | undefined,
  yesLabel: string,
  noLabel: string,
): ChartDatum[] =>
  metric
    ? [
        { name: yesLabel, value: metric.in_network, fill: "#16a34a" },
        { name: noLabel, value: metric.out_network, fill: "#dc2626" },
      ].filter((d) => d.value > 0)
    : [];

export const mapTopCountriesData = (
  countries: CountryMetric[] | undefined,
): ChartDatum[] =>
  (countries ?? [])
    .filter((c) => c.count > 0)
    .slice(0, 10)
    .map((c, i) => ({
      name: c.country,
      value: c.count,
      fill: BAR_COLORS[i % BAR_COLORS.length],
    }));

export const mapQueueWaitData = (
  queueWait: QueueWaitMetric | undefined,
  avgLabel: string,
): ChartDatum[] =>
  queueWait
    ? [
        {
          name: avgLabel,
          value: queueWait.avg_seconds / 60,
          fill: "#0A6354",
        },
        {
          name: "P95",
          value: queueWait.p95_seconds / 60,
          fill: "#F59E0B",
        },
      ]
    : [];

export const mapStepSummaryData = (
  stats: StepElapsedTimeMetric[] | undefined,
): StepSummaryDatum[] =>
  (stats ?? [])
    .filter((s) => s.total_runs > 0)
    .map((s) => ({
      name: s.step,
      min: s.min_duration / 60000,
      avg: s.average_duration / 60000,
      max: s.max_duration / 60000,
    }));

export const mapStepPercentileData = (
  stats: StepElapsedTimeMetric[] | undefined,
): StepPercentileDatum[] =>
  (stats ?? [])
    .filter((s) => s.total_runs > 0)
    .map((s) => ({
      name: s.step,
      p50: s.p50_duration / 60000,
      p95: s.p95_duration / 60000,
      p99: s.p99_duration / 60000,
    }));
