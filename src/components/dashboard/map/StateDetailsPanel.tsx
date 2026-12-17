"use client";

import React from "react";
import { MapPin } from "lucide-react";
import type { StateDatum } from "@/lib/dashboard/types";

interface StateDetailsPanelProps {
  states: StateDatum[];
  selectedState: StateDatum | null;
  onSelectState: (ibgeCode: string) => void;
  labels: {
    rankingTitle: string;
    noStateSamples: string;
    selectedTitle: string;
    selectHint: string;
    carbapenemaseRate: string;
    topSpecies: string;
    topCarbapenemase: string;
    none: string;
  };
}

const StateDetailsPanel: React.FC<StateDetailsPanelProps> = ({
  states,
  selectedState,
  onSelectState,
  labels,
}) => (
  <div className="lg:col-span-5 space-y-4">
    <div className="rounded-lg border border-border bg-muted/30 p-4">
      <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-2">
        <MapPin className="w-3.5 h-3.5 text-cabgen-200 dark:text-cabgen-300" />
        <span>{labels.selectedTitle}</span>
      </div>
      {selectedState ? (
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold text-foreground">
              {selectedState.name} ({selectedState.uf})
            </h3>
            <span className="text-lg font-bold tabular-nums text-cabgen-200 dark:text-cabgen-300">
              {selectedState.count}
            </span>
          </div>
          <dl className="grid grid-cols-1 gap-1.5 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">
                {labels.carbapenemaseRate}
              </dt>
              <dd className="font-semibold tabular-nums text-foreground">
                {selectedState.carbapenemasePct}%
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">{labels.topSpecies}</dt>
              <dd className="font-medium italic text-foreground text-right truncate">
                {selectedState.topSpecies ?? labels.none}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">
                {labels.topCarbapenemase}
              </dt>
              <dd className="font-medium text-foreground text-right">
                {selectedState.topCarbapenemase ?? labels.none}
              </dd>
            </div>
          </dl>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{labels.selectHint}</p>
      )}
    </div>

    <div>
      <h3 className="text-sm font-semibold text-foreground mb-2">
        {labels.rankingTitle}
      </h3>
      {states.length === 0 ? (
        <p className="text-sm text-muted-foreground">{labels.noStateSamples}</p>
      ) : (
        <ul className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
          {states.map((s) => {
            const isSelected = selectedState?.ibgeCode === s.ibgeCode;
            return (
              <li key={s.ibgeCode}>
                <button
                  type="button"
                  onClick={() => onSelectState(s.ibgeCode)}
                  className={`w-full flex items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors border ${
                    isSelected
                      ? "border-cabgen-200 bg-cabgen-100/15 font-medium"
                      : "border-transparent hover:bg-muted/60"
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="inline-flex items-center justify-center w-7 h-6 rounded bg-muted text-xs font-bold text-foreground shrink-0">
                      {s.uf}
                    </span>
                    <span className="truncate text-foreground">{s.name}</span>
                  </span>
                  <span className="flex items-center gap-2 shrink-0 text-sm tabular-nums">
                    <span className="text-muted-foreground">
                      {s.carbapenemasePct}%
                    </span>
                    <span className="font-semibold text-foreground">
                      {s.count}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  </div>
);

export default StateDetailsPanel;
