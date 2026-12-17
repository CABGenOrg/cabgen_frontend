"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
} from "lucide-react";
import { CLASS_COLORS } from "@/lib/dashboard/dashboardColors";
import type {
  CountDatum,
  GeneDatum,
  MlstDatum,
  PlasmidDatum,
  ResistanceClass,
} from "@/lib/dashboard/types";

export type CatalogTab = "species" | "genes" | "mlst" | "plasmids";

export interface DashboardCatalogLabels {
  title: string;
  description: string;
  searchPlaceholder: string;
  clearSearch: string;
  noResults: string;
  tabs: Record<CatalogTab, string>;
  columns: {
    species: string;
    gene: string;
    resistanceClass: string;
    st: string;
    replicon: string;
    samples: string;
    percentage: string;
  };
  pagination: {
    showing: string;
    of: string;
    previous: string;
    next: string;
    page: string;
  };
}

interface DashboardCatalogTableProps {
  species: CountDatum[];
  totalSamples: number;
  genes: GeneDatum[];
  mlst: MlstDatum[];
  plasmids: PlasmidDatum[];
  classLabels: Record<ResistanceClass, string>;
  labels: DashboardCatalogLabels;
}

type SortField = "primary" | "secondary" | "count";
type SortDir = "asc" | "desc";

const PAGE_SIZE = 50;

const normalizeText = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const toPercent = (count: number, total: number): number =>
  total > 0 ? Math.round((count / total) * 100) : 0;

const SortIcon: React.FC<{
  active: boolean;
  dir: SortDir;
}> = ({ active, dir }) => {
  if (!active) {
    return <ArrowUpDown className="w-3.5 h-3.5 opacity-50 shrink-0" />;
  }
  return dir === "asc" ? (
    <ArrowUp className="w-3.5 h-3.5 shrink-0" />
  ) : (
    <ArrowDown className="w-3.5 h-3.5 shrink-0" />
  );
};

const DashboardCatalogTable: React.FC<DashboardCatalogTableProps> = ({
  species,
  totalSamples,
  genes,
  mlst,
  plasmids,
  classLabels,
  labels,
}) => {
  const [activeTab, setActiveTab] = useState<CatalogTab>("species");
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<SortField>("count");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(1);

  const tabCounts: Record<CatalogTab, number> = {
    species: species.length,
    genes: genes.length,
    mlst: mlst.length,
    plasmids: plasmids.length,
  };

  const handleTabChange = (tab: CatalogTab) => {
    setActiveTab(tab);
    setPage(1);
    setSortField("count");
    setSortDir("desc");
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir(field === "count" ? "desc" : "asc");
    }
    setPage(1);
  };

  const normalizedQuery = normalizeText(search);

  const sortedRows = useMemo(() => {
    const compareStrings = (a: string, b: string) =>
      sortDir === "asc" ? a.localeCompare(b) : b.localeCompare(a);
    const compareNumbers = (a: number, b: number) =>
      sortDir === "asc" ? a - b : b - a;

    if (activeTab === "species") {
      const filtered = normalizedQuery
        ? species.filter((item) =>
            normalizeText(item.name).includes(normalizedQuery),
          )
        : species;
      return [...filtered].sort((a, b) => {
        if (sortField === "primary") return compareStrings(a.name, b.name);
        return compareNumbers(a.count, b.count) || a.name.localeCompare(b.name);
      });
    }

    if (activeTab === "genes") {
      const filtered = normalizedQuery
        ? genes.filter((item) => {
            const clsLabel = classLabels[item.resistanceClass];
            return (
              normalizeText(item.gene).includes(normalizedQuery) ||
              normalizeText(clsLabel).includes(normalizedQuery)
            );
          })
        : genes;
      return [...filtered].sort((a, b) => {
        if (sortField === "primary") return compareStrings(a.gene, b.gene);
        if (sortField === "secondary") {
          return (
            compareStrings(
              classLabels[a.resistanceClass],
              classLabels[b.resistanceClass],
            ) || a.gene.localeCompare(b.gene)
          );
        }
        return compareNumbers(a.count, b.count) || a.gene.localeCompare(b.gene);
      });
    }

    if (activeTab === "mlst") {
      const filtered = normalizedQuery
        ? mlst.filter(
            (item) =>
              normalizeText(item.species).includes(normalizedQuery) ||
              normalizeText(item.st).includes(normalizedQuery),
          )
        : mlst;
      return [...filtered].sort((a, b) => {
        if (sortField === "primary") {
          return (
            compareStrings(a.species, b.species) || a.st.localeCompare(b.st)
          );
        }
        if (sortField === "secondary") {
          return (
            compareStrings(a.st, b.st) || a.species.localeCompare(b.species)
          );
        }
        return (
          compareNumbers(a.count, b.count) ||
          a.species.localeCompare(b.species) ||
          a.st.localeCompare(b.st)
        );
      });
    }

    const filtered = normalizedQuery
      ? plasmids.filter((item) =>
          normalizeText(item.name).includes(normalizedQuery),
        )
      : plasmids;
    return [...filtered].sort((a, b) => {
      if (sortField === "primary") return compareStrings(a.name, b.name);
      return compareNumbers(a.count, b.count) || a.name.localeCompare(b.name);
    });
  }, [
    activeTab,
    normalizedQuery,
    species,
    genes,
    mlst,
    plasmids,
    classLabels,
    sortField,
    sortDir,
  ]);

  const totalItems = sortedRows.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const pageRows = sortedRows.slice(startIdx, startIdx + PAGE_SIZE);
  const rangeStart = totalItems === 0 ? 0 : startIdx + 1;
  const rangeEnd = Math.min(startIdx + PAGE_SIZE, totalItems);

  const renderSortHeader = (label: string, field: SortField, alignRight = false) => (
    <th
      aria-sort={
        sortField === field
          ? sortDir === "asc"
            ? "ascending"
            : "descending"
          : "none"
      }
      className={`py-2.5 px-3 font-semibold text-foreground ${
        alignRight ? "text-right" : "text-left"
      }`}
    >
      <button
        type="button"
        onClick={() => handleSort(field)}
        className={`inline-flex items-center gap-1.5 hover:text-cabgen-200 dark:hover:text-cabgen-300 transition-colors ${
          alignRight ? "flex-row-reverse" : ""
        }`}
      >
        <span>{label}</span>
        <SortIcon active={sortField === field} dir={sortDir} />
      </button>
    </th>
  );

  const tabs: CatalogTab[] = ["species", "genes", "mlst", "plasmids"];

  return (
    <div className="bg-card rounded-lg shadow-md border border-border p-5 animate-fade-in-up">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
        <div>
          <h3 className="text-lg font-semibold text-foreground">
            {labels.title}
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            {labels.description}
          </p>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder={labels.searchPlaceholder}
            aria-label={labels.searchPlaceholder}
            className="w-full rounded-md border border-border bg-background text-foreground pl-9 pr-9 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cabgen-200"
          />
          {search && (
            <button
              type="button"
              onClick={() => handleSearchChange("")}
              aria-label={labels.clearSearch}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div
        role="tablist"
        aria-label={labels.title}
        className="flex flex-wrap gap-2 border-b border-border pb-3 mb-4"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleTabChange(tab)}
              className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-cabgen-200 text-white"
                  : "bg-muted/60 text-foreground hover:bg-muted"
              }`}
            >
              <span>{labels.tabs[tab]}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-xs tabular-nums ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-background text-muted-foreground"
                }`}
              >
                {tabCounts[tab]}
              </span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel" className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              {activeTab === "species" && (
                <>
                  {renderSortHeader(labels.columns.species, "primary")}
                  {renderSortHeader(labels.columns.samples, "count", true)}
                  <th className="py-2.5 px-3 text-right font-semibold text-foreground">
                    {labels.columns.percentage}
                  </th>
                </>
              )}
              {activeTab === "genes" && (
                <>
                  {renderSortHeader(labels.columns.gene, "primary")}
                  {renderSortHeader(
                    labels.columns.resistanceClass,
                    "secondary",
                  )}
                  {renderSortHeader(labels.columns.samples, "count", true)}
                  <th className="py-2.5 px-3 text-right font-semibold text-foreground">
                    {labels.columns.percentage}
                  </th>
                </>
              )}
              {activeTab === "mlst" && (
                <>
                  {renderSortHeader(labels.columns.species, "primary")}
                  {renderSortHeader(labels.columns.st, "secondary")}
                  {renderSortHeader(labels.columns.samples, "count", true)}
                </>
              )}
              {activeTab === "plasmids" && (
                <>
                  {renderSortHeader(labels.columns.replicon, "primary")}
                  {renderSortHeader(labels.columns.samples, "count", true)}
                  <th className="py-2.5 px-3 text-right font-semibold text-foreground">
                    {labels.columns.percentage}
                  </th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {pageRows.length === 0 ? (
              <tr>
                <td
                  colSpan={activeTab === "genes" ? 4 : 3}
                  className="py-8 text-center text-muted-foreground"
                >
                  {labels.noResults}
                </td>
              </tr>
            ) : (
              pageRows.map((row) => {
                if (activeTab === "species") {
                  const item = row as CountDatum;
                  return (
                    <tr
                      key={item.name}
                      className="border-b border-border/60 hover:bg-muted/30"
                    >
                      <td className="py-2.5 px-3 italic font-medium text-foreground">
                        {item.name}
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums text-foreground">
                        {item.count}
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums text-muted-foreground">
                        {toPercent(item.count, totalSamples)}%
                      </td>
                    </tr>
                  );
                }

                if (activeTab === "genes") {
                  const item = row as GeneDatum;
                  return (
                    <tr
                      key={`${item.resistanceClass}-${item.gene}`}
                      className="border-b border-border/60 hover:bg-muted/30"
                    >
                      <td className="py-2.5 px-3 font-medium text-foreground">
                        {item.gene}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-0.5 text-xs font-medium text-foreground">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{
                              backgroundColor:
                                CLASS_COLORS[item.resistanceClass],
                            }}
                          />
                          {classLabels[item.resistanceClass]}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums text-foreground">
                        {item.count}
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums text-muted-foreground">
                        {item.percentage}%
                      </td>
                    </tr>
                  );
                }

                if (activeTab === "mlst") {
                  const item = row as MlstDatum;
                  return (
                    <tr
                      key={item.label}
                      className="border-b border-border/60 hover:bg-muted/30"
                    >
                      <td className="py-2.5 px-3 italic font-medium text-foreground">
                        {item.species}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-foreground">
                        {item.st}
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums text-foreground">
                        {item.count}
                      </td>
                    </tr>
                  );
                }

                const item = row as PlasmidDatum;
                return (
                  <tr
                    key={item.name}
                    className="border-b border-border/60 hover:bg-muted/30"
                  >
                    <td className="py-2.5 px-3 font-medium text-foreground">
                      {item.name}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-foreground">
                      {item.count}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-muted-foreground">
                      {item.percentage}%
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-4 text-xs text-muted-foreground">
        <span className="tabular-nums">
          {labels.pagination.showing} {rangeStart}–{rangeEnd}{" "}
          {labels.pagination.of} {totalItems}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 text-foreground disabled:opacity-40 hover:bg-muted transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>{labels.pagination.previous}</span>
          </button>
          <span className="tabular-nums px-1">
            {labels.pagination.page} {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 text-foreground disabled:opacity-40 hover:bg-muted transition-colors"
          >
            <span>{labels.pagination.next}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardCatalogTable;
