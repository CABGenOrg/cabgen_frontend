"use client";

import React from "react";
import { Globe, MapPin } from "lucide-react";
import type { getTranslateClient } from "@/i18n/getTranslateClient";
import type { DashboardData, DashboardScope, StateDatum } from "@/lib/dashboard/types";

type DashboardDict = ReturnType<typeof getTranslateClient>["dictionary"]["Dashboard"];

interface ScopeSelectorBarProps {
  allTotals: DashboardData["totals"];
  states: StateDatum[];
  scope: DashboardScope;
  selectedStateCode: string | null;
  onScopeChange: (scope: DashboardScope) => void;
  onSelectState: (code: string | null) => void;
  dict: DashboardDict;
}

const toPercent = (count: number, total: number): number =>
  total > 0 ? Math.round((count / total) * 100) : 0;

const ScopeSelectorBar: React.FC<ScopeSelectorBarProps> = ({
  allTotals,
  states,
  scope,
  selectedStateCode,
  onScopeChange,
  onSelectState,
  dict,
}) => {
  const brazilPct = toPercent(allTotals.brazilSamples, allTotals.samples);
  const outsidePct = toPercent(allTotals.outsideBrazil, allTotals.samples);

  const scopeOptions: {
    key: DashboardScope;
    label: string;
    count: number;
    icon: React.ReactNode;
  }[] = [
    { key: "all", label: dict.scope.allLabel, count: allTotals.samples, icon: null },
    {
      key: "brazil",
      label: dict.scope.brazilLabel,
      count: allTotals.brazilSamples,
      icon: <MapPin className="w-3.5 h-3.5" />,
    },
    {
      key: "outside",
      label: dict.scope.outsideBrazilLabel,
      count: allTotals.outsideBrazil,
      icon: <Globe className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <div className="bg-card rounded-lg shadow-sm border border-border p-4 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <span className="text-sm font-semibold text-foreground">
          {dict.scope.title}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {scopeOptions.map((opt) => {
            const isActive = scope === opt.key && selectedStateCode === null;
            return (
              <button
                key={opt.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => onScopeChange(opt.key)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors border ${
                  isActive
                    ? "bg-cabgen-200 text-white border-cabgen-200"
                    : "bg-muted/50 text-foreground border-border hover:bg-muted"
                }`}
              >
                {opt.icon}
                <span>
                  {opt.label} <span className="tabular-nums opacity-90">({opt.count})</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {scope !== "outside" && states.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-border/60">
          <span className="text-sm font-medium text-muted-foreground mr-1">
            {dict.scope.byStateLabel}:
          </span>
          <button
            type="button"
            aria-pressed={selectedStateCode === null}
            onClick={() => onSelectState(null)}
            className={`rounded-full px-2.5 py-1 text-sm font-medium transition-colors border ${
              selectedStateCode === null
                ? "bg-cabgen-200 text-white border-cabgen-200"
                : "bg-muted/40 text-foreground border-border hover:bg-muted"
            }`}
          >
            {dict.scope.allStatesLabel}
          </button>
          {states.map((s) => {
            const isActive = selectedStateCode === s.ibgeCode;
            return (
              <button
                key={s.ibgeCode}
                type="button"
                title={s.name}
                aria-pressed={isActive}
                onClick={() => onSelectState(isActive ? null : s.ibgeCode)}
                className={`rounded-full px-2.5 py-1 text-sm font-medium transition-colors border ${
                  isActive
                    ? "bg-cabgen-200 text-white border-cabgen-200"
                    : "bg-muted/40 text-foreground border-border hover:bg-muted"
                }`}
              >
                {s.uf} <span className="tabular-nums opacity-90">({s.count})</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden flex">
        <div
          className="h-full bg-cabgen-200 transition-all duration-300"
          style={{ width: `${brazilPct}%` }}
        />
        <div
          className="h-full bg-slate-400 dark:bg-slate-500 transition-all duration-300"
          style={{ width: `${outsidePct}%` }}
        />
      </div>
      <p className="text-sm text-muted-foreground">
        {dict.scope.brazilLabel}: {brazilPct}% · {dict.scope.outsideBrazilLabel}: {outsidePct}%.{" "}
        {dict.scope.allSamplesNote}
      </p>
    </div>
  );
};

export default ScopeSelectorBar;
