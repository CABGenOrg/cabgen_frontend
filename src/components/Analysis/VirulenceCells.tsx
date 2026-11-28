"use client";

import React, { useMemo, useState } from "react";
import { Search, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { input_class } from "@/styles/tailwind_classes";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import {
  groupAcquiredResistance,
  parsePlasmids,
  parseVfdb,
  parseMutationEntry,
  type AmrClassKey,
  type ParsedResistanceGene,
} from "@/utils/parseVirulenceMetrics";

type MetricsDict = ReturnType<typeof getTranslateClient>["dictionary"]["Account"]["analyses"]["detail"]["metrics"];

const CATEGORY_COLORS = [
  "bg-blue-100 text-blue-700 border-blue-200",
  "bg-green-100 text-green-700 border-green-200",
  "bg-yellow-100 text-yellow-700 border-yellow-200",
  "bg-purple-100 text-purple-700 border-purple-200",
  "bg-pink-100 text-pink-700 border-pink-200",
  "bg-indigo-100 text-indigo-700 border-indigo-200",
  "bg-teal-100 text-teal-700 border-teal-200",
  "bg-orange-100 text-orange-700 border-orange-200",
];

const getCategoryColor = (category: string) =>
  CATEGORY_COLORS[
    Array.from(category).reduce((acc, c) => acc + c.charCodeAt(0), 0) %
      CATEGORY_COLORS.length
  ];

const CLASS_ORDER: AmrClassKey[] = [
  "beta_lactam",
  "aminoglycoside",
  "quinolone_phenicol",
  "mls",
  "folate_pathway",
  "fosfomycin",
  "tetracycline",
  "polymyxin",
  "glycopeptide",
  "oxazolidinone",
  "other",
];

const toList = (value: unknown): string[] => {
  if (!value) return [];
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  const str = String(value).trim();
  if (!str) return [];
  return str.split(/\s*[,;\r\n]+\s*/).map((s) => s.trim()).filter(Boolean);
};

const ConfidenceBadge = ({
  confidence,
  label,
}: {
  confidence: number | null;
  label: string;
}) => {
  if (confidence === null) {
    return (
      <span className="inline-flex items-center rounded-full border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground">
        {label}: —
      </span>
    );
  }
  const exact = confidence === 100;
  const high = confidence >= 99;
  const color = exact
    ? "bg-green-100 text-green-700 border-green-200"
    : high
      ? "bg-blue-100 text-blue-700 border-blue-200"
      : "bg-yellow-100 text-yellow-700 border-yellow-200";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${color}`}
    >
      {label}: {confidence.toFixed(2)}%
    </span>
  );
};

const AlertBadge = ({
  alert,
  gene,
  dict,
}: {
  alert: "carbapenemase" | "esbl";
  gene: string;
  dict: MetricsDict;
}) => {
  const isCarba = alert === "carbapenemase";
  const label = isCarba ? dict.amrAlerts.carbapenemase : dict.amrAlerts.esbl;
  const text = isCarba ? dict.virulenceUi.carbapenemaseAlert : dict.virulenceUi.esblAlert;
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className={`inline-flex cursor-help items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${
              isCarba
                ? "bg-red-100 text-red-700 border-red-200"
                : "bg-yellow-100 text-yellow-700 border-yellow-200"
            }`}
          >
            <AlertTriangle size={12} />
            {label}
          </span>
        </TooltipTrigger>
        <TooltipContent side="top">
          <p className="font-semibold">{text}</p>
          <p className="text-xs">{gene}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

const ClinicalAlerts = ({
  genes,
  dict,
}: {
  genes: ParsedResistanceGene[];
  dict: MetricsDict;
}) => {
  const alerts = useMemo(() => genes.filter((g) => g.alert), [genes]);
  if (alerts.length === 0) return null;

  const byType = new Map<"carbapenemase" | "esbl", string[]>();
  for (const g of alerts) {
    if (!g.alert) continue;
    const list = byType.get(g.alert) ?? [];
    list.push(g.gene);
    byType.set(g.alert, list);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {Array.from(byType.entries()).map(([alertType, geneNames]) => {
        const isCarba = alertType === "carbapenemase";
        const label = isCarba ? dict.amrAlerts.carbapenemase : dict.amrAlerts.esbl;
        const text = isCarba
          ? dict.virulenceUi.carbapenemaseAlert
          : dict.virulenceUi.esblAlert;
        return (
          <TooltipProvider key={alertType}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span
                  className={`inline-flex cursor-help items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${
                    isCarba
                      ? "bg-red-100 text-red-700 border-red-200"
                      : "bg-yellow-100 text-yellow-700 border-yellow-200"
                  }`}
                >
                  <AlertTriangle size={12} />
                  {label} ({geneNames.length})
                </span>
              </TooltipTrigger>
              <TooltipContent side="top">
                <p className="font-semibold">{text}</p>
                <p className="max-w-xs text-xs">{geneNames.join(", ")}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        );
      })}
    </div>
  );
};

const GeneChip = ({
  gene,
  dict,
}: {
  gene: ParsedResistanceGene;
  dict: MetricsDict;
}) => (
  <div className="rounded-md border border-border bg-muted/30 p-2.5 text-sm">
    <div className="flex flex-wrap items-center gap-2">
      <span className="font-mono font-semibold text-foreground">{gene.gene}</span>
      {gene.allele && (
        <Badge variant="secondary" className="text-xs">
          {dict.virulenceUi.allele} {gene.allele}
        </Badge>
      )}
      {gene.alert && (
        <AlertBadge alert={gene.alert} gene={gene.gene} dict={dict} />
      )}
      <ConfidenceBadge confidence={gene.confidence} label={dict.alleleConfidence} />
    </div>
    {gene.drugs.length > 0 && (
      <div className="mt-1.5 flex flex-wrap gap-1">
        {gene.drugs.map((drug) => (
          <Badge key={drug} variant="outline" className="text-xs font-normal">
            {drug}
          </Badge>
        ))}
      </div>
    )}
  </div>
);

export const AcquiredResistanceCell = ({
  value,
  dict,
}: {
  value: unknown;
  dict: MetricsDict;
}) => {
  const allGenes = useMemo(() => {
    return groupAcquiredResistance(value).flatMap((g) => g.genes);
  }, [value]);

  const [search, setSearch] = useState("");
  const [confidenceFilter, setConfidenceFilter] = useState<"all" | "100" | "below100">("all");
  const [selectedClass, setSelectedClass] = useState<"all" | AmrClassKey>("all");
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
        (confidenceFilter === "below100" && gene.confidence !== null && gene.confidence < 100);
      const matchesClass = selectedClass === "all" || gene.classKey === selectedClass;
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
                  {dict.virulenceUi[
                    `confidence${f.charAt(0).toUpperCase() + f.slice(1)}` as keyof typeof dict.virulenceUi
                  ]}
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
        <p className="text-sm text-muted-foreground">{dict.virulenceUi.noResults}</p>
      ) : viewMode === "byClass" ? (
        <div className="grid grid-cols-2 gap-4">
          {filteredGroups.map((group) => (
            <div
              key={group.classKey}
              className="rounded-lg border border-border bg-card p-4"
            >
              <h4 className="mb-3 text-sm font-semibold text-foreground">
                {dict.amrClasses[group.classKey]} ({group.genes.length})
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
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
                    {gene.confidence !== null ? `${gene.confidence.toFixed(2)}%` : "—"}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-1">
                      {gene.drugs.map((d) => (
                        <Badge key={d} variant="outline" className="text-xs font-normal">
                          {d}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    {gene.alert ? (
                      <AlertBadge alert={gene.alert} gene={gene.gene} dict={dict} />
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

export const MutationsCell = ({
  value,
  dict,
  highlight,
}: {
  value: unknown;
  dict: MetricsDict;
  highlight?: boolean;
}) => {
  const mutations = useMemo(() => toList(value).map(parseMutationEntry), [value]);
  if (mutations.length === 0) return <span className="text-muted-foreground">—</span>;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-6 gap-2">
      {mutations.map((m, idx) => (
        <div
          key={`${m.raw}-${idx}`}
          className={`rounded-md border p-3 text-sm ${
            highlight
              ? "border-red-300 bg-red-50 dark:border-red-900 dark:bg-red-950/30"
              : "border-border bg-muted/30"
          }`}
        >
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="font-mono font-semibold text-foreground">{m.gene}</span>
            {m.change && (
              <span className="text-foreground">{m.change}</span>
            )}
          </div>
          {m.detail && (
            <p className="mt-1.5 text-xs text-muted-foreground">{m.detail}</p>
          )}
        </div>
      ))}
    </div>
  );
};

export const PlasmidCell = ({
  value,
  dict,
}: {
  value: unknown;
  dict: MetricsDict;
}) => {
  const plasmids = useMemo(() => parsePlasmids(value), [value]);
  if (plasmids.length === 0) return <span className="text-muted-foreground">—</span>;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
      {plasmids.map((p) => (
        <div
          key={p.raw}
          className="rounded-md border border-border bg-muted/30 p-3 text-sm"
        >
          <div className="font-mono font-medium text-foreground break-words">{p.name}</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {p.identity !== null && (
              <Badge variant="outline" className="text-xs font-normal">
                {dict.virulenceUi.identity}: {p.identity.toFixed(2)}%
              </Badge>
            )}
            {p.coverage !== null && (
              <Badge variant="outline" className="text-xs font-normal">
                {dict.virulenceUi.coverage}: {p.coverage.toFixed(2)}%
              </Badge>
            )}
            {p.database && (
              <Badge variant="secondary" className="text-xs font-normal">
                {dict.virulenceUi.database}: {p.database}
              </Badge>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export const VfdbCell = ({
  value,
  dict,
}: {
  value: unknown;
  dict: MetricsDict;
}) => {
  const entries = useMemo(() => parseVfdb(value), [value]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof entries>();
    for (const entry of entries) {
      const key = `${entry.gene || entry.raw}::${entry.locus || ""}`;
      const list = map.get(key) ?? [];
      list.push(entry);
      map.set(key, list);
    }

    return Array.from(map.entries())
      .sort(([a], [b]) =>
        a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })
      )
      .map(([key, items]) => {
        const first = items[0];
        const seen = new Set<string>();
        const unique = items
          .filter((item) => {
            const sig = `${item.description}::${item.vfId}::${item.vfcId}::${item.organism}`;
            if (seen.has(sig)) return false;
            seen.add(sig);
            return true;
          })
          .sort((a, b) => a.vfId.localeCompare(b.vfId, undefined, { numeric: true }));
        return { key, gene: first.gene || first.raw, locus: first.locus, items: unique };
      });
  }, [entries]);

  if (entries.length === 0) return <span className="text-muted-foreground">—</span>;

  return (
    <div className="grid grid-flow-dense grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
      {grouped.map(({ key, gene, locus, items }) => (
        <div
          key={key}
          title={items.map((i) => i.raw).join("\n")}
          className="min-w-0 rounded-md border border-border bg-muted/30 p-3 text-sm break-words"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono font-semibold text-foreground">{gene}</span>
            {locus && locus !== gene && (
              <Badge variant="outline" className="text-xs font-normal">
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
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {item.vfId && (
                    <Badge variant="secondary" className="text-xs font-normal">
                      {item.vfId}
                    </Badge>
                  )}
                  {item.vfcId && (
                    <Badge variant="secondary" className="text-xs font-normal">
                      {item.vfcId}
                    </Badge>
                  )}
                  {item.category && (
                    <Badge
                      variant="outline"
                      className={`text-xs font-normal ${getCategoryColor(item.category)}`}
                    >
                      {item.category}
                    </Badge>
                  )}
                </div>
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
  );
};
