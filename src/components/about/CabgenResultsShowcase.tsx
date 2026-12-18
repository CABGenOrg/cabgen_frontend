"use client";

import React, { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Dna,
  ExternalLink,
  Microscope,
  ShieldAlert,
} from "lucide-react";
import type { Locale } from "@/i18n/i18n.config";
import type { getTranslateServer } from "@/i18n/getTranslateServer";
import {
  MetricsSection,
  VirulenceCard,
  VirulenceSummary,
} from "@/components/account/analyses/detail/MetricsSection";
import { AcquiredResistanceCell } from "@/components/account/analyses/detail/AcquiredResistanceCell";
import { MutationsCell } from "@/components/account/analyses/detail/MutationsCell";
import { PlasmidCell } from "@/components/account/analyses/detail/PlasmidCell";
import { VfdbCell } from "@/components/account/analyses/detail/VfdbCell";
import { DEMO_ANALYSIS_METRICS } from "./cabgenResultsDemoData";

export type AnalysisDetailDict = ReturnType<
  typeof getTranslateServer
>["dictionary"]["Account"]["analyses"]["detail"];

export interface ResultShowcaseTab {
  id: "genomics" | "resistance" | "virulence";
  title: string;
  description: string;
}

export interface CabgenResultsShowcaseProps {
  tabs: ResultShowcaseTab[];
  prevLabel: string;
  nextLabel: string;
  lang: Locale;
  detailDict: AnalysisDetailDict;
}

const ICONS: Record<ResultShowcaseTab["id"], React.ReactNode> = {
  genomics: <Dna size={18} aria-hidden="true" />,
  resistance: <ShieldAlert size={18} aria-hidden="true" />,
  virulence: <Microscope size={18} aria-hidden="true" />,
};

const CabgenResultsShowcase: React.FC<CabgenResultsShowcaseProps> = ({
  tabs,
  prevLabel,
  nextLabel,
  lang,
  detailDict,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [virulenceExpanded, setVirulenceExpanded] = useState(true);

  const metricsDict = detailDict.metrics;
  const desc = metricsDict.desc;

  const { genomicRows, speciesRows } = useMemo(() => {
    const m = DEMO_ANALYSIS_METRICS;
    return {
      genomicRows: [
        {
          label: metricsDict.completeness,
          value: `${Number(m.completeness).toFixed(2)}%`,
          description: desc.completeness,
        },
        {
          label: metricsDict.n50,
          value: `${Number(m.n50).toLocaleString(lang)} bp`,
          description: desc.n50,
        },
        {
          label: metricsDict.genomeSize,
          value: `${Number(m.genome_size).toLocaleString(lang)} bp`,
          description: desc.genomeSize,
        },
        {
          label: metricsDict.contigs,
          value: Number(m.contigs).toLocaleString(lang),
          description: desc.contigs,
        },
        {
          label: metricsDict.coverage,
          value: `${Number(m.coverage).toFixed(2)}x`,
          description: desc.coverage,
        },
        {
          label: metricsDict.contamination,
          value: `${Number(m.contamination).toFixed(2)}%`,
          description: desc.contamination,
        },
      ],
      speciesRows: [
        {
          label: metricsDict.identifiedSpecies,
          value: m.primary_species,
          description: desc.identifiedSpecies,
        },
        {
          label: metricsDict.secondarySpecies,
          value: m.secondary_species || "—",
          description: desc.secondarySpecies,
        },
        {
          label: metricsDict.mlst,
          value: m.mlst,
          description: desc.mlst,
        },
      ],
    };
  }, [metricsDict, desc, lang]);

  if (tabs.length === 0) return null;

  const safeIndex = activeIndex % tabs.length;
  const active = tabs[safeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + tabs.length) % tabs.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % tabs.length);
  };

  const renderSlideContent = (id: ResultShowcaseTab["id"]) => {
    if (id === "genomics") {
      return (
        <div>
          <div className="bg-card rounded-lg shadow-md border border-border overflow-x-auto mb-6">
            <div className="px-4 py-3 border-b border-border bg-muted/50">
              <h2 className="font-semibold text-foreground">
                {detailDict.fastqc}
              </h2>
            </div>
            <div className="p-4 flex flex-col sm:flex-row gap-3">
              <span className="inline-flex items-center gap-1.5 text-cabgen-200 dark:text-cabgen-300">
                <ExternalLink size={16} aria-hidden="true" />
                {detailDict.fastqc1}
              </span>
              <span className="inline-flex items-center gap-1.5 text-cabgen-200 dark:text-cabgen-300">
                <ExternalLink size={16} aria-hidden="true" />
                {detailDict.fastqc2}
              </span>
            </div>
          </div>
          <MetricsSection title={detailDict.genomic} rows={genomicRows} />
          <MetricsSection title={detailDict.species} rows={speciesRows} />
        </div>
      );
    }

    if (id === "resistance") {
      return (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">
              {detailDict.virulence}
            </h2>
            <button
              type="button"
              onClick={() => setVirulenceExpanded((v) => !v)}
              className="rounded-md border border-border bg-card px-3 py-1.5 text-sm text-foreground hover:bg-muted transition-colors"
            >
              {virulenceExpanded
                ? metricsDict.virulenceUi.collapseAll
                : metricsDict.virulenceUi.expandAll}
            </button>
          </div>

          <VirulenceSummary metrics={DEMO_ANALYSIS_METRICS} dict={metricsDict} />

          <VirulenceCard
            title={metricsDict.acquiredResistance}
            description={desc.acquiredResistance}
            expanded={virulenceExpanded}
          >
            <AcquiredResistanceCell
              value={DEMO_ANALYSIS_METRICS.acquired_resistance}
              dict={metricsDict}
            />
          </VirulenceCard>
          <VirulenceCard
            title={metricsDict.poliMutations}
            description={desc.poliMutations}
            expanded={virulenceExpanded}
          >
            <MutationsCell
              value={DEMO_ANALYSIS_METRICS.poli_mutations}
              dict={metricsDict}
              highlight
            />
          </VirulenceCard>
          <VirulenceCard
            title={metricsDict.otherMutations}
            description={desc.otherMutations}
            expanded={virulenceExpanded}
          >
            <MutationsCell
              value={DEMO_ANALYSIS_METRICS.other_mutations}
              dict={metricsDict}
            />
          </VirulenceCard>
        </div>
      );
    }

    return (
      <div>
        <VirulenceCard
          title={metricsDict.plasmid}
          description={desc.plasmid}
          expanded
        >
          <PlasmidCell
            value={DEMO_ANALYSIS_METRICS.plasmid}
            dict={metricsDict}
          />
        </VirulenceCard>
        <VirulenceCard title={metricsDict.vfdb} description={desc.vfdb} expanded>
          <VfdbCell value={DEMO_ANALYSIS_METRICS.vfdb} dict={metricsDict} />
        </VirulenceCard>
      </div>
    );
  };

  return (
    <div className="w-full max-w-6xl mx-auto">
      <div
        role="tablist"
        className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6"
      >
        {tabs.map((tab, idx) => {
          const isActive = idx === safeIndex;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveIndex(idx)}
              className={`text-left rounded-xl border p-4 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cabgen-200 ${
                isActive
                  ? "border-cabgen-200 bg-card shadow-md ring-1 ring-cabgen-200/40"
                  : "border-border bg-card/60 hover:bg-card hover:border-cabgen-200/50"
              }`}
            >
              <div className="flex items-center gap-2.5 mb-1.5">
                <span
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    isActive
                      ? "bg-cabgen-200 text-white"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {ICONS[tab.id]}
                </span>
                <span className="font-semibold text-base text-foreground">
                  {tab.title}
                </span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {tab.description}
              </p>
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        className="w-full mx-auto rounded-xl border border-border bg-background shadow-xl overflow-hidden"
      >
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-muted/70 border-b border-border text-foreground">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-sm font-medium truncate">{active.title}</span>
            <span className="text-xs text-muted-foreground shrink-0">
              {safeIndex + 1} / {tabs.length}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handlePrev}
              aria-label={prevLabel}
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-border bg-card text-foreground hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cabgen-200"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label={nextLabel}
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-border bg-card text-foreground hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cabgen-200"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="relative h-[520px] sm:h-[640px] lg:h-[720px] bg-background overflow-hidden">
          {tabs.map((tab, idx) => {
            const isActive = idx === safeIndex;
            return (
              <div
                key={tab.id}
                data-testid={`showcase-slide-${tab.id}`}
                data-active={isActive}
                aria-hidden={!isActive}
                className={`absolute inset-0 overflow-y-auto p-4 sm:p-6 transition-opacity duration-300 ease-in-out motion-reduce:transition-none ${
                  isActive
                    ? "opacity-100 z-10"
                    : "opacity-0 pointer-events-none z-0"
                }`}
              >
                {renderSlideContent(tab.id)}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CabgenResultsShowcase;
