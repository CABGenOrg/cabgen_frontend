"use client";

import React, { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { parseVfdb } from "@/utils/parseVirulenceMetrics";
import type { MetricsDict } from "./ResistanceBadges";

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
        a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }),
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
          .sort((a, b) =>
            a.vfId.localeCompare(b.vfId, undefined, { numeric: true }),
          );
        return {
          key,
          gene: first.gene || first.raw,
          locus: first.locus,
          items: unique,
        };
      });
  }, [entries]);

  if (entries.length === 0)
    return <span className="text-muted-foreground">—</span>;

  return (
    <div className="grid grid-flow-dense grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
      {grouped.map(({ key, gene, locus, items }) => (
        <div
          key={key}
          title={items.map((i) => i.raw).join("\n")}
          className="min-w-0 rounded-md border border-border bg-muted/30 p-3 text-sm break-words"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono font-semibold text-foreground">
              {gene}
            </span>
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
