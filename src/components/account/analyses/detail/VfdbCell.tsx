"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { input_class } from "@/styles/tailwind_classes";
import {
  groupVfdbByCategory,
  parseVfdb,
} from "@/utils/parseVirulenceMetrics";
import type { MetricsDict } from "./ResistanceBadges";

const ALL_CATEGORIES = "__all__";

const UNCATEGORIZED_COLOR =
  "bg-muted text-muted-foreground border-border";

const CATEGORY_COLORS = [
  "bg-red-100 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-200 dark:border-red-800",
  "bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-200 dark:border-rose-800",
  "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-950 dark:text-orange-200 dark:border-orange-800",
  "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800",
  "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-200 dark:border-yellow-800",
  "bg-lime-100 text-lime-800 border-lime-200 dark:bg-lime-950 dark:text-lime-200 dark:border-lime-800",
  "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-800",
  "bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-950 dark:text-teal-200 dark:border-teal-800",
  "bg-cyan-100 text-cyan-700 border-cyan-200 dark:bg-cyan-950 dark:text-cyan-200 dark:border-cyan-800",
  "bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-950 dark:text-sky-200 dark:border-sky-800",
  "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-200 dark:border-blue-800",
  "bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-200 dark:border-indigo-800",
  "bg-violet-100 text-violet-700 border-violet-200 dark:bg-violet-950 dark:text-violet-200 dark:border-violet-800",
  "bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200 dark:bg-fuchsia-950 dark:text-fuchsia-200 dark:border-fuchsia-800",
] as const;

const VFDB_CATEGORY_COLORS: Record<string, string> = {
  exotoxin: CATEGORY_COLORS[0],
  invasion: CATEGORY_COLORS[1],
  "stress survival": CATEGORY_COLORS[2],
  "immune modulation": CATEGORY_COLORS[3],
  "post-translational modification": CATEGORY_COLORS[4],
  "nutritional/metabolic factor": CATEGORY_COLORS[5],
  biofilm: CATEGORY_COLORS[6],
  motility: CATEGORY_COLORS[8],
  "antimicrobial activity/competitive advantage": CATEGORY_COLORS[9],
  adherence: CATEGORY_COLORS[10],
  exoenzyme: CATEGORY_COLORS[11],
  "effector delivery system": CATEGORY_COLORS[12],
  regulation: CATEGORY_COLORS[13],
  others: UNCATEGORIZED_COLOR,
};

const getCategoryColor = (category: string) => {
  const key = category.trim().toLowerCase();
  if (!key) return UNCATEGORIZED_COLOR;
  if (VFDB_CATEGORY_COLORS[key]) return VFDB_CATEGORY_COLORS[key];
  const hash = Array.from(key).reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return CATEGORY_COLORS[hash % CATEGORY_COLORS.length];
};

export const VfdbCell = ({
  value,
  dict,
}: {
  value: unknown;
  dict: MetricsDict;
}) => {
  const entries = useMemo(() => parseVfdb(value), [value]);
  const allCategories = useMemo(
    () => groupVfdbByCategory(entries),
    [entries],
  );
  const totalGeneGroups = useMemo(
    () => allCategories.reduce((sum, c) => sum + c.genes.length, 0),
    [allCategories],
  );

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORIES);
  const [viewMode, setViewMode] = useState<"byClass" | "table">("byClass");
  const [toggledCategories, setToggledCategories] = useState<
    Record<string, boolean>
  >({});

  const uncategorizedLabel = dict.virulenceUi.uncategorized;

  const filteredEntries = useMemo(() => {
    const term = search.trim().toLowerCase();
    return entries.filter((entry) => {
      const cat = entry.category.trim();
      const matchesCategory =
        selectedCategory === ALL_CATEGORIES || cat === selectedCategory;
      if (!matchesCategory) return false;
      if (!term) return true;
      const catLabel = (cat || uncategorizedLabel).toLowerCase();
      return (
        entry.gene.toLowerCase().includes(term) ||
        entry.locus.toLowerCase().includes(term) ||
        catLabel.includes(term) ||
        entry.description.toLowerCase().includes(term) ||
        entry.vfId.toLowerCase().includes(term) ||
        entry.vfcId.toLowerCase().includes(term) ||
        entry.organism.toLowerCase().includes(term)
      );
    });
  }, [entries, search, selectedCategory, uncategorizedLabel]);

  const filteredCategories = useMemo(
    () => groupVfdbByCategory(filteredEntries),
    [filteredEntries],
  );

  if (entries.length === 0) {
    return <span className="text-muted-foreground">—</span>;
  }

  const defaultExpanded = totalGeneGroups <= 25;
  const forceExpanded =
    Boolean(search.trim()) || selectedCategory !== ALL_CATEGORIES;

  const isCategoryExpanded = (category: string): boolean =>
    forceExpanded
      ? true
      : (toggledCategories[category] ?? defaultExpanded);

  const toggleCategory = (category: string) => {
    const currentlyExpanded = isCategoryExpanded(category);
    setToggledCategories((prev) => ({
      ...prev,
      [category]: !currentlyExpanded,
    }));
  };

  return (
    <div className="w-full space-y-4">
      {totalGeneGroups > 3 && (
        <div className="space-y-2">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={dict.virulenceUi.vfdbSearchPlaceholder}
              className={`${input_class} pl-9`}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory(ALL_CATEGORIES)}
              className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                selectedCategory === ALL_CATEGORIES
                  ? "border-cabgen-200 bg-cabgen-200 text-white"
                  : "border-border bg-card text-foreground hover:bg-muted"
              }`}
            >
              {dict.virulenceUi.allClasses}
            </button>
            {allCategories.map((cat) => {
              const label = cat.category || uncategorizedLabel;
              const isSelected = selectedCategory === cat.category;
              return (
                <button
                  key={cat.category || "__uncategorized__"}
                  type="button"
                  onClick={() => setSelectedCategory(cat.category)}
                  className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                    isSelected
                      ? "border-cabgen-200 bg-cabgen-200 text-white"
                      : `${getCategoryColor(cat.category)} hover:opacity-80`
                  }`}
                >
                  {label} ({cat.genes.length})
                </button>
              );
            })}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setViewMode("byClass")}
              className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${
                viewMode === "byClass"
                  ? "border-cabgen-200 bg-cabgen-200 text-white"
                  : "border-border bg-card text-foreground hover:bg-muted"
              }`}
            >
              {dict.virulenceUi.viewByClass}
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${
                viewMode === "table"
                  ? "border-cabgen-200 bg-cabgen-200 text-white"
                  : "border-border bg-card text-foreground hover:bg-muted"
              }`}
            >
              {dict.virulenceUi.viewTable}
            </button>
          </div>
        </div>
      )}

      {filteredCategories.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {dict.virulenceUi.noResults}
        </p>
      ) : viewMode === "byClass" ? (
        <div className="space-y-4">
          {filteredCategories.map((group) => {
            const label = group.category || uncategorizedLabel;
            const expanded = isCategoryExpanded(group.category);
            return (
              <div
                key={group.category || "__uncategorized__"}
                className="rounded-lg border border-border bg-card min-w-0"
              >
                <button
                  type="button"
                  onClick={() => toggleCategory(group.category)}
                  aria-expanded={expanded}
                  className="w-full flex flex-wrap items-center justify-between gap-2 p-4 text-left hover:bg-muted/30 transition-colors rounded-lg"
                >
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <Badge
                      variant="outline"
                      className={`text-xs font-semibold ${getCategoryColor(group.category)}`}
                    >
                      {label}
                    </Badge>
                    <span className="text-sm font-semibold text-foreground">
                      ({group.genes.length})
                    </span>
                    {group.vfcIds.map((vfcId) => (
                      <Badge
                        key={vfcId}
                        variant="secondary"
                        className="text-xs font-normal"
                      >
                        {vfcId}
                      </Badge>
                    ))}
                  </div>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-muted-foreground transition-transform duration-200 ${
                      expanded ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {expanded && (
                  <div className="px-4 pb-4 grid grid-flow-dense grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {group.genes.map(({ key, gene, locus, items }) => (
                      <div
                        key={key}
                        title={items.map((i) => i.raw).join("\n")}
                        className="min-w-0 rounded-md border border-border bg-muted/30 p-3 text-sm break-words"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-semibold text-foreground break-all">
                            {gene}
                          </span>
                          {locus && locus !== gene && (
                            <Badge
                              variant="outline"
                              className="text-xs font-normal"
                            >
                              {dict.virulenceUi.locus}: {locus}
                            </Badge>
                          )}
                        </div>
                        <div className="mt-2 space-y-2">
                          {items.map((item, idx) => (
                            <div key={idx} className="text-sm">
                              {item.description && (
                                <p className="rounded bg-muted/50 px-2 py-1 text-muted-foreground">
                                  {item.description}
                                </p>
                              )}
                              {item.vfId && (
                                <div className="mt-1 flex flex-wrap gap-1.5">
                                  <Badge
                                    variant="secondary"
                                    className="text-xs font-normal"
                                  >
                                    {item.vfId}
                                  </Badge>
                                </div>
                              )}
                              {item.organism && (
                                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                                  {dict.virulenceUi.organism}: {item.organism}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                  {dict.virulenceUi.gene}
                </th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                  {dict.virulenceUi.class}
                </th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                  {dict.virulenceUi.description}
                </th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                  VF / VFC
                </th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                  {dict.virulenceUi.organism}
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredCategories.flatMap((group) =>
                group.genes.flatMap(({ key, gene, locus, items }) =>
                  items.map((item, idx) => (
                    <tr
                      key={`${key}-${idx}`}
                      className="border-t border-border"
                    >
                      <td className="px-3 py-2 font-mono font-medium text-foreground">
                        {gene}
                        {locus && locus !== gene && (
                          <span className="ml-1 text-xs text-muted-foreground">
                            ({locus})
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <Badge
                          variant="outline"
                          className={`text-xs font-normal ${getCategoryColor(group.category)}`}
                        >
                          {group.category || uncategorizedLabel}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">
                        {item.description || "—"}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex flex-wrap gap-1">
                          {item.vfId && (
                            <Badge
                              variant="secondary"
                              className="text-xs font-normal"
                            >
                              {item.vfId}
                            </Badge>
                          )}
                          {item.vfcId && (
                            <Badge
                              variant="secondary"
                              className="text-xs font-normal"
                            >
                              {item.vfcId}
                            </Badge>
                          )}
                          {!item.vfId && !item.vfcId && "—"}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">
                        {item.organism || "—"}
                      </td>
                    </tr>
                  )),
                ),
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
