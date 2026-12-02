"use client";

import React, { useMemo } from "react";
import { AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { getTranslateClient } from "@/i18n/getTranslateClient";
import type {
  AmrClassKey,
  ParsedResistanceGene,
} from "@/utils/parseVirulenceMetrics";

export type MetricsDict = ReturnType<
  typeof getTranslateClient
>["dictionary"]["Account"]["analyses"]["detail"]["metrics"];

export const CLASS_ORDER: AmrClassKey[] = [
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

export const ConfidenceBadge = ({
  confidence,
  label,
}: {
  confidence: number | null;
  label: string;
}) => {
  if (confidence === null) {
    return (
      <span className="inline-flex items-center max-w-full break-words rounded-full border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground">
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
      className={`inline-flex items-center max-w-full break-words rounded-full border px-2 py-0.5 text-xs font-medium ${color}`}
    >
      {label}: {confidence.toFixed(2)}%
    </span>
  );
};

export const AlertBadge = ({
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
  const text = isCarba
    ? dict.virulenceUi.carbapenemaseAlert
    : dict.virulenceUi.esblAlert;
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className={`inline-flex max-w-full break-words cursor-help items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${
              isCarba
                ? "bg-red-100 text-red-700 border-red-200"
                : "bg-yellow-100 text-yellow-700 border-yellow-200"
            }`}
          >
            <AlertTriangle size={12} className="shrink-0" />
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

export const ClinicalAlerts = ({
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
        const label = isCarba
          ? dict.amrAlerts.carbapenemase
          : dict.amrAlerts.esbl;
        const text = isCarba
          ? dict.virulenceUi.carbapenemaseAlert
          : dict.virulenceUi.esblAlert;
        return (
          <TooltipProvider key={alertType}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span
                  className={`inline-flex max-w-full break-words cursor-help items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${
                    isCarba
                      ? "bg-red-100 text-red-700 border-red-200"
                      : "bg-yellow-100 text-yellow-700 border-yellow-200"
                  }`}
                >
                  <AlertTriangle size={12} className="shrink-0" />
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

export const GeneChip = ({
  gene,
  dict,
}: {
  gene: ParsedResistanceGene;
  dict: MetricsDict;
}) => (
  <div className="min-w-0 rounded-md border border-border bg-muted/30 p-2.5 text-sm">
    <div className="flex flex-wrap items-center gap-2">
      <span className="font-mono font-semibold text-foreground break-all">
        {gene.gene}
      </span>
      {gene.allele && (
        <Badge variant="secondary" className="text-xs">
          {dict.virulenceUi.allele} {gene.allele}
        </Badge>
      )}
      {gene.alert && (
        <AlertBadge alert={gene.alert} gene={gene.gene} dict={dict} />
      )}
      <ConfidenceBadge
        confidence={gene.confidence}
        label={dict.alleleConfidence}
      />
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
