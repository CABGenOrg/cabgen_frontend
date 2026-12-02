"use client";

import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { input_class } from "@/styles/tailwind_classes";
import {
  groupAcquiredResistance,
  type AmrClassKey,
  type ParsedResistanceGene,
} from "@/utils/parseVirulenceMetrics";
import {
  AlertBadge,
  CLASS_ORDER,
  ClinicalAlerts,
  GeneChip,
  type MetricsDict,
} from "./ResistanceBadges";

export const AcquiredResistanceCell = ({
  value,
  dict,
}: {
  value: unknown;
  dict: MetricsDict;
}) => {
  const allGenes = useMemo(
    () => groupAcquiredResistance(value).flatMap((g) => g.genes),
    [value],
  );

  const [search, setSearch] = useState("");
  const [confidenceFilter, setConfidenceFilter] = useState<
    "all" | "100" | "below100"
  >("all");
  const [selectedClass, setSelectedClass] = useState<"all" | AmrClassKey>(
    "all",
  );
  const [viewMode, setViewMode] = useState<"byClass" | "table">("byClass");

  const filteredGenes = useMemo(() => {
    const term = search.trim().toLowerCase();
    return allGenes.filter((gene) => {
      const matchesSearch =
        !term ||
        gene.gene.toLowerCase().includes(term) ||
        gene.drugs.some((d) => d.toLowerCase().includes(term)) ||
        gene.classKey.toLowerCase().includes(term);
      const matchesConfidence =
        confidenceFilter === "all" ||
        (confidenceFilter === "100" && gene.confidence === 100) ||
        (confidenceFilter === "below100" &&
          gene.confidence !== null &&
          gene.confidence < 100);
      const matchesClass =
        selectedClass === "all" || gene.classKey === selectedClass;
      return matchesSearch && matchesConfidence && matchesClass;
    });
  }, [allGenes, search, confidenceFilter, selectedClass]);

  const filteredGroups = useMemo(() => {
    const byClass = new Map<AmrClassKey, ParsedResistanceGene[]>();
    for (const gene of filteredGenes) {
      const list = byClass.get(gene.classKey) ?? [];
      list.push(gene);
      byClass.set(gene.classKey, list);
    }
    return CLASS_ORDER.filter((key) => byClass.has(key)).map((classKey) => ({
      classKey,
      genes: byClass.get(classKey)!,
    }));
  }, [filteredGenes]);

  if (allGenes.length === 0) {
    return <span className="text-muted-foreground">—</span>;
  }

  return (
    <div className="w-full space-y-4">
      <ClinicalAlerts genes={allGenes} dict={dict} />

      {allGenes.length > 3 && (
        <div className="space-y-2">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={dict.virulenceUi.searchPlaceholder}
                className={`${input_class} pl-9`}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {(["all", "100", "below100"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setConfidenceFilter(f)}
                  className={`rounded-md border px-3 py-2 text-sm transition-colors ${
                    confidenceFilter === f
                      ? "border-cabgen-200 bg-cabgen-200 text-white"
                      : "border-border bg-card text-foreground hover:bg-muted"
                  }`}
                >
                  {
                    dict.virulenceUi[
                      `confidence${f.charAt(0).toUpperCase() + f.slice(1)}` as keyof typeof dict.virulenceUi
                    ]
                  }
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedClass("all")}
              className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                selectedClass === "all"
                  ? "border-cabgen-200 bg-cabgen-200 text-white"
                  : "border-border bg-card text-foreground hover:bg-muted"
              }`}
            >
              {dict.virulenceUi.allClasses}
            </button>
            {CLASS_ORDER.map((key) => {
              const count = allGenes.filter((g) => g.classKey === key).length;
              if (count === 0) return null;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedClass(key)}
                  className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                    selectedClass === key
                      ? "border-cabgen-200 bg-cabgen-200 text-white"
                      : "border-border bg-card text-foreground hover:bg-muted"
                  }`}
                >
                  {dict.amrClasses[key]} ({count})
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

      {filteredGenes.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {dict.virulenceUi.noResults}
        </p>
      ) : viewMode === "byClass" ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filteredGroups.map((group) => (
            <div
              key={group.classKey}
              className="rounded-lg border border-border bg-card p-4 min-w-0"
            >
              <h4 className="mb-3 text-sm font-semibold text-foreground">
                {dict.amrClasses[group.classKey]} ({group.genes.length})
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-2 gap-2">
                {group.genes.map((gene) => (
                  <GeneChip key={gene.raw} gene={gene} dict={dict} />
                ))}
              </div>
            </div>
          ))}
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
                  {dict.alleleConfidence}
                </th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                  {dict.virulenceUi.drugs}
                </th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                  {dict.virulenceUi.alerts}
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredGenes.map((gene) => (
                <tr key={gene.raw} className="border-t border-border">
                  <td className="px-3 py-2 font-mono font-medium text-foreground">
                    {gene.gene}
                    {gene.allele && (
                      <span className="ml-1 text-xs text-muted-foreground">
                        ({gene.allele})
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">
                    {dict.amrClasses[gene.classKey]}
                  </td>
                  <td className="px-3 py-2">
                    {gene.confidence !== null
                      ? `${gene.confidence.toFixed(2)}%`
                      : "—"}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-1">
                      {gene.drugs.map((d) => (
                        <Badge
                          key={d}
                          variant="outline"
                          className="text-xs font-normal"
                        >
                          {d}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    {gene.alert ? (
                      <AlertBadge
                        alert={gene.alert}
                        gene={gene.gene}
                        dict={dict}
                      />
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
