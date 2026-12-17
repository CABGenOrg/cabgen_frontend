export const OUTSIDE_BRAZIL_STATE = "Outro";

export const RESISTANCE_CLASSES = [
  "carbapenemases",
  "oxa51_like",
  "fluoroquinolones",
  "sulfonamides",
  "aminoglycosides",
  "esbl",
] as const;

export type ResistanceClass = (typeof RESISTANCE_CLASSES)[number];

export type DashboardSample = {
  id: string;
  species: string;
  plasmids: string[];
  mlst: string | null;
  carbapenemases: string[];
  oxa51_like: string[];
  fluoroquinolones: string[];
  sulfonamides: string[];
  aminoglycosides: string[];
  esbl: string[];
  state: string;
  material: string;
  year: number;
  latitude: number | null;
  longitude: number | null;
};

export type CountDatum = { name: string; count: number };

export type YearSpeciesDatum = { year: number } & Record<string, number>;

export type StateDatum = {
  ibgeCode: string;
  uf: string;
  name: string;
  region: string;
  count: number;
  carbapenemaseCount: number;
  carbapenemasePct: number;
  topSpecies: string | null;
  topCarbapenemase: string | null;
  lat: number;
  lon: number;
};

export type ResistanceClassDatum = {
  className: ResistanceClass;
  count: number;
  percentage: number;
};

export type GeneDatum = {
  gene: string;
  resistanceClass: ResistanceClass;
  count: number;
  percentage: number;
};

export type SpeciesClassHeatmapCell = {
  resistanceClass: ResistanceClass;
  positive: number;
  percentage: number;
};

export type SpeciesClassHeatmapRow = {
  species: string;
  total: number;
  cells: SpeciesClassHeatmapCell[];
};

export type CarbapenemaseTrendDatum = { year: number } & Record<string, number>;

export type CoResistanceDatum = {
  classesCount: number;
  count: number;
  percentage: number;
};

export type MlstDatum = {
  species: string;
  st: string;
  label: string;
  count: number;
};

export type PlasmidDatum = {
  name: string;
  count: number;
  percentage: number;
};

export type DashboardScope = "all" | "brazil" | "outside";

export type DashboardSampleRow = {
  species: string;
  state: string;
  uf: string | null;
  isOutsideBrazil: boolean;
  year: number;
  material: string;
  mlst: string | null;
  carbapenemases: string[];
  otherResistance: { gene: string; resistanceClass: ResistanceClass }[];
  plasmids: string[];
};

export type SpeciesStateDatum = {
  species: string;
  state: string;
  uf: string | null;
  isOutsideBrazil: boolean;
  count: number;
  percentage: number;
};

export type MaterialDatum = {
  material: string;
  count: number;
  carbapenemaseCount: number;
  carbapenemasePct: number;
};

export type DashboardData = {
  totals: {
    samples: number;
    species: number;
    states: number;
    genes: number;
    sequenceTypes: number;
    plasmids: number;
    carbapenemasePct: number;
    mdrPct: number;
    coProducers: number;
    brazilSamples: number;
    outsideBrazil: number;
    newStCount: number;
  };
  species: CountDatum[];
  samplesByYear: YearSpeciesDatum[];
  yearSeries: string[];
  states: StateDatum[];
  speciesByState: SpeciesStateDatum[];
  resistanceByClass: ResistanceClassDatum[];
  topGenes: GeneDatum[];
  allGenes: GeneDatum[];
  speciesClassHeatmap: SpeciesClassHeatmapRow[];
  carbapenemasesByYear: CarbapenemaseTrendDatum[];
  carbapenemaseFamilies: string[];
  coResistance: CoResistanceDatum[];
  topMlst: MlstDatum[];
  allMlst: MlstDatum[];
  topPlasmids: CountDatum[];
  allPlasmids: PlasmidDatum[];
  materials: MaterialDatum[];
  sampleRows: DashboardSampleRow[];
};

export type DashboardScopedData = Record<DashboardScope, DashboardData> & {
  byState: Record<string, DashboardData>;
};
