"use client";

import React, { useMemo } from "react";
import {
  HorizontalBarChartCard,
  MultiLineChartCard,
} from "@/components/account/overview/ChartPrimitives";
import type { getTranslateClient } from "@/i18n/getTranslateClient";
import {
  CLASS_COLORS,
  CO_RESISTANCE_COLORS,
  generateDistinctColor,
} from "@/lib/dashboard/dashboardColors";
import type { DashboardData, ResistanceClass } from "@/lib/dashboard/types";
import SpeciesClassHeatmap from "../SpeciesClassHeatmap";

type DashboardDict = ReturnType<typeof getTranslateClient>["dictionary"]["Dashboard"];

interface ResistanceSectionProps {
  data: DashboardData;
  classLabels: Record<ResistanceClass, string>;
  dict: DashboardDict;
}

const ResistanceSection: React.FC<ResistanceSectionProps> = ({
  data,
  classLabels,
  dict,
}) => {
  const resistanceByClassData = useMemo(
    () =>
      data.resistanceByClass.map((item) => ({
        name: classLabels[item.className],
        value: item.count,
        fill: CLASS_COLORS[item.className],
      })),
    [data.resistanceByClass, classLabels],
  );

  const classPctMap = useMemo(
    () =>
      new Map(
        data.resistanceByClass.map((item) => [
          classLabels[item.className],
          item.percentage,
        ]),
      ),
    [data.resistanceByClass, classLabels],
  );

  const topGenesData = useMemo(
    () =>
      data.topGenes.map((item) => ({
        name: item.gene,
        value: item.count,
        fill: CLASS_COLORS[item.resistanceClass],
      })),
    [data.topGenes],
  );

  const topGenesLegend = useMemo(() => {
    const seen = new Set<ResistanceClass>();
    return data.topGenes
      .filter((item) => {
        if (seen.has(item.resistanceClass)) return false;
        seen.add(item.resistanceClass);
        return true;
      })
      .map((item) => ({
        label: classLabels[item.resistanceClass],
        color: CLASS_COLORS[item.resistanceClass],
      }));
  }, [data.topGenes, classLabels]);

  const geneMetaMap = useMemo(
    () => new Map(data.topGenes.map((item) => [item.gene, item])),
    [data.topGenes],
  );

  const carbFamilyColors = useMemo(
    () =>
      data.carbapenemaseFamilies.map((_, idx) =>
        generateDistinctColor(idx, 350),
      ),
    [data.carbapenemaseFamilies],
  );

  const coResistanceData = useMemo(
    () =>
      data.coResistance.map((item) => ({
        name: `${item.classesCount} ${
          item.classesCount === 1
            ? dict.coResistance.classUnitSg
            : dict.coResistance.classUnitPl
        }`,
        value: item.count,
        fill: CO_RESISTANCE_COLORS[
          Math.min(item.classesCount, CO_RESISTANCE_COLORS.length - 1)
        ],
      })),
    [data.coResistance, dict.coResistance],
  );

  return (
    <section className="space-y-6">
      <h2 className="text-xl font-semibold text-foreground">
        {dict.sections.resistance}
      </h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HorizontalBarChartCard
          title={dict.resistanceByClass.title}
          description={dict.resistanceByClass.description}
          data={resistanceByClassData}
          yAxisWidth={140}
          tooltipFormatter={(val, itemName) => {
            const pct = itemName ? classPctMap.get(itemName) : undefined;
            return [pct !== undefined ? `${val} (${pct}%)` : val, dict.count];
          }}
        />
        <HorizontalBarChartCard
          title={dict.topGenes.title}
          description={dict.topGenes.description}
          legendItems={topGenesLegend}
          data={topGenesData}
          yAxisWidth={135}
          tooltipFormatter={(val, itemName) => {
            const meta = itemName ? geneMetaMap.get(itemName) : undefined;
            return [
              meta
                ? `${val} (${meta.percentage}% · ${classLabels[meta.resistanceClass]})`
                : val,
              dict.count,
            ];
          }}
        />
      </div>

      <SpeciesClassHeatmap
        title={dict.heatmap.title}
        description={dict.heatmap.description}
        speciesHeader={dict.heatmap.speciesHeader}
        samplesShort={dict.heatmap.samplesShort}
        classLabels={classLabels}
        rows={data.speciesClassHeatmap}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {data.carbapenemaseFamilies.length > 0 && (
          <MultiLineChartCard
            title={dict.carbapenemaseTrend.title}
            description={dict.carbapenemaseTrend.description}
            data={data.carbapenemasesByYear}
            series={data.carbapenemaseFamilies}
            xKey="year"
            colors={carbFamilyColors}
            countLabel={dict.count}
          />
        )}
        <HorizontalBarChartCard
          title={dict.coResistance.title}
          description={dict.coResistance.description}
          data={coResistanceData}
          yAxisWidth={110}
          countLabel={dict.count}
        />
      </div>
    </section>
  );
};

export default ResistanceSection;
