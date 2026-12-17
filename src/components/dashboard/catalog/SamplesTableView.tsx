"use client";

import React from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Globe } from "lucide-react";
import { CLASS_COLORS } from "@/lib/dashboard/dashboardColors";
import type { DashboardSampleRow, ResistanceClass } from "@/lib/dashboard/types";
import type {
  DashboardCatalogLabels,
  SampleSortField,
  SortDir,
} from "./catalogTypes";

interface SamplesTableViewProps {
  rows: DashboardSampleRow[];
  sortField: SampleSortField;
  sortDir: SortDir;
  onSort: (field: SampleSortField) => void;
  classLabels: Record<ResistanceClass, string>;
  outsideBrazilLabel: string;
  labels: DashboardCatalogLabels;
}

const SortIcon: React.FC<{ active: boolean; dir: SortDir }> = ({ active, dir }) => {
  if (!active) return <ArrowUpDown className="w-3.5 h-3.5 opacity-50 shrink-0" />;
  return dir === "asc" ? (
    <ArrowUp className="w-3.5 h-3.5 shrink-0" />
  ) : (
    <ArrowDown className="w-3.5 h-3.5 shrink-0" />
  );
};

const SamplesTableView: React.FC<SamplesTableViewProps> = ({
  rows,
  sortField,
  sortDir,
  onSort,
  classLabels,
  outsideBrazilLabel,
  labels,
}) => {
  const renderSortTh = (label: string, field: SampleSortField) => (
    <th
      aria-sort={
        sortField === field ? (sortDir === "asc" ? "ascending" : "descending") : "none"
      }
      className="py-2.5 px-3 text-left font-semibold text-foreground whitespace-nowrap"
    >
      <button
        type="button"
        onClick={() => onSort(field)}
        className="inline-flex items-center gap-1.5 hover:text-cabgen-200 dark:hover:text-cabgen-300 transition-colors"
      >
        <span>{label}</span>
        <SortIcon active={sortField === field} dir={sortDir} />
      </button>
    </th>
  );

  return (
    <div role="tabpanel" className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b border-border bg-muted/40">
            {renderSortTh(labels.columns.species, "species")}
            {renderSortTh(labels.columns.state, "state")}
            {renderSortTh(labels.columns.year, "year")}
            {renderSortTh(labels.columns.material, "material")}
            {renderSortTh(labels.columns.st, "mlst")}
            <th className="py-2.5 px-3 text-left font-semibold text-foreground">
              {labels.columns.carbapenemases}
            </th>
            <th className="py-2.5 px-3 text-left font-semibold text-foreground">
              {labels.columns.otherResistance}
            </th>
            <th className="py-2.5 px-3 text-left font-semibold text-foreground">
              {labels.columns.plasmids}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={8} className="py-8 text-center text-muted-foreground">
                {labels.noResults}
              </td>
            </tr>
          ) : (
            rows.map((row, idx) => (
              <tr
                key={`${row.species}-${row.state}-${row.year}-${row.material}-${idx}`}
                className="border-b border-border/60 hover:bg-muted/30 align-top"
              >
                <td className="py-2.5 px-3 italic font-medium text-foreground min-w-[160px]">
                  {row.species}
                </td>
                <td className="py-2.5 px-3 whitespace-nowrap">
                  {row.isOutsideBrazil ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/60 px-2 py-0.5 text-sm font-medium text-foreground">
                      <Globe className="w-3 h-3 text-cabgen-200 dark:text-cabgen-300" />
                      {outsideBrazilLabel}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-foreground">
                      {row.uf && (
                        <span className="px-1.5 py-0.5 rounded bg-muted text-xs font-bold">
                          {row.uf}
                        </span>
                      )}
                      <span>{row.state}</span>
                    </span>
                  )}
                </td>
                <td className="py-2.5 px-3 tabular-nums text-foreground">{row.year}</td>
                <td className="py-2.5 px-3 text-foreground min-w-[130px]">{row.material}</td>
                <td className="py-2.5 px-3 font-medium text-foreground whitespace-nowrap">
                  {row.mlst ?? <span className="text-muted-foreground">{labels.columns.none}</span>}
                </td>
                <td className="py-2.5 px-3 min-w-[140px]">
                  {row.carbapenemases.length === 0 ? (
                    <span className="text-muted-foreground">{labels.columns.none}</span>
                  ) : (
                    <div className="flex flex-wrap gap-1">
                      {row.carbapenemases.map((gene) => (
                        <span
                          key={gene}
                          className="rounded bg-rose-500/15 text-rose-700 dark:text-rose-300 px-2 py-0.5 text-sm font-medium"
                        >
                          {gene}
                        </span>
                      ))}
                    </div>
                  )}
                </td>
                <td className="py-2.5 px-3 min-w-[200px]">
                  {row.otherResistance.length === 0 ? (
                    <span className="text-muted-foreground">{labels.columns.none}</span>
                  ) : (
                    <div className="flex flex-wrap gap-1">
                      {row.otherResistance.map((r) => (
                        <span
                          key={`${r.resistanceClass}-${r.gene}`}
                          title={classLabels[r.resistanceClass]}
                          className="inline-flex items-center gap-1 rounded border border-border px-1.5 py-0.5 text-sm text-foreground"
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: CLASS_COLORS[r.resistanceClass] }}
                          />
                          {r.gene}
                        </span>
                      ))}
                    </div>
                  )}
                </td>
                <td className="py-2.5 px-3 min-w-[150px]">
                  {row.plasmids.length === 0 ? (
                    <span className="text-muted-foreground">{labels.columns.none}</span>
                  ) : (
                    <div className="flex flex-wrap gap-1">
                      {row.plasmids.map((p) => (
                        <span
                          key={p}
                          className="rounded bg-muted px-1.5 py-0.5 text-sm text-foreground"
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default SamplesTableView;
