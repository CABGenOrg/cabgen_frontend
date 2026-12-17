"use client";

import React, { useState } from "react";
import { Globe, MapPin } from "lucide-react";
import type { StateDatum } from "@/lib/dashboard/types";
import BrazilMapSvg from "./map/BrazilMapSvg";
import StateDetailsPanel from "./map/StateDetailsPanel";

export interface BrazilStatesMapLabels {
  title: string;
  description: string;
  ariaLabel: string;
  rankingTitle: string;
  outsideBrazil: string;
  noStateSamples: string;
  selectedTitle: string;
  selectHint: string;
  samplesLabel: string;
  carbapenemaseRate: string;
  topSpecies: string;
  topCarbapenemase: string;
  none: string;
  legendLow: string;
  legendHigh: string;
}

interface BrazilStatesMapProps {
  states: StateDatum[];
  brazilSamples: number;
  outsideBrazil: number;
  brazilOnlyBadge: string;
  selectedStateCode?: string | null;
  onSelectState?: (code: string | null) => void;
  labels: BrazilStatesMapLabels;
}

const BrazilStatesMap: React.FC<BrazilStatesMapProps> = ({
  states,
  brazilSamples,
  outsideBrazil,
  brazilOnlyBadge,
  selectedStateCode,
  onSelectState,
  labels,
}) => {
  const [internalCode, setInternalCode] = useState<string | null>(
    states[0]?.ibgeCode ?? null,
  );

  const isControlled = onSelectState !== undefined;
  const activeCode = isControlled ? (selectedStateCode ?? null) : internalCode;
  const selectedState =
    states.find((s) => s.ibgeCode === activeCode) ??
    (isControlled ? null : (states[0] ?? null));

  const handleSelect = (code: string) => {
    if (isControlled) {
      onSelectState(activeCode === code ? null : code);
    } else {
      setInternalCode(code);
    }
  };

  return (
    <div className="bg-card rounded-lg shadow-md border border-border p-5 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">{labels.title}</h2>
          <p className="text-sm text-muted-foreground mt-1">{labels.description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-sm font-medium text-emerald-800 dark:text-emerald-300">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>
              {brazilOnlyBadge}:{" "}
              <strong className="tabular-nums">{brazilSamples}</strong>
            </span>
          </div>
          {outsideBrazil > 0 && (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3 py-1.5 text-sm font-medium text-foreground">
              <Globe className="w-3.5 h-3.5 text-cabgen-200 dark:text-cabgen-300 shrink-0" />
              <span>
                {labels.outsideBrazil}:{" "}
                <strong className="tabular-nums">{outsideBrazil}</strong>
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <BrazilMapSvg
          states={states}
          selectedState={selectedState}
          onSelectState={handleSelect}
          ariaLabel={labels.ariaLabel}
          samplesLabel={labels.samplesLabel}
          legendLow={labels.legendLow}
          legendHigh={labels.legendHigh}
        />
        <StateDetailsPanel
          states={states}
          selectedState={selectedState}
          onSelectState={handleSelect}
          labels={labels}
        />
      </div>
    </div>
  );
};

export default BrazilStatesMap;
