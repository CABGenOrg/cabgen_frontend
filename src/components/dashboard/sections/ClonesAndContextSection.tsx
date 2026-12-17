"use client";

import React, { useMemo } from "react";
import { HorizontalBarChartCard } from "@/components/account/overview/ChartPrimitives";
import type { getTranslateClient } from "@/i18n/getTranslateClient";
import {
  generateDistinctColor,
  OTHERS_COLOR,
} from "@/lib/dashboard/dashboardColors";
import type {
  CountDatum,
  MaterialDatum,
  MlstDatum,
} from "@/lib/dashboard/types";

type DashboardDict = ReturnType<typeof getTranslateClient>["dictionary"]["Dashboard"];

interface ClonesAndContextSectionProps {
  topMlst: MlstDatum[];
  topPlasmids: CountDatum[];
  materials: MaterialDatum[];
  newStCount: number;
  speciesColorMap: Map<string, string>;
  dict: DashboardDict;
}

const ClonesAndContextSection: React.FC<ClonesAndContextSectionProps> = ({
  topMlst,
  topPlasmids,
  materials,
  newStCount,
  speciesColorMap,
  dict,
}) => {
  const mlstData = useMemo(
    () =>
      topMlst.map((item) => ({
        name: item.label,
        value: item.count,
        fill: speciesColorMap.get(item.species) ?? OTHERS_COLOR,
      })),
    [topMlst, speciesColorMap],
  );

  const mlstLegend = useMemo(() => {
    const seen = new Set<string>();
    return topMlst
      .filter((item) => {
        if (seen.has(item.species)) return false;
        seen.add(item.species);
        return true;
      })
      .map((item) => ({
        label: item.species,
        color: speciesColorMap.get(item.species) ?? OTHERS_COLOR,
        italic: true,
      }));
  }, [topMlst, speciesColorMap]);

  const plasmidsData = useMemo(
    () =>
      topPlasmids.map((item, idx) => ({
        name: item.name,
        value: item.count,
        fill: generateDistinctColor(idx, 28),
      })),
    [topPlasmids],
  );

  const materialsData = useMemo(
    () =>
      materials.map((item, idx) => ({
        name: item.material,
        value: item.count,
        fill: generateDistinctColor(idx, 195),
      })),
    [materials],
  );

  const materialPctMap = useMemo(
    () => new Map(materials.map((item) => [item.material, item.carbapenemasePct])),
    [materials],
  );

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold text-foreground">
          {dict.sections.clonesAndContext}
        </h2>
        {newStCount > 0 && (
          <span className="inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-1 text-sm font-medium text-amber-800 dark:text-amber-300">
            {dict.mlst.newStBadge}: {newStCount}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-6">
        {mlstData.length > 0 && (
          <HorizontalBarChartCard
            title={dict.mlst.title}
            description={dict.mlst.description}
            legendItems={mlstLegend}
            data={mlstData}
            variant="ranked"
            italicLabels
          />
        )}
        {plasmidsData.length > 0 && (
          <HorizontalBarChartCard
            title={dict.plasmids.title}
            description={dict.plasmids.description}
            data={plasmidsData}
            yAxisWidth={145}
            countLabel={dict.count}
          />
        )}
        {materialsData.length > 0 && (
          <HorizontalBarChartCard
            title={dict.materials.title}
            description={dict.materials.description}
            data={materialsData}
            yAxisWidth={170}
            countLabel={dict.count}
            tooltipFormatter={(val, itemName) => {
              const pct = itemName ? materialPctMap.get(itemName) : undefined;
              return [
                pct !== undefined
                  ? `${val} (${pct}% ${dict.materials.carbapenemasePct})`
                  : val,
                dict.count,
              ];
            }}
          />
        )}
      </div>
    </section>
  );
};

export default ClonesAndContextSection;
