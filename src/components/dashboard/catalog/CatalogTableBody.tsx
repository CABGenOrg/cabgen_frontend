"use client";

import React from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { ResistanceClass } from "@/lib/dashboard/types";
import type { SortedCatalogResult } from "./catalogSort";
import CatalogTableRows from "./CatalogTableRows";
import type { DashboardCatalogLabels, SortDir, SortField } from "./catalogTypes";

interface CatalogTableBodyProps {
  slice: SortedCatalogResult;
  totalSamples: number;
  sortField: SortField;
  sortDir: SortDir;
  onSort: (field: SortField) => void;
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

const CatalogTableBody: React.FC<CatalogTableBodyProps> = ({
  slice,
  totalSamples,
  sortField,
  sortDir,
  onSort,
  classLabels,
  outsideBrazilLabel,
  labels,
}) => {
  const renderSortHeader = (label: string, field: SortField, alignRight = false) => (
    <th
      aria-sort={
        sortField === field ? (sortDir === "asc" ? "ascending" : "descending") : "none"
      }
      className={`py-2.5 px-3 font-semibold text-foreground ${
        alignRight ? "text-right" : "text-left"
      }`}
    >
      <button
        type="button"
        onClick={() => onSort(field)}
        className={`inline-flex items-center gap-1.5 hover:text-cabgen-200 dark:hover:text-cabgen-300 transition-colors ${
          alignRight ? "flex-row-reverse" : ""
        }`}
      >
        <span>{label}</span>
        <SortIcon active={sortField === field} dir={sortDir} />
      </button>
    </th>
  );

  const colSpan = slice.tab === "genes" || slice.tab === "speciesByState" ? 4 : 3;

  return (
    <div role="tabpanel" className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b border-border bg-muted/40">
            {slice.tab === "species" && (
              <>
                {renderSortHeader(labels.columns.species, "primary")}
                {renderSortHeader(labels.columns.samples, "count", true)}
                <th className="py-2.5 px-3 text-right font-semibold text-foreground">
                  {labels.columns.percentage}
                </th>
              </>
            )}
            {slice.tab === "genes" && (
              <>
                {renderSortHeader(labels.columns.gene, "primary")}
                {renderSortHeader(labels.columns.resistanceClass, "secondary")}
                {renderSortHeader(labels.columns.samples, "count", true)}
                <th className="py-2.5 px-3 text-right font-semibold text-foreground">
                  {labels.columns.percentage}
                </th>
              </>
            )}
            {slice.tab === "mlst" && (
              <>
                {renderSortHeader(labels.columns.species, "primary")}
                {renderSortHeader(labels.columns.st, "secondary")}
                {renderSortHeader(labels.columns.samples, "count", true)}
              </>
            )}
            {slice.tab === "plasmids" && (
              <>
                {renderSortHeader(labels.columns.replicon, "primary")}
                {renderSortHeader(labels.columns.samples, "count", true)}
                <th className="py-2.5 px-3 text-right font-semibold text-foreground">
                  {labels.columns.percentage}
                </th>
              </>
            )}
            {slice.tab === "speciesByState" && (
              <>
                {renderSortHeader(labels.columns.species, "primary")}
                {renderSortHeader(labels.columns.state, "secondary")}
                {renderSortHeader(labels.columns.samples, "count", true)}
                <th className="py-2.5 px-3 text-right font-semibold text-foreground">
                  {labels.columns.percentage}
                </th>
              </>
            )}
          </tr>
        </thead>
        <tbody>
          {slice.rows.length === 0 ? (
            <tr>
              <td colSpan={colSpan} className="py-8 text-center text-muted-foreground">
                {labels.noResults}
              </td>
            </tr>
          ) : (
            <CatalogTableRows
              slice={slice}
              totalSamples={totalSamples}
              classLabels={classLabels}
              outsideBrazilLabel={outsideBrazilLabel}
            />
          )}
        </tbody>
      </table>
    </div>
  );
};

export default CatalogTableBody;
