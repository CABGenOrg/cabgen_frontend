import type {
  CountDatum,
  GeneDatum,
  MlstDatum,
  PlasmidDatum,
  ResistanceClass,
  SpeciesStateDatum,
} from "@/lib/dashboard/types";
import {
  normalizeText,
  type CatalogTab,
  type SortDir,
  type SortField,
} from "./catalogTypes";

export type SortedCatalogResult =
  | { tab: "species"; rows: CountDatum[] }
  | { tab: "genes"; rows: GeneDatum[] }
  | { tab: "mlst"; rows: MlstDatum[] }
  | { tab: "plasmids"; rows: PlasmidDatum[] }
  | { tab: "speciesByState"; rows: SpeciesStateDatum[] };

export interface FilterAndSortInput {
  activeTab: CatalogTab;
  query: string;
  sortField: SortField;
  sortDir: SortDir;
  species: CountDatum[];
  genes: GeneDatum[];
  mlst: MlstDatum[];
  plasmids: PlasmidDatum[];
  speciesByState: SpeciesStateDatum[];
  classLabels: Record<ResistanceClass, string>;
  outsideBrazilLabel: string;
}

export const filterAndSortCatalogRows = ({
  activeTab,
  query,
  sortField,
  sortDir,
  species,
  genes,
  mlst,
  plasmids,
  speciesByState,
  classLabels,
  outsideBrazilLabel,
}: FilterAndSortInput): SortedCatalogResult => {
  const q = normalizeText(query);
  const cmpStr = (a: string, b: string) =>
    sortDir === "asc" ? a.localeCompare(b) : b.localeCompare(a);
  const cmpNum = (a: number, b: number) => (sortDir === "asc" ? a - b : b - a);

  if (activeTab === "species") {
    const filtered = q
      ? species.filter((item) => normalizeText(item.name).includes(q))
      : species;
    return {
      tab: "species",
      rows: [...filtered].sort((a, b) =>
        sortField === "primary"
          ? cmpStr(a.name, b.name)
          : cmpNum(a.count, b.count) || a.name.localeCompare(b.name),
      ),
    };
  }

  if (activeTab === "genes") {
    const filtered = q
      ? genes.filter(
          (item) =>
            normalizeText(item.gene).includes(q) ||
            normalizeText(classLabels[item.resistanceClass]).includes(q),
        )
      : genes;
    return {
      tab: "genes",
      rows: [...filtered].sort((a, b) => {
        if (sortField === "primary") return cmpStr(a.gene, b.gene);
        if (sortField === "secondary") {
          return (
            cmpStr(
              classLabels[a.resistanceClass],
              classLabels[b.resistanceClass],
            ) || a.gene.localeCompare(b.gene)
          );
        }
        return cmpNum(a.count, b.count) || a.gene.localeCompare(b.gene);
      }),
    };
  }

  if (activeTab === "mlst") {
    const filtered = q
      ? mlst.filter(
          (item) =>
            normalizeText(item.species).includes(q) ||
            normalizeText(item.st).includes(q),
        )
      : mlst;
    return {
      tab: "mlst",
      rows: [...filtered].sort((a, b) => {
        if (sortField === "primary") {
          return cmpStr(a.species, b.species) || a.st.localeCompare(b.st);
        }
        if (sortField === "secondary") {
          return cmpStr(a.st, b.st) || a.species.localeCompare(b.species);
        }
        return (
          cmpNum(a.count, b.count) ||
          a.species.localeCompare(b.species) ||
          a.st.localeCompare(b.st)
        );
      }),
    };
  }

  if (activeTab === "speciesByState") {
    const getStateDisplay = (item: SpeciesStateDatum) =>
      item.isOutsideBrazil ? outsideBrazilLabel : item.state;

    const filtered = q
      ? speciesByState.filter(
          (item) =>
            normalizeText(item.species).includes(q) ||
            normalizeText(getStateDisplay(item)).includes(q) ||
            (item.uf ? normalizeText(item.uf).includes(q) : false),
        )
      : speciesByState;

    return {
      tab: "speciesByState",
      rows: [...filtered].sort((a, b) => {
        if (sortField === "primary") {
          return (
            cmpStr(a.species, b.species) ||
            getStateDisplay(a).localeCompare(getStateDisplay(b))
          );
        }
        if (sortField === "secondary") {
          return (
            cmpStr(getStateDisplay(a), getStateDisplay(b)) ||
            a.species.localeCompare(b.species)
          );
        }
        return (
          cmpNum(a.count, b.count) ||
          a.species.localeCompare(b.species) ||
          getStateDisplay(a).localeCompare(getStateDisplay(b))
        );
      }),
    };
  }

  const filtered = q
    ? plasmids.filter((item) => normalizeText(item.name).includes(q))
    : plasmids;
  return {
    tab: "plasmids",
    rows: [...filtered].sort((a, b) =>
      sortField === "primary"
        ? cmpStr(a.name, b.name)
        : cmpNum(a.count, b.count) || a.name.localeCompare(b.name),
    ),
  };
};

export const sliceCatalogPage = (
  result: SortedCatalogResult,
  start: number,
  end: number,
): SortedCatalogResult => {
  switch (result.tab) {
    case "species":
      return { tab: "species", rows: result.rows.slice(start, end) };
    case "genes":
      return { tab: "genes", rows: result.rows.slice(start, end) };
    case "mlst":
      return { tab: "mlst", rows: result.rows.slice(start, end) };
    case "plasmids":
      return { tab: "plasmids", rows: result.rows.slice(start, end) };
    case "speciesByState":
      return { tab: "speciesByState", rows: result.rows.slice(start, end) };
  }
};
