"use client";

import React from "react";
import { Globe } from "lucide-react";
import { CLASS_COLORS } from "@/lib/dashboard/dashboardColors";
import type { ResistanceClass } from "@/lib/dashboard/types";
import type { SortedCatalogResult } from "./catalogSort";
import { toPercent } from "./catalogTypes";

interface CatalogTableRowsProps {
  slice: SortedCatalogResult;
  totalSamples: number;
  classLabels: Record<ResistanceClass, string>;
  outsideBrazilLabel: string;
}

const CatalogTableRows: React.FC<CatalogTableRowsProps> = ({
  slice,
  totalSamples,
  classLabels,
  outsideBrazilLabel,
}) => {
  if (slice.tab === "species") {
    return (
      <>
        {slice.rows.map((item) => (
          <tr key={item.name} className="border-b border-border/60 hover:bg-muted/30">
            <td className="py-2.5 px-3 italic font-medium text-foreground">{item.name}</td>
            <td className="py-2.5 px-3 text-right tabular-nums text-foreground">{item.count}</td>
            <td className="py-2.5 px-3 text-right tabular-nums text-muted-foreground">
              {toPercent(item.count, totalSamples)}%
            </td>
          </tr>
        ))}
      </>
    );
  }

  if (slice.tab === "genes") {
    return (
      <>
        {slice.rows.map((item) => (
          <tr
            key={`${item.resistanceClass}-${item.gene}`}
            className="border-b border-border/60 hover:bg-muted/30"
          >
            <td className="py-2.5 px-3 font-medium text-foreground">{item.gene}</td>
            <td className="py-2.5 px-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-0.5 text-sm font-medium text-foreground">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: CLASS_COLORS[item.resistanceClass] }}
                />
                {classLabels[item.resistanceClass]}
              </span>
            </td>
            <td className="py-2.5 px-3 text-right tabular-nums text-foreground">{item.count}</td>
            <td className="py-2.5 px-3 text-right tabular-nums text-muted-foreground">{item.percentage}%</td>
          </tr>
        ))}
      </>
    );
  }

  if (slice.tab === "mlst") {
    return (
      <>
        {slice.rows.map((item) => (
          <tr key={item.label} className="border-b border-border/60 hover:bg-muted/30">
            <td className="py-2.5 px-3 italic font-medium text-foreground">{item.species}</td>
            <td className="py-2.5 px-3 font-medium text-foreground">{item.st}</td>
            <td className="py-2.5 px-3 text-right tabular-nums text-foreground">{item.count}</td>
          </tr>
        ))}
      </>
    );
  }

  if (slice.tab === "plasmids") {
    return (
      <>
        {slice.rows.map((item) => (
          <tr key={item.name} className="border-b border-border/60 hover:bg-muted/30">
            <td className="py-2.5 px-3 font-medium text-foreground">{item.name}</td>
            <td className="py-2.5 px-3 text-right tabular-nums text-foreground">{item.count}</td>
            <td className="py-2.5 px-3 text-right tabular-nums text-muted-foreground">{item.percentage}%</td>
          </tr>
        ))}
      </>
    );
  }

  return (
    <>
      {slice.rows.map((item) => (
        <tr
          key={`${item.species}-${item.state}`}
          className="border-b border-border/60 hover:bg-muted/30"
        >
          <td className="py-2.5 px-3 italic font-medium text-foreground">{item.species}</td>
          <td className="py-2.5 px-3">
            {item.isOutsideBrazil ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-sm font-medium text-foreground">
                <Globe className="w-3 h-3 text-cabgen-200 dark:text-cabgen-300" />
                {outsideBrazilLabel}
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 text-foreground">
                {item.uf && (
                  <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-muted text-xs font-bold">
                    {item.uf}
                  </span>
                )}
                <span>{item.state}</span>
              </span>
            )}
          </td>
          <td className="py-2.5 px-3 text-right tabular-nums text-foreground">{item.count}</td>
          <td className="py-2.5 px-3 text-right tabular-nums text-muted-foreground">{item.percentage}%</td>
        </tr>
      ))}
    </>
  );
};

export default CatalogTableRows;
