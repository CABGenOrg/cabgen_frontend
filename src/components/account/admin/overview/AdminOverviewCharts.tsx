"use client";

import React from "react";
import {
  DonutChartCard,
  HorizontalBarChartCard,
  DurationBarChartCard,
  MonthlyLineChartCard,
  type ChartDatum,
  type DurationDatum,
  type MonthDatum,
} from "@/components/account/overview/ChartPrimitives";

const AdminOverviewCharts = ({
  statusData,
  typeData,
  durationData,
  queueData,
  countryData,
  speciesData,
  geneData,
  monthData,
  samplesNetworkData,
  usersNetworkData,
  fmtMin,
  fmtDur,
  titles,
}: {
  statusData: ChartDatum[];
  typeData: ChartDatum[];
  durationData: DurationDatum[];
  queueData: ChartDatum[];
  countryData: ChartDatum[];
  speciesData: ChartDatum[];
  geneData: ChartDatum[];
  monthData: MonthDatum[];
  samplesNetworkData: ChartDatum[];
  usersNetworkData: ChartDatum[];
  fmtMin: (v: number) => string;
  fmtDur: (v: number) => string;
  titles: {
    analysesByStatus: string;
    count: string;
    analysesByType: string;
    duration: string;
    avgDuration: string;
    p95Duration: string;
    queueWait: string;
    avgWait: string;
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
  </div>
);

export default AdminOverviewCharts;
