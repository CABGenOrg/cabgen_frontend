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
} from "./ChartPrimitives";

const OverviewCharts = ({
  statusData,
  typeData,
  speciesData,
  geneData,
  durationData,
  monthData,
  fmtMin,
  fmtDur,
  titles,
}: {
  statusData: ChartDatum[];
  typeData: ChartDatum[];
  speciesData: ChartDatum[];
  geneData: ChartDatum[];
  durationData: DurationDatum[];
  monthData: MonthDatum[];
  fmtMin: (v: number) => string;
  fmtDur: (v: number) => string;
  titles: {
    byStatus: string;
    byType: string;
    topSpecies: string;
    count: string;
    topResistanceGenes: string;
    duration: string;
    avgDuration: string;
    p95Duration: string;
    samplesByMonth: string;
  };
}) => (
  <div className="grid lg:grid-cols-2 gap-6 mb-6">
    <DonutChartCard title={titles.byStatus} data={statusData} />
    <DonutChartCard title={titles.byType} data={typeData} innerRadius={0} />
    <DurationBarChartCard
      title={titles.duration}
      data={durationData}
      avgLabel={titles.avgDuration}
      p95Label={titles.p95Duration}
      fmtMin={fmtMin}
      fmtDur={fmtDur}
    />
    <MonthlyLineChartCard
      title={titles.samplesByMonth}
      data={monthData}
      countLabel={titles.count}
    />
    <HorizontalBarChartCard
      title={titles.topSpecies}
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
  </div>
);

export default OverviewCharts;
