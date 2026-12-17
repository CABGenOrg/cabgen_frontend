"use client";

import React from "react";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import type { CatalogTab, DashboardCatalogLabels } from "./catalogTypes";

const TABS: CatalogTab[] = [
  "samples",
  "species",
  "speciesByState",
  "genes",
  "mlst",
  "plasmids",
];

interface CatalogToolbarProps {
  title: string;
  description: string;
  search: string;
  searchPlaceholder: string;
  clearSearch: string;
  activeTab: CatalogTab;
  tabLabels: Record<CatalogTab, string>;
  tabCounts: Record<CatalogTab, number>;
  onSearchChange: (val: string) => void;
  onTabChange: (tab: CatalogTab) => void;
}

export const CatalogToolbar: React.FC<CatalogToolbarProps> = ({
  title,
  description,
  search,
  searchPlaceholder,
  clearSearch,
  activeTab,
  tabLabels,
  tabCounts,
  onSearchChange,
  onTabChange,
}) => (
  <>
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
      <div>
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground mt-1">{description}</p>
      </div>

      <div className="relative w-full lg:w-72">
        <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="w-full rounded-md border border-border bg-background text-foreground pl-9 pr-9 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cabgen-200"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label={clearSearch}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>

    <div
      role="tablist"
      aria-label={title}
      className="flex flex-wrap gap-2 border-b border-border pb-3 mb-4"
    >
      {TABS.map((tab) => {
        const isActive = activeTab === tab;
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onTabChange(tab)}
            className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              isActive
                ? "bg-cabgen-200 text-white"
                : "bg-muted/60 text-foreground hover:bg-muted"
            }`}
          >
            <span>{tabLabels[tab]}</span>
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
  </>
);

interface CatalogPaginationProps {
  rangeStart: number;
  rangeEnd: number;
  totalItems: number;
  safePage: number;
  totalPages: number;
  labels: DashboardCatalogLabels["pagination"];
  onPageChange: (next: number) => void;
}

export const CatalogPagination: React.FC<CatalogPaginationProps> = ({
  rangeStart,
  rangeEnd,
  totalItems,
  safePage,
  totalPages,
  labels,
  onPageChange,
}) => (
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-4 text-sm text-muted-foreground">
    <span className="tabular-nums">
      {labels.showing} {rangeStart}–{rangeEnd} {labels.of} {totalItems}
    </span>
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled={safePage <= 1}
        onClick={() => onPageChange(Math.max(1, safePage - 1))}
        className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 text-foreground disabled:opacity-40 hover:bg-muted transition-colors"
      >
        <ChevronLeft className="w-3.5 h-3.5" />
        <span>{labels.previous}</span>
      </button>
      <span className="tabular-nums px-1">
        {labels.page} {safePage} / {totalPages}
      </span>
      <button
        type="button"
        disabled={safePage >= totalPages}
        onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
        className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 text-foreground disabled:opacity-40 hover:bg-muted transition-colors"
      >
        <span>{labels.next}</span>
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    </div>
  </div>
);
