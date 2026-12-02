"use client";

import React, { useMemo } from "react";
import {
  parseMutationEntry,
  toListEntries,
} from "@/utils/parseVirulenceMetrics";
import type { MetricsDict } from "./ResistanceBadges";

export const MutationsCell = ({
  value,
  highlight,
}: {
  value: unknown;
  dict?: MetricsDict;
  highlight?: boolean;
}) => {
  const mutations = useMemo(
    () => toListEntries(value).map(parseMutationEntry),
    [value],
  );
  if (mutations.length === 0)
    return <span className="text-muted-foreground">—</span>;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-6 gap-2">
      {mutations.map((m, idx) => (
        <div
          key={`${m.raw}-${idx}`}
          className={`min-w-0 break-words rounded-md border p-3 text-sm ${
            highlight
              ? "border-red-300 bg-red-50 dark:border-red-900 dark:bg-red-950/30"
              : "border-border bg-muted/30"
          }`}
        >
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="font-mono font-semibold text-foreground">
              {m.gene}
            </span>
            {m.change && <span className="text-foreground">{m.change}</span>}
          </div>
          {m.detail && (
            <p className="mt-1.5 text-xs text-muted-foreground">{m.detail}</p>
          )}
        </div>
      ))}
    </div>
  );
};
