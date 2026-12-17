export type CatalogTab =
  | "species"
  | "samples"
  | "speciesByState"
  | "genes"
  | "mlst"
  | "plasmids";

export type SortField = "primary" | "secondary" | "count";
export type SampleSortField = "species" | "state" | "year" | "material" | "mlst";
export type SortDir = "asc" | "desc";

export interface DashboardCatalogLabels {
  title: string;
  description: string;
  searchPlaceholder: string;
  samplesSearchPlaceholder: string;
  clearSearch: string;
  noResults: string;
  tabs: Record<CatalogTab, string>;
  columns: {
    species: string;
    gene: string;
    resistanceClass: string;
    st: string;
    replicon: string;
    state: string;
    samples: string;
    year: string;
    material: string;
    carbapenemases: string;
    otherResistance: string;
    plasmids: string;
    none: string;
    percentage: string;
  };
  pagination: {
    showing: string;
    of: string;
    previous: string;
    next: string;
    page: string;
  };
}

export const normalizeText = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export const toPercent = (count: number, total: number): number =>
  total > 0 ? Math.round((count / total) * 100) : 0;
