import {
  normalizeGene,
  normalizeMlst,
  normalizePlasmid,
  normalizeSpecies,
} from "../geneNormalization";
import type {
  CountDatum,
  DashboardSample,
  MaterialDatum,
  MlstDatum,
  PlasmidDatum,
  YearSpeciesDatum,
} from "../types";

const TOP_SPECIES_LIMIT = 5;

const toPercent = (count: number, total: number): number =>
  total > 0 ? Math.round((count / total) * 100) : 0;

export const buildTaxonomyMetrics = (
  samples: DashboardSample[],
  othersLabel: string,
): {
  species: CountDatum[];
  samplesByYear: YearSpeciesDatum[];
  yearSeries: string[];
  allMlst: MlstDatum[];
  allPlasmids: PlasmidDatum[];
  materials: MaterialDatum[];
  stCount: number;
  plasmidCount: number;
  newStCount: number;
} => {
  const totalSamples = samples.length;
  const speciesCounts = new Map<string, number>();
  const yearSpeciesCounts = new Map<number, Map<string, number>>();
  const stSet = new Set<string>();
  const plasmidSet = new Set<string>();
  const plasmidSampleCounts = new Map<string, number>();
  const mlstPairCounts = new Map<
    string,
    { species: string; st: string; count: number }
  >();
  const materialStats = new Map<
    string,
    { count: number; carbapenemaseCount: number }
  >();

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
      const hasCarb = sample.carbapenemases.some(
        (g) => normalizeGene(g).name.length > 0,
      );
      const mStat = materialStats.get(material) ?? {
        count: 0,
        carbapenemaseCount: 0,
      };
      mStat.count += 1;
      if (hasCarb) mStat.carbapenemaseCount += 1;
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
      for (const seriesName of yearSeries) row[seriesName] = 0;
      for (const [sp, count] of counts.entries()) {
        const key = topSet.has(sp) ? sp : othersLabel;
        row[key] = (row[key] ?? 0) + count;
      }
      return row;
    });

  const allMlst: MlstDatum[] = Array.from(mlstPairCounts.values())
    .sort(
      (a, b) =>
        b.count - a.count ||
        a.species.localeCompare(b.species) ||
        a.st.localeCompare(b.st),
    )
    .map((item) => ({ ...item, label: `${item.species} — ${item.st}` }));

  const allPlasmids: PlasmidDatum[] = Array.from(plasmidSampleCounts.entries())
    .map(([name, count]) => ({
      name,
      count,
      percentage: toPercent(count, totalSamples),
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const materials: MaterialDatum[] = Array.from(materialStats.entries())
    .map(([material, stat]) => ({
      material,
      count: stat.count,
      carbapenemaseCount: stat.carbapenemaseCount,
      carbapenemasePct: toPercent(stat.carbapenemaseCount, stat.count),
    }))
    .sort((a, b) => b.count - a.count || a.material.localeCompare(b.material));

  return {
    species,
    samplesByYear,
    yearSeries,
    allMlst,
    allPlasmids,
    materials,
    stCount: stSet.size,
    plasmidCount: plasmidSet.size,
    newStCount,
  };
};
