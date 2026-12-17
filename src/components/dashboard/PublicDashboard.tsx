"use client";

import React, { useMemo } from "react";
import {
  Activity,
  AlertTriangle,
  CircleDot,
  Dna,
  GitBranch,
  Layers,
  MapPin,
  Microscope,
  ShieldAlert,
} from "lucide-react";
import {
  HorizontalBarChartCard,
  MultiLineChartCard,
  StackedAreaChartCard,
} from "@/components/account/overview/ChartPrimitives";
import StatCard from "@/components/account/overview/StatCard";
import EmptyState from "@/components/common/EmptyState";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import {
  buildSpeciesColorMap,
  CLASS_COLORS,
  CO_RESISTANCE_COLORS,
  generateDistinctColor,
  OTHERS_COLOR,
} from "@/lib/dashboard/dashboardColors";
import type { DashboardData, ResistanceClass } from "@/lib/dashboard/types";
import { useLanguage } from "@/providers/LanguageContext";
import BrazilStatesMap from "./BrazilStatesMap";
import DashboardCatalogTable from "./DashboardCatalogTable";
import SpeciesClassHeatmap from "./SpeciesClassHeatmap";

interface PublicDashboardProps {
  data: DashboardData;
}

const PublicDashboard: React.FC<PublicDashboardProps> = ({ data }) => {
  const lang = useLanguage();
  const {
    dictionary: { Dashboard },
  } = getTranslateClient(lang);

  const classLabels = Dashboard.classes as Record<ResistanceClass, string>;

  const speciesColorMap = useMemo(
    () =>
      buildSpeciesColorMap(
        data.species.map((s) => s.name),
        Dashboard.others,
      ),
    [data.species, Dashboard.others],
  );

  const speciesChartData = useMemo(
    () =>
      data.species.map((item) => ({
        name: item.name,
        value: item.count,
        fill: speciesColorMap.get(item.name) ?? OTHERS_COLOR,
      })),
    [data.species, speciesColorMap],
  );

  const yearSeriesColors = useMemo(
    () =>
      data.yearSeries.map(
        (name) => speciesColorMap.get(name) ?? OTHERS_COLOR,
      ),
    [data.yearSeries, speciesColorMap],
  );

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
            ? Dashboard.coResistance.classUnitSg
            : Dashboard.coResistance.classUnitPl
        }`,
        value: item.count,
        fill: CO_RESISTANCE_COLORS[
          Math.min(item.classesCount, CO_RESISTANCE_COLORS.length - 1)
        ],
      })),
    [data.coResistance, Dashboard.coResistance],
  );

  const mlstData = useMemo(
    () =>
      data.topMlst.map((item) => ({
        name: item.label,
        value: item.count,
        fill: speciesColorMap.get(item.species) ?? OTHERS_COLOR,
      })),
    [data.topMlst, speciesColorMap],
  );

  const mlstLegend = useMemo(() => {
    const seen = new Set<string>();
    return data.topMlst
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
  }, [data.topMlst, speciesColorMap]);

  const plasmidsData = useMemo(
    () =>
      data.topPlasmids.map((item, idx) => ({
        name: item.name,
        value: item.count,
        fill: generateDistinctColor(idx, 28),
      })),
    [data.topPlasmids],
  );

  const materialsData = useMemo(
    () =>
      data.materials.map((item, idx) => ({
        name: item.material,
        value: item.count,
        fill: generateDistinctColor(idx, 195),
      })),
    [data.materials],
  );

  const materialPctMap = useMemo(
    () =>
      new Map(
        data.materials.map((item) => [item.material, item.carbapenemasePct]),
      ),
    [data.materials],
  );

  if (data.totals.samples === 0) {
    return (
      <EmptyState
        title={Dashboard.empty.title}
        description={Dashboard.empty.description}
      />
    );
  }

  return (
    <div className="w-full space-y-10">
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard
            icon={<Dna size={24} />}
            value={data.totals.samples}
            label={Dashboard.totals.samples}
          />
          <StatCard
            icon={<Microscope size={24} />}
            value={data.totals.species}
            label={Dashboard.totals.species}
          />
          <StatCard
            icon={<MapPin size={24} />}
            value={data.totals.states}
            label={Dashboard.totals.states}
          />
          <StatCard
            icon={<ShieldAlert size={24} />}
            value={data.totals.genes}
            label={Dashboard.totals.genes}
          />
          <StatCard
            icon={<GitBranch size={24} />}
            value={data.totals.sequenceTypes}
            label={Dashboard.totals.sequenceTypes}
          />
          <StatCard
            icon={<CircleDot size={24} />}
            value={data.totals.plasmids}
            label={Dashboard.totals.plasmids}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-card rounded-lg shadow-md border border-border p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <AlertTriangle size={22} />
            </div>
            <div>
              <p className="text-2xl font-semibold tabular-nums text-foreground">
                {data.totals.carbapenemasePct}%
              </p>
              <p className="text-sm text-muted-foreground">
                {Dashboard.totals.carbapenemaseRate}
              </p>
            </div>
          </div>

          <div className="bg-card rounded-lg shadow-md border border-border p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Layers size={22} />
            </div>
            <div>
              <p className="text-2xl font-semibold tabular-nums text-foreground">
                {data.totals.mdrPct}%
              </p>
              <p className="text-sm text-muted-foreground">
                {Dashboard.totals.mdrRate}
              </p>
            </div>
          </div>

          <div className="bg-card rounded-lg shadow-md border border-border p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-cabgen-400/15 text-cabgen-500 dark:text-cabgen-300 flex items-center justify-center shrink-0">
              <Activity size={22} />
            </div>
            <div>
              <p className="text-2xl font-semibold tabular-nums text-foreground">
                {data.totals.coProducers}
              </p>
              <p className="text-sm text-muted-foreground">
                {Dashboard.totals.coProducers}
              </p>
            </div>
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-foreground">
          {Dashboard.sections.geographic}
        </h2>
        <BrazilStatesMap
          states={data.states}
          outsideBrazil={data.totals.outsideBrazil}
          labels={Dashboard.map}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-foreground">
          {Dashboard.sections.taxonomic}
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <HorizontalBarChartCard
            title={Dashboard.species.title}
            description={Dashboard.species.description}
            data={speciesChartData}
            variant="ranked"
            italicLabels
          />
          <StackedAreaChartCard
            title={Dashboard.year.title}
            description={Dashboard.year.description}
            data={data.samplesByYear}
            series={data.yearSeries}
            xKey="year"
            colors={yearSeriesColors}
            countLabel={Dashboard.count}
          />
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-xl font-semibold text-foreground">
          {Dashboard.sections.resistance}
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <HorizontalBarChartCard
            title={Dashboard.resistanceByClass.title}
            description={Dashboard.resistanceByClass.description}
            data={resistanceByClassData}
            yAxisWidth={140}
            tooltipFormatter={(val, itemName) => {
              const pct = itemName ? classPctMap.get(itemName) : undefined;
              return [
                pct !== undefined ? `${val} (${pct}%)` : val,
                Dashboard.count,
              ];
            }}
          />
          <HorizontalBarChartCard
            title={Dashboard.topGenes.title}
            description={Dashboard.topGenes.description}
            legendItems={topGenesLegend}
            data={topGenesData}
            yAxisWidth={135}
            tooltipFormatter={(val, itemName) => {
              const meta = itemName ? geneMetaMap.get(itemName) : undefined;
              return [
                meta
                  ? `${val} (${meta.percentage}% · ${classLabels[meta.resistanceClass]})`
                  : val,
                Dashboard.count,
              ];
            }}
          />
        </div>

        <SpeciesClassHeatmap
          title={Dashboard.heatmap.title}
          description={Dashboard.heatmap.description}
          speciesHeader={Dashboard.heatmap.speciesHeader}
          samplesShort={Dashboard.heatmap.samplesShort}
          classLabels={classLabels}
          rows={data.speciesClassHeatmap}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {data.carbapenemaseFamilies.length > 0 && (
            <MultiLineChartCard
              title={Dashboard.carbapenemaseTrend.title}
              description={Dashboard.carbapenemaseTrend.description}
              data={data.carbapenemasesByYear}
              series={data.carbapenemaseFamilies}
              xKey="year"
              colors={carbFamilyColors}
              countLabel={Dashboard.count}
            />
          )}
          <HorizontalBarChartCard
            title={Dashboard.coResistance.title}
            description={Dashboard.coResistance.description}
            data={coResistanceData}
            yAxisWidth={110}
            countLabel={Dashboard.count}
          />
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold text-foreground">
            {Dashboard.sections.clonesAndContext}
          </h2>
          {data.totals.newStCount > 0 && (
            <span className="inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-800 dark:text-amber-300">
              {Dashboard.mlst.newStBadge}: {data.totals.newStCount}
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {mlstData.length > 0 && (
            <HorizontalBarChartCard
              title={Dashboard.mlst.title}
              description={Dashboard.mlst.description}
              legendItems={mlstLegend}
              data={mlstData}
              variant="ranked"
              italicLabels
            />
          )}
          {plasmidsData.length > 0 && (
            <HorizontalBarChartCard
              title={Dashboard.plasmids.title}
              description={Dashboard.plasmids.description}
              data={plasmidsData}
              yAxisWidth={145}
              countLabel={Dashboard.count}
            />
          )}
        </div>
        {materialsData.length > 0 && (
          <HorizontalBarChartCard
            title={Dashboard.materials.title}
            description={Dashboard.materials.description}
            data={materialsData}
            yAxisWidth={170}
            countLabel={Dashboard.count}
            tooltipFormatter={(val, itemName) => {
              const pct = itemName ? materialPctMap.get(itemName) : undefined;
              return [
                pct !== undefined
                  ? `${val} (${pct}% ${Dashboard.materials.carbapenemasePct})`
                  : val,
                Dashboard.count,
              ];
            }}
          />
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-foreground">
          {Dashboard.sections.catalog}
        </h2>
        <DashboardCatalogTable
          species={data.species}
          totalSamples={data.totals.samples}
          genes={data.allGenes}
          mlst={data.allMlst}
          plasmids={data.allPlasmids}
          classLabels={classLabels}
          labels={Dashboard.catalog}
        />
      </section>
    </div>
  );
};

export default PublicDashboard;
