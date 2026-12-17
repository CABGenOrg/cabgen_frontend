import {
  getGeneFamily,
  normalizeGene,
  normalizeSpecies,
} from "../geneNormalization";
import {
  RESISTANCE_CLASSES,
  type CarbapenemaseTrendDatum,
  type CoResistanceDatum,
  type CountDatum,
  type DashboardSample,
  type GeneDatum,
  type ResistanceClass,
  type ResistanceClassDatum,
  type SpeciesClassHeatmapRow,
} from "../types";

const TOP_HEATMAP_SPECIES = 8;
const TOP_GENES_LIMIT = 15;
const TOP_CARB_FAMILIES_LIMIT = 6;

const toPercent = (count: number, total: number): number =>
  total > 0 ? Math.round((count / total) * 100) : 0;

export const buildResistanceMetrics = (
  samples: DashboardSample[],
  speciesRanking: CountDatum[],
): {
  geneCount: number;
  carbapenemasePct: number;
  mdrPct: number;
  coProducers: number;
  resistanceByClass: ResistanceClassDatum[];
  allGenes: GeneDatum[];
  topGenes: GeneDatum[];
  speciesClassHeatmap: SpeciesClassHeatmapRow[];
  carbapenemaseFamilies: string[];
  carbapenemasesByYear: CarbapenemaseTrendDatum[];
  coResistance: CoResistanceDatum[];
} => {
  const totalSamples = samples.length;
  const geneSet = new Set<string>();
  const classSampleCounts = new Map<ResistanceClass, number>(
    RESISTANCE_CLASSES.map((cls) => [cls, 0]),
  );
  const geneClassCounts = new Map<
    string,
    { gene: string; resistanceClass: ResistanceClass; count: number }
  >();
  const speciesClassCounts = new Map<string, Map<ResistanceClass, number>>();
  const carbYearFamilyCounts = new Map<number, Map<string, number>>();
  const carbFamilyTotals = new Map<string, number>();
  const coResistanceCounts = new Map<number, number>(
    Array.from({ length: RESISTANCE_CLASSES.length + 1 }, (_, i) => [i, 0]),
  );

  let carbapenemasePositiveSamples = 0;
  let mdrSamples = 0;
  let coProducers = 0;

  for (const sample of samples) {
    const species = normalizeSpecies(sample.species);
    const sampleClasses = new Set<ResistanceClass>();
    const sampleGeneClassKeys = new Set<string>();
    const sampleCarbFamilies = new Set<string>();

    for (const cls of RESISTANCE_CLASSES) {
      let hasValidInClass = false;
      for (const rawGene of sample[cls]) {
        const { name } = normalizeGene(rawGene);
        if (!name) continue;
        hasValidInClass = true;
        geneSet.add(name);

        const gcKey = `${cls}::${name}`;
        if (!sampleGeneClassKeys.has(gcKey)) {
          sampleGeneClassKeys.add(gcKey);
          const existing = geneClassCounts.get(gcKey) ?? {
            gene: name,
            resistanceClass: cls,
            count: 0,
          };
          existing.count += 1;
          geneClassCounts.set(gcKey, existing);
        }

        if (cls === "carbapenemases") {
          const family = getGeneFamily(name);
          if (family) sampleCarbFamilies.add(family);
        }
      }
      if (hasValidInClass) {
        sampleClasses.add(cls);
        classSampleCounts.set(cls, (classSampleCounts.get(cls) ?? 0) + 1);
      }
    }

    if (species) {
      const spClassMap =
        speciesClassCounts.get(species) ?? new Map<ResistanceClass, number>();
      for (const cls of sampleClasses) {
        spClassMap.set(cls, (spClassMap.get(cls) ?? 0) + 1);
      }
      speciesClassCounts.set(species, spClassMap);
    }

    if (sampleClasses.has("carbapenemases")) carbapenemasePositiveSamples += 1;
    if (sampleCarbFamilies.size >= 2) coProducers += 1;

    if (sampleCarbFamilies.size > 0) {
      const yearCarbMap =
        carbYearFamilyCounts.get(sample.year) ?? new Map<string, number>();
      for (const family of sampleCarbFamilies) {
        yearCarbMap.set(family, (yearCarbMap.get(family) ?? 0) + 1);
        carbFamilyTotals.set(family, (carbFamilyTotals.get(family) ?? 0) + 1);
      }
      carbYearFamilyCounts.set(sample.year, yearCarbMap);
    } else if (!carbYearFamilyCounts.has(sample.year)) {
      carbYearFamilyCounts.set(sample.year, new Map<string, number>());
    }

    const numClasses = sampleClasses.size;
    if (numClasses >= 3) mdrSamples += 1;
    coResistanceCounts.set(
      numClasses,
      (coResistanceCounts.get(numClasses) ?? 0) + 1,
    );
  }

  const resistanceByClass: ResistanceClassDatum[] = RESISTANCE_CLASSES.map(
    (className) => {
      const count = classSampleCounts.get(className) ?? 0;
      return { className, count, percentage: toPercent(count, totalSamples) };
    },
  ).sort((a, b) => b.count - a.count);

  const allGenes: GeneDatum[] = Array.from(geneClassCounts.values())
    .sort((a, b) => b.count - a.count || a.gene.localeCompare(b.gene))
    .map((g) => ({ ...g, percentage: toPercent(g.count, totalSamples) }));

  const speciesClassHeatmap: SpeciesClassHeatmapRow[] = speciesRanking
    .slice(0, TOP_HEATMAP_SPECIES)
    .map((sp) => {
      const spClassMap = speciesClassCounts.get(sp.name);
      return {
        species: sp.name,
        total: sp.count,
        cells: RESISTANCE_CLASSES.map((resistanceClass) => {
          const positive = spClassMap?.get(resistanceClass) ?? 0;
          return { resistanceClass, positive, percentage: toPercent(positive, sp.count) };
        }),
      };
    });

  const carbapenemaseFamilies = Array.from(carbFamilyTotals.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, TOP_CARB_FAMILIES_LIMIT)
    .map(([family]) => family);

  const carbapenemasesByYear: CarbapenemaseTrendDatum[] =
    carbapenemaseFamilies.length === 0
      ? []
      : Array.from(carbYearFamilyCounts.entries())
          .sort(([a], [b]) => a - b)
          .map(([year, counts]) => {
            const row: CarbapenemaseTrendDatum = { year };
            for (const family of carbapenemaseFamilies) row[family] = counts.get(family) ?? 0;
            return row;
          });

  const coResistance: CoResistanceDatum[] =
    totalSamples === 0
      ? []
      : Array.from(coResistanceCounts.entries())
          .sort(([a], [b]) => a - b)
          .map(([classesCount, count]) => ({ classesCount, count, percentage: toPercent(count, totalSamples) }));

  return {
    geneCount: geneSet.size,
    carbapenemasePct: toPercent(carbapenemasePositiveSamples, totalSamples),
    mdrPct: toPercent(mdrSamples, totalSamples),
    coProducers,
    resistanceByClass,
    allGenes,
    topGenes: allGenes.slice(0, TOP_GENES_LIMIT),
    speciesClassHeatmap,
    carbapenemaseFamilies,
    carbapenemasesByYear,
    coResistance,
  };
};
