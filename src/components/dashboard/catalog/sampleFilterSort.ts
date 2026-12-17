import type { DashboardSampleRow, ResistanceClass } from "@/lib/dashboard/types";
import {
  normalizeText,
  type SampleSortField,
  type SortDir,
} from "./catalogTypes";

export const filterAndSortSampleRows = (
  rows: DashboardSampleRow[],
  query: string,
  sortField: SampleSortField,
  sortDir: SortDir,
  classLabels: Record<ResistanceClass, string>,
  outsideBrazilLabel: string,
): DashboardSampleRow[] => {
  const terms = normalizeText(query).split(/\s+/).filter(Boolean);

  const filtered =
    terms.length === 0
      ? rows
      : rows.filter((row) => {
          const stateText = row.isOutsideBrazil
            ? outsideBrazilLabel
            : `${row.state} ${row.uf ?? ""}`;
          const otherText = row.otherResistance
            .map((r) => `${r.gene} ${classLabels[r.resistanceClass]}`)
            .join(" ");
          const haystack = normalizeText(
            [
              row.species,
              stateText,
              String(row.year),
              row.material,
              row.mlst ?? "",
              ...row.carbapenemases,
              otherText,
              ...row.plasmids,
            ].join(" "),
          );
          return terms.every((t) => haystack.includes(t));
        });

  const cmpStr = (a: string, b: string) =>
    sortDir === "asc" ? a.localeCompare(b) : b.localeCompare(a);
  const cmpNum = (a: number, b: number) => (sortDir === "asc" ? a - b : b - a);
  const stateDisplay = (r: DashboardSampleRow) =>
    r.isOutsideBrazil ? outsideBrazilLabel : r.state;

  return [...filtered].sort((a, b) => {
    if (sortField === "species") return cmpStr(a.species, b.species) || b.year - a.year;
    if (sortField === "state") return cmpStr(stateDisplay(a), stateDisplay(b)) || a.species.localeCompare(b.species);
    if (sortField === "material") return cmpStr(a.material, b.material) || b.year - a.year;
    if (sortField === "mlst") return cmpStr(a.mlst ?? "", b.mlst ?? "") || a.species.localeCompare(b.species);
    return cmpNum(a.year, b.year) || a.species.localeCompare(b.species) || a.state.localeCompare(b.state);
  });
};
