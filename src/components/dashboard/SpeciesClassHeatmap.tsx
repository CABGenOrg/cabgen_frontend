"use client";

import React from "react";
import {
  RESISTANCE_CLASSES,
  type ResistanceClass,
  type SpeciesClassHeatmapRow,
} from "@/lib/dashboard/types";

interface SpeciesClassHeatmapProps {
  title: string;
  description: string;
  speciesHeader: string;
  samplesShort: string;
  classLabels: Record<ResistanceClass, string>;
  rows: SpeciesClassHeatmapRow[];
}

const getCellStyle = (percentage: number): string => {
  if (percentage === 0) return "bg-muted/40 text-muted-foreground";
  if (percentage <= 33)
    return "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300";
  if (percentage <= 66)
    return "bg-amber-500/20 text-amber-800 dark:text-amber-300";
  return "bg-rose-500/25 text-rose-800 dark:text-rose-300";
};

const SpeciesClassHeatmap: React.FC<SpeciesClassHeatmapProps> = ({
  title,
  description,
  speciesHeader,
  samplesShort,
  classLabels,
  rows,
}) => (
  <div className="bg-card rounded-lg shadow-md border border-border p-5 animate-fade-in-up">
    <div className="mb-4">
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      <p className="text-sm text-muted-foreground mt-1">{description}</p>
    </div>

    <div className="overflow-x-auto">
      <table className="w-full text-sm border-separate border-spacing-1">
        <thead>
          <tr>
            <th className="text-left font-semibold text-foreground py-2 px-3 min-w-[180px]">
              {speciesHeader}
            </th>
            {RESISTANCE_CLASSES.map((cls) => (
              <th
                key={cls}
                className="text-center font-semibold text-foreground py-2 px-2 min-w-[110px]"
              >
                {classLabels[cls]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.species}>
              <th
                scope="row"
                className="text-left font-medium text-foreground py-2 px-3 align-middle"
              >
                <span className="italic block leading-snug">{row.species}</span>
                <span className="text-sm font-normal text-muted-foreground tabular-nums">
                  {row.total} {samplesShort}
                </span>
              </th>
              {row.cells.map((cell) => (
                <td
                  key={cell.resistanceClass}
                  title={`${row.species} · ${classLabels[cell.resistanceClass]}: ${cell.positive}/${row.total} (${cell.percentage}%)`}
                  className={`text-center rounded py-2 px-2 tabular-nums ${getCellStyle(cell.percentage)}`}
                >
                  <span className="block text-base font-semibold">{cell.percentage}%</span>
                  <span className="block text-xs opacity-80">
                    {cell.positive}/{row.total}
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default SpeciesClassHeatmap;
