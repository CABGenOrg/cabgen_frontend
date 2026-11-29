"use client";

import React from "react";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "@/components/ui/tooltip";
import {
  groupAcquiredResistance,
  parsePlasmids,
  parseVfdb,
  toListEntries,
} from "@/utils/parseVirulenceMetrics";
import type { AnalysisResponse } from "@/redux/services/analyses/analysesService";
import type { MetricsDict } from "./ResistanceBadges";

const formatValue = (value: unknown): string => {
  if (value === undefined || value === null) return "";
  if (Array.isArray(value)) return value.length ? value.join(", ") : "";
  return String(value);
};

export const VirulenceSummary: React.FC<{
  metrics: AnalysisResponse["metrics"];
  dict: MetricsDict;
}> = ({ metrics, dict }) => {
  const resistanceCount = groupAcquiredResistance(
    metrics?.acquired_resistance,
  ).reduce((acc, g) => acc + g.genes.length, 0);
  const plasmidCount = parsePlasmids(metrics?.plasmid).length;
  const vfdbCount = parseVfdb(metrics?.vfdb).length;

  const items = [
    { label: dict.acquiredResistance, count: resistanceCount },
    {
      label: dict.poliMutations,
      count: toListEntries(metrics?.poli_mutations).length,
    },
    {
      label: dict.otherMutations,
      count: toListEntries(metrics?.other_mutations).length,
    },
    { label: dict.plasmid, count: plasmidCount },
    { label: dict.vfdb, count: vfdbCount },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
      {items.map(({ label, count }) => (
        <div
          key={label}
          className="rounded-lg border border-border bg-card p-3 text-center shadow-sm"
        >
          <div className="text-2xl font-semibold text-cabgen-200">{count}</div>
          <div className="text-xs text-muted-foreground leading-tight">
            {label}
          </div>
        </div>
      ))}
    </div>
  );
};

export const VirulenceCard: React.FC<{
  title: string;
  description?: string;
  expanded?: boolean;
  children: React.ReactNode;
}> = ({ title, description, expanded = true, children }) => (
  <div className="bg-card rounded-lg shadow-md border border-border overflow-hidden mb-6">
    <div className="px-4 py-3 border-b border-border bg-muted/50">
      <h2 className="font-semibold text-foreground">
        {description ? (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="cursor-help text-cabgen-200 dark:text-cabgen-300 hover:text-cabgen-300">
                  {title}
                </span>
              </TooltipTrigger>
              <TooltipContent side="right">{description}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          title
        )}
      </h2>
    </div>
    {expanded && <div className="p-4">{children}</div>}
  </div>
);

export const MetricsSection: React.FC<{
  title: string;
  rows: {
    label: string;
    value?: unknown;
    render?: React.ReactNode;
    description?: string;
  }[];
}> = ({ title, rows }) => (
  <div className="bg-card rounded-lg shadow-md border border-border overflow-x-auto mb-6 min-w-0">
    <div className="px-4 py-3 border-b border-border bg-muted/50">
      <h2 className="font-semibold text-foreground">{title}</h2>
    </div>
    <table className="w-full text-sm min-w-full">
      <tbody>
        {rows.map(({ label, value, render, description }) => {
          const formatted = formatValue(value);
          return (
            <tr key={label} className="border-b border-border last:border-0">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground sm:whitespace-nowrap bg-muted/50 w-1/3 align-top">
                {description ? (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="cursor-help text-cabgen-200 dark:text-cabgen-300 hover:text-cabgen-300">
                          {label}
                        </span>
                      </TooltipTrigger>
                      <TooltipContent side="right">
                        {description}
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                ) : (
                  label
                )}
              </th>
              <td className="px-4 py-3 text-foreground break-words min-w-0 align-top">
                {render ?? (formatted || "—")}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);
