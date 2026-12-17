"use client";

import React, { useMemo } from "react";
import {
  HorizontalBarChartCard,
  StackedAreaChartCard,
} from "@/components/account/overview/ChartPrimitives";
import type { getTranslateClient } from "@/i18n/getTranslateClient";
import { OTHERS_COLOR } from "@/lib/dashboard/dashboardColors";
import type { CountDatum, YearSpeciesDatum } from "@/lib/dashboard/types";

type DashboardDict = ReturnType<typeof getTranslateClient>["dictionary"]["Dashboard"];

interface TaxonomicSectionProps {
  species: CountDatum[];
  samplesByYear: YearSpeciesDatum[];
  yearSeries: string[];
  speciesColorMap: Map<string, string>;
  dict: DashboardDict;
}

const TaxonomicSection: React.FC<TaxonomicSectionProps> = ({
  species,
  samplesByYear,
  yearSeries,
  speciesColorMap,
  dict,
}) => {
  const speciesChartData = useMemo(
    () =>
      species.map((item) => ({
        name: item.name,
        value: item.count,
        fill: speciesColorMap.get(item.name) ?? OTHERS_COLOR,
      })),
    [species, speciesColorMap],
  );

  const yearSeriesColors = useMemo(
    () => yearSeries.map((name) => speciesColorMap.get(name) ?? OTHERS_COLOR),
    [yearSeries, speciesColorMap],
  );

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold text-foreground">
        {dict.sections.taxonomic}
      </h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HorizontalBarChartCard
          title={dict.species.title}
          description={dict.species.description}
          data={speciesChartData}
          variant="ranked"
          italicLabels
        />
        <StackedAreaChartCard
          title={dict.year.title}
          description={dict.year.description}
          data={samplesByYear}
          series={yearSeries}
          xKey="year"
          colors={yearSeriesColors}
          countLabel={dict.count}
        />
      </div>
    </section>
  );
};

export default TaxonomicSection;
