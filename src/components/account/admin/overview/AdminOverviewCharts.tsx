"use client";

import React from "react";
import {
  DonutChartCard,
  HorizontalBarChartCard,
  DurationBarChartCard,
  GroupedBarChartCard,
  MonthlyLineChartCard,
  type ChartDatum,
  type DurationDatum,
  type MonthDatum,
  type StepSummaryDatum,
  type StepPercentileDatum,
} from "@/components/account/overview/ChartPrimitives";

const AdminOverviewCharts = ({
  statusData,
  typeData,
  durationData,
  queueData,
  stepSummaryData,
  stepPercentileData,
  countryData,
  speciesData,
  geneData,
  monthData,
  samplesNetworkData,
  usersNetworkData,
  fmtMin,
  fmtDur,
  fmtStepMin,
  titles,
}: {
  statusData: ChartDatum[];
  typeData: ChartDatum[];
  durationData: DurationDatum[];
  queueData: ChartDatum[];
  stepSummaryData: StepSummaryDatum[];
  stepPercentileData: StepPercentileDatum[];
  countryData: ChartDatum[];
  speciesData: ChartDatum[];
  geneData: ChartDatum[];
  monthData: MonthDatum[];
  samplesNetworkData: ChartDatum[];
  usersNetworkData: ChartDatum[];
  fmtMin: (v: number) => string;
  fmtDur: (v: number) => string;
  fmtStepMin: (v: number) => string;
  titles: {
    analysesByStatus: string;
    count: string;
    analysesByType: string;
    duration: string;
    avgDuration: string;
    p95Duration: string;
    queueWait: string;
    avgWait: string;
    stepDurationSummary: string;
    stepDurationPercentiles: string;
    minDuration: string;
    maxDuration: string;
    topCountries: string;
    speciesBreakdown: string;
    topResistanceGenes: string;
    samplesByMonth: string;
    samplesInNetwork: string;
    usersInNetwork: string;
  };
}) => (
  <div className="grid lg:grid-cols-2 gap-6 mb-6">
    <DonutChartCard title={titles.analysesByStatus} data={statusData} />
    <HorizontalBarChartCard
      title={titles.analysesByType}
      data={typeData}
      yAxisWidth={90}
      countLabel={titles.count}
    />
    <DurationBarChartCard
      title={titles.duration}
      data={durationData}
      avgLabel={titles.avgDuration}
      p95Label={titles.p95Duration}
      fmtMin={fmtMin}
      fmtDur={fmtDur}
    />
    <HorizontalBarChartCard
      title={titles.queueWait}
      data={queueData}
      yAxisWidth={70}
      allowDecimals
      tickFormatter={(v) => fmtMin(v)}
      tooltipFormatter={(val) => [fmtDur(Number(val))]}
    />
    <HorizontalBarChartCard
      title={titles.topCountries}
      data={countryData}
      yAxisWidth={90}
      countLabel={titles.count}
    />
    <HorizontalBarChartCard
      title={titles.speciesBreakdown}
      data={speciesData}
      countLabel={titles.count}
      variant="ranked"
      italicLabels
    />
    <HorizontalBarChartCard
      title={titles.topResistanceGenes}
      data={geneData}
      countLabel={titles.count}
    />
    <MonthlyLineChartCard
      title={titles.samplesByMonth}
      data={monthData}
      countLabel={titles.count}
    />
    <DonutChartCard title={titles.samplesInNetwork} data={samplesNetworkData} />
    <DonutChartCard title={titles.usersInNetwork} data={usersNetworkData} />
    <GroupedBarChartCard
      title={titles.stepDurationSummary}
      data={stepSummaryData}
      series={[
        { key: "min", label: titles.minDuration, color: "#34D399" },
        { key: "avg", label: titles.avgDuration, color: "#FBBF24" },
        { key: "max", label: titles.maxDuration, color: "#F87171" },
      ]}
      valueFormatter={fmtStepMin}
    />
    <GroupedBarChartCard
      title={titles.stepDurationPercentiles}
      data={stepPercentileData}
      series={[
        { key: "p50", label: "P50", color: "#34D399" },
        { key: "p95", label: "P95", color: "#FBBF24" },
        { key: "p99", label: "P99", color: "#F87171" },
      ]}
      valueFormatter={fmtStepMin}
    />
  </div>
);

export default AdminOverviewCharts;
