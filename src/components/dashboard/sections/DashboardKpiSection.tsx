"use client";

import React from "react";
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
import StatCard from "@/components/account/overview/StatCard";
import type { getTranslateClient } from "@/i18n/getTranslateClient";
import type { DashboardData, DashboardScope, StateDatum } from "@/lib/dashboard/types";
import ScopeSelectorBar from "./ScopeSelectorBar";

type DashboardDict = ReturnType<typeof getTranslateClient>["dictionary"]["Dashboard"];

interface DashboardKpiSectionProps {
  totals: DashboardData["totals"];
  allTotals: DashboardData["totals"];
  states: StateDatum[];
  scope: DashboardScope;
  selectedStateCode: string | null;
  onScopeChange: (scope: DashboardScope) => void;
  onSelectState: (code: string | null) => void;
  dict: DashboardDict;
}

const DashboardKpiSection: React.FC<DashboardKpiSectionProps> = ({
  totals,
  allTotals,
  states,
  scope,
  selectedStateCode,
  onScopeChange,
  onSelectState,
  dict,
}) => (
  <div className="space-y-4">
    <ScopeSelectorBar
      allTotals={allTotals}
      states={states}
      scope={scope}
      selectedStateCode={selectedStateCode}
      onScopeChange={onScopeChange}
      onSelectState={onSelectState}
      dict={dict}
    />

    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
      <StatCard icon={<Dna size={24} />} value={totals.samples} label={dict.totals.samples} />
      <StatCard icon={<Microscope size={24} />} value={totals.species} label={dict.totals.species} />
      <StatCard icon={<MapPin size={24} />} value={totals.states} label={dict.totals.states} />
      <StatCard icon={<ShieldAlert size={24} />} value={totals.genes} label={dict.totals.genes} />
      <StatCard icon={<GitBranch size={24} />} value={totals.sequenceTypes} label={dict.totals.sequenceTypes} />
      <StatCard icon={<CircleDot size={24} />} value={totals.plasmids} label={dict.totals.plasmids} />
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-card rounded-lg shadow-md border border-border p-5 flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
          <AlertTriangle size={22} />
        </div>
        <div>
          <p className="text-2xl font-semibold tabular-nums text-foreground">
            {totals.carbapenemasePct}%
          </p>
          <p className="text-sm text-muted-foreground">{dict.totals.carbapenemaseRate}</p>
        </div>
      </div>
      <div className="bg-card rounded-lg shadow-md border border-border p-5 flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
          <Layers size={22} />
        </div>
        <div>
          <p className="text-2xl font-semibold tabular-nums text-foreground">
            {totals.mdrPct}%
          </p>
          <p className="text-sm text-muted-foreground">{dict.totals.mdrRate}</p>
        </div>
      </div>
      <div className="bg-card rounded-lg shadow-md border border-border p-5 flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-cabgen-400/15 text-cabgen-500 dark:text-cabgen-300 flex items-center justify-center shrink-0">
          <Activity size={22} />
        </div>
        <div>
          <p className="text-2xl font-semibold tabular-nums text-foreground">
            {totals.coProducers}
          </p>
          <p className="text-sm text-muted-foreground">{dict.totals.coProducers}</p>
        </div>
      </div>
    </div>
  </div>
);

export default DashboardKpiSection;
