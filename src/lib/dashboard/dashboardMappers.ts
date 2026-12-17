import { findStateByName } from "./brazilStates";
import {
  getGeneFamily,
  normalizeGene,
  normalizeMlst,
  normalizePlasmid,
  normalizeSpecies,
} from "./geneNormalization";
import {
  OUTSIDE_BRAZIL_STATE,
  RESISTANCE_CLASSES,
  type CarbapenemaseTrendDatum,
  type CoResistanceDatum,
  type CountDatum,
  type DashboardData,
  type DashboardSample,
  type GeneDatum,
  type MaterialDatum,
  type MlstDatum,
  type PlasmidDatum,
  type ResistanceClass,
  type ResistanceClassDatum,
  type SpeciesClassHeatmapRow,
  type StateDatum,
  type YearSpeciesDatum,
} from "./types";

const TOP_SPECIES_LIMIT = 5;
const TOP_HEATMAP_SPECIES = 8;
const TOP_GENES_LIMIT = 15;
const TOP_CARB_FAMILIES_LIMIT = 6;
const TOP_MLST_LIMIT = 12;
const TOP_PLASMIDS_LIMIT = 12;

export { getGeneFamily };

const toPercent = (count: number, total: number): number =>
  total > 0 ? Math.round((count / total) * 100) : 0;

const topEntry = (counts: Map<string, number>): string | null => {
  let bestKey: string | null = null;
  let bestVal = -1;
  for (const [key, val] of counts.entries()) {
    if (
      val > bestVal ||
      (val === bestVal && bestKey !== null && key.localeCompare(bestKey) < 0)
    ) {
      bestKey = key;
      bestVal = val;
    }
  }
  return bestKey;
};

type StateAccumulator = {
  ibgeCode: string;
  uf: string;
  name: string;
  region: string;
  count: number;
  carbapenemaseCount: number;
  speciesCounts: Map<string, number>;
  carbCounts: Map<string, number>;
  latSum: number;
  lonSum: number;
  coordCount: number;
  fallbackLat: number;
  fallbackLon: number;
};

export const buildDashboardData = (
  samples: DashboardSample[],
  othersLabel: string,
): DashboardData => {
  const totalSamples = samples.length;
  const speciesCounts = new Map<string, number>();
  const stateAccumulators = new Map<string, StateAccumulator>();
  const geneSet = new Set<string>();
  const stSet = new Set<string>();
  const plasmidSet = new Set<string>();
  const plasmidSampleCounts = new Map<string, number>();
  const yearSpeciesCounts = new Map<number, Map<string, number>>();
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
  const mlstPairCounts = new Map<
    string,
    { species: string; st: string; count: number }
  >();
  const materialStats = new Map<
    string,
    { count: number; carbapenemaseCount: number }
  >();

  let outsideBrazil = 0;
  let carbapenemasePositiveSamples = 0;
  let mdrSamples = 0;
  let coProducers = 0;
  let newStCount = 0;

  for (const sample of samples) {
    const species = normalizeSpecies(sample.species);
    if (species) {
      speciesCounts.set(species, (speciesCounts.get(species) ?? 0) + 1);
      const yearMap =
        yearSpeciesCounts.get(sample.year) ?? new Map<string, number>();
      yearMap.set(species, (yearMap.get(species) ?? 0) + 1);
      yearSpeciesCounts.set(sample.year, yearMap);
    } else if (!yearSpeciesCounts.has(sample.year)) {
      yearSpeciesCounts.set(sample.year, new Map<string, number>());
    }

    const sampleClasses = new Set<ResistanceClass>();
    const sampleGeneClassKeys = new Set<string>();
    const sampleCarbFamilies = new Set<string>();
    const sampleCarbGenes = new Set<string>();

    for (const cls of RESISTANCE_CLASSES) {
      const genesInClass = sample[cls];
      let hasValidInClass = false;
      for (const rawGene of genesInClass) {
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
          sampleCarbGenes.add(name);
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

    const hasCarbapenemase = sampleClasses.has("carbapenemases");
    if (hasCarbapenemase) carbapenemasePositiveSamples += 1;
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

    const stateTrimmed = sample.state.trim();
    if (stateTrimmed === OUTSIDE_BRAZIL_STATE) {
      outsideBrazil += 1;
    } else if (stateTrimmed) {
      const stateMeta = findStateByName(stateTrimmed);
      if (stateMeta) {
        const acc = stateAccumulators.get(stateMeta.ibgeCode) ?? {
          ibgeCode: stateMeta.ibgeCode,
          uf: stateMeta.uf,
          name: stateMeta.name,
          region: stateMeta.region,
          count: 0,
          carbapenemaseCount: 0,
          speciesCounts: new Map<string, number>(),
          carbCounts: new Map<string, number>(),
          latSum: 0,
          lonSum: 0,
          coordCount: 0,
          fallbackLat: stateMeta.lat,
          fallbackLon: stateMeta.lon,
        };
        acc.count += 1;
        if (hasCarbapenemase) acc.carbapenemaseCount += 1;
        if (species) {
          acc.speciesCounts.set(
            species,
            (acc.speciesCounts.get(species) ?? 0) + 1,
          );
        }
        for (const carb of sampleCarbGenes) {
          acc.carbCounts.set(carb, (acc.carbCounts.get(carb) ?? 0) + 1);
        }
        if (sample.latitude !== null && sample.longitude !== null) {
          acc.latSum += sample.latitude;
          acc.lonSum += sample.longitude;
          acc.coordCount += 1;
        }
        stateAccumulators.set(stateMeta.ibgeCode, acc);
      }
    }

    const mlst = normalizeMlst(sample.mlst);
    if (mlst) {
      if (mlst.toLowerCase() === "new st") {
        newStCount += 1;
      } else {
        stSet.add(mlst);
        if (species) {
          const stLabel = /^ST/i.test(mlst) ? mlst.toUpperCase() : `ST${mlst}`;
          const pairKey = `${species}::${stLabel}`;
          const existing = mlstPairCounts.get(pairKey) ?? {
            species,
            st: stLabel,
            count: 0,
          };
          existing.count += 1;
          mlstPairCounts.set(pairKey, existing);
        }
      }
    }

    const samplePlasmids = new Set<string>();
    for (const rawPlasmid of sample.plasmids) {
      const plasmid = normalizePlasmid(rawPlasmid);
      if (!plasmid) continue;
      plasmidSet.add(plasmid);
      samplePlasmids.add(plasmid);
    }
    for (const plasmid of samplePlasmids) {
      plasmidSampleCounts.set(
        plasmid,
        (plasmidSampleCounts.get(plasmid) ?? 0) + 1,
      );
    }

    const material = sample.material.trim();
    if (material) {
      const mStat = materialStats.get(material) ?? {
        count: 0,
        carbapenemaseCount: 0,
      };
      mStat.count += 1;
      if (hasCarbapenemase) mStat.carbapenemaseCount += 1;
      materialStats.set(material, mStat);
    }
  }

  const species: CountDatum[] = Array.from(speciesCounts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const topSpecies = species.slice(0, TOP_SPECIES_LIMIT).map((s) => s.name);
  const topSet = new Set(topSpecies);
  const hasOthers = species.length > TOP_SPECIES_LIMIT;
  const yearSeries = hasOthers ? [...topSpecies, othersLabel] : topSpecies;

  const samplesByYear: YearSpeciesDatum[] = Array.from(
    yearSpeciesCounts.entries(),
  )
    .sort(([a], [b]) => a - b)
    .map(([year, counts]) => {
      const row: YearSpeciesDatum = { year };
      for (const seriesName of yearSeries) {
        row[seriesName] = 0;
      }
      for (const [sp, count] of counts.entries()) {
        const key = topSet.has(sp) ? sp : othersLabel;
        row[key] = (row[key] ?? 0) + count;
      }
      return row;
    });

  const states: StateDatum[] = Array.from(stateAccumulators.values())
    .map((acc) => ({
      ibgeCode: acc.ibgeCode,
      uf: acc.uf,
      name: acc.name,
      region: acc.region,
      count: acc.count,
      carbapenemaseCount: acc.carbapenemaseCount,
      carbapenemasePct: toPercent(acc.carbapenemaseCount, acc.count),
      topSpecies: topEntry(acc.speciesCounts),
      topCarbapenemase: topEntry(acc.carbCounts),
      lat:
        acc.coordCount > 0 ? acc.latSum / acc.coordCount : acc.fallbackLat,
      lon:
        acc.coordCount > 0 ? acc.lonSum / acc.coordCount : acc.fallbackLon,
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const resistanceByClass: ResistanceClassDatum[] = RESISTANCE_CLASSES.map(
    (className) => {
      const count = classSampleCounts.get(className) ?? 0;
      return {
        className,
        count,
        percentage: toPercent(count, totalSamples),
      };
    },
  ).sort((a, b) => b.count - a.count);

  const allGenes: GeneDatum[] = Array.from(geneClassCounts.values())
    .sort((a, b) => b.count - a.count || a.gene.localeCompare(b.gene))
    .map((g) => ({
      ...g,
      percentage: toPercent(g.count, totalSamples),
    }));

  const topGenes = allGenes.slice(0, TOP_GENES_LIMIT);

  const speciesClassHeatmap: SpeciesClassHeatmapRow[] = species
    .slice(0, TOP_HEATMAP_SPECIES)
    .map((sp) => {
      const spClassMap =
        speciesClassCounts.get(sp.name) ?? new Map<ResistanceClass, number>();
      return {
        species: sp.name,
        total: sp.count,
        cells: RESISTANCE_CLASSES.map((resistanceClass) => {
          const positive = spClassMap.get(resistanceClass) ?? 0;
          return {
            resistanceClass,
            positive,
            percentage: toPercent(positive, sp.count),
          };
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
            for (const family of carbapenemaseFamilies) {
              row[family] = counts.get(family) ?? 0;
            }
            return row;
          });

  const coResistance: CoResistanceDatum[] =
    totalSamples === 0
      ? []
      : Array.from(coResistanceCounts.entries())
          .sort(([a], [b]) => a - b)
          .map(([classesCount, count]) => ({
            classesCount,
            count,
            percentage: toPercent(count, totalSamples),
          }));

  const allMlst: MlstDatum[] = Array.from(mlstPairCounts.values())
    .sort(
      (a, b) =>
        b.count - a.count ||
        a.species.localeCompare(b.species) ||
        a.st.localeCompare(b.st),
    )
    .map((item) => ({
      ...item,
      label: `${item.species} — ${item.st}`,
    }));

  const topMlst = allMlst.slice(0, TOP_MLST_LIMIT);

  const allPlasmids: PlasmidDatum[] = Array.from(plasmidSampleCounts.entries())
    .map(([name, count]) => ({
      name,
      count,
      percentage: toPercent(count, totalSamples),
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const topPlasmids: CountDatum[] = allPlasmids
    .slice(0, TOP_PLASMIDS_LIMIT)
    .map(({ name, count }) => ({ name, count }));

  const materials: MaterialDatum[] = Array.from(materialStats.entries())
    .map(([material, stat]) => ({
      material,
      count: stat.count,
      carbapenemaseCount: stat.carbapenemaseCount,
      carbapenemasePct: toPercent(stat.carbapenemaseCount, stat.count),
    }))
    .sort((a, b) => b.count - a.count || a.material.localeCompare(b.material));

  return {
    totals: {
      samples: totalSamples,
      species: species.length,
      states: states.length,
      genes: geneSet.size,
      sequenceTypes: stSet.size,
      plasmids: plasmidSet.size,
      carbapenemasePct: toPercent(carbapenemasePositiveSamples, totalSamples),
      mdrPct: toPercent(mdrSamples, totalSamples),
      coProducers,
      outsideBrazil,
      newStCount,
    },
    species,
    samplesByYear,
    yearSeries,
    states,
    resistanceByClass,
    topGenes,
    allGenes,
    speciesClassHeatmap,
    carbapenemasesByYear,
    carbapenemaseFamilies,
    coResistance,
    topMlst,
    allMlst,
    topPlasmids,
    allPlasmids,
    materials,
  };
};
