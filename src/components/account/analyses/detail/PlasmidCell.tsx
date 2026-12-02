"use client";

import React, { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { parsePlasmids } from "@/utils/parseVirulenceMetrics";
import type { MetricsDict } from "./ResistanceBadges";

export const PlasmidCell = ({
  value,
  dict,
}: {
  value: unknown;
  dict: MetricsDict;
}) => {
  const plasmids = useMemo(() => parsePlasmids(value), [value]);
  if (plasmids.length === 0)
    return <span className="text-muted-foreground">—</span>;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
      {plasmids.map((p) => (
        <div
          key={p.raw}
          className="min-w-0 break-words rounded-md border border-border bg-muted/30 p-3 text-sm"
        >
          <div className="font-mono font-medium text-foreground break-words">
            {p.name}
          </div>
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
