"use client";

import React, { useMemo, useState } from "react";
import EmptyState from "@/components/common/EmptyState";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import { buildSpeciesColorMap } from "@/lib/dashboard/dashboardColors";
import type {
  DashboardScope,
  DashboardScopedData,
  ResistanceClass,
} from "@/lib/dashboard/types";
import { useLanguage } from "@/providers/LanguageContext";
import BrazilStatesMap from "./BrazilStatesMap";
import DashboardCatalogTable from "./DashboardCatalogTable";
import ClonesAndContextSection from "./sections/ClonesAndContextSection";
import DashboardKpiSection from "./sections/DashboardKpiSection";
import ResistanceSection from "./sections/ResistanceSection";
import TaxonomicSection from "./sections/TaxonomicSection";

interface PublicDashboardProps {
  scopedData: DashboardScopedData;
}

const PublicDashboard: React.FC<PublicDashboardProps> = ({ scopedData }) => {
  const [scope, setScope] = useState<DashboardScope>("all");
  const [selectedStateCode, setSelectedStateCode] = useState<string | null>(null);
  const lang = useLanguage();
  const {
    dictionary: { Dashboard },
  } = getTranslateClient(lang);

  const classLabels = Dashboard.classes as Record<ResistanceClass, string>;
  const activeStateData =
    selectedStateCode && scopedData.byState[selectedStateCode]
      ? scopedData.byState[selectedStateCode]
      : null;
  const data = activeStateData ?? scopedData[scope];

  const handleScopeChange = (nextScope: DashboardScope) => {
    setScope(nextScope);
    setSelectedStateCode(null);
  };

  const handleSelectState = (code: string | null) => {
    setSelectedStateCode(code);
    if (code !== null && scope === "outside") {
      setScope("brazil");
    }
  };

  const speciesColorMap = useMemo(
    () =>
      buildSpeciesColorMap(
        data.species.map((s) => s.name),
        Dashboard.others,
      ),
    [data.species, Dashboard.others],
  );

  if (scopedData.all.totals.samples === 0) {
    return (
      <EmptyState
        title={Dashboard.empty.title}
        description={Dashboard.empty.description}
      />
    );
  }

  return (
    <div className="w-full space-y-10">
      <DashboardKpiSection
        totals={data.totals}
        allTotals={scopedData.all.totals}
        states={scopedData.brazil.states}
        scope={scope}
        selectedStateCode={selectedStateCode}
        onScopeChange={handleScopeChange}
        onSelectState={handleSelectState}
        dict={Dashboard}
      />

      {data.totals.samples === 0 ? (
        <EmptyState
          title={Dashboard.empty.title}
          description={Dashboard.empty.description}
        />
      ) : (
        <>
          {scope !== "outside" && (
            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">
                {Dashboard.sections.geographic}
              </h2>
              <BrazilStatesMap
                states={scopedData.brazil.states}
                brazilSamples={scopedData.brazil.totals.brazilSamples}
                outsideBrazil={
                  selectedStateCode || scope === "brazil"
                    ? 0
                    : scopedData.all.totals.outsideBrazil
                }
                brazilOnlyBadge={Dashboard.scope.brazilOnlyBadge}
                selectedStateCode={selectedStateCode}
                onSelectState={handleSelectState}
                labels={Dashboard.map}
              />
            </section>
          )}

          <TaxonomicSection
            species={data.species}
            samplesByYear={data.samplesByYear}
            yearSeries={data.yearSeries}
            speciesColorMap={speciesColorMap}
            dict={Dashboard}
          />

          <ResistanceSection
            data={data}
            classLabels={classLabels}
            dict={Dashboard}
          />

          <ClonesAndContextSection
            topMlst={data.topMlst}
            topPlasmids={data.topPlasmids}
            materials={data.materials}
            newStCount={data.totals.newStCount}
            speciesColorMap={speciesColorMap}
            dict={Dashboard}
          />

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
              speciesByState={data.speciesByState}
              sampleRows={data.sampleRows}
              classLabels={classLabels}
              outsideBrazilLabel={Dashboard.scope.outsideBrazilLabel}
              labels={Dashboard.catalog}
            />
          </section>
        </>
      )}
    </div>
  );
};

export default PublicDashboard;
