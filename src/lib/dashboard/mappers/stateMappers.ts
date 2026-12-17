import { findStateByName } from "../brazilStates";
import { normalizeGene, normalizeSpecies } from "../geneNormalization";
import {
  OUTSIDE_BRAZIL_STATE,
  type DashboardSample,
  type SpeciesStateDatum,
  type StateDatum,
} from "../types";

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

export const buildStateMetrics = (
  samples: DashboardSample[],
): {
  states: StateDatum[];
  outsideBrazil: number;
  brazilSamples: number;
  speciesByState: SpeciesStateDatum[];
} => {
  const totalSamples = samples.length;
  const stateAccumulators = new Map<string, StateAccumulator>();
  const speciesStateMap = new Map<
    string,
    {
      species: string;
      state: string;
      uf: string | null;
      isOutsideBrazil: boolean;
      count: number;
    }
  >();

  let outsideBrazil = 0;
  let brazilSamples = 0;

  for (const sample of samples) {
    const species = normalizeSpecies(sample.species);
    const stateTrimmed = sample.state.trim();
    const isOutside = stateTrimmed === OUTSIDE_BRAZIL_STATE;

    if (isOutside) {
      outsideBrazil += 1;
      if (species) {
        const key = `${species}::${OUTSIDE_BRAZIL_STATE}`;
        const existing = speciesStateMap.get(key) ?? {
          species,
          state: OUTSIDE_BRAZIL_STATE,
          uf: null,
          isOutsideBrazil: true,
          count: 0,
        };
        existing.count += 1;
        speciesStateMap.set(key, existing);
      }
      continue;
    }

    brazilSamples += 1;
    const stateMeta = stateTrimmed ? findStateByName(stateTrimmed) : undefined;

    if (species && stateTrimmed) {
      const displayState = stateMeta?.name ?? stateTrimmed;
      const uf = stateMeta?.uf ?? null;
      const key = `${species}::${displayState}`;
      const existing = speciesStateMap.get(key) ?? {
        species,
        state: displayState,
        uf,
        isOutsideBrazil: false,
        count: 0,
      };
      existing.count += 1;
      speciesStateMap.set(key, existing);
    }

    if (!stateMeta) continue;

    const sampleCarbGenes = new Set<string>();
    for (const rawGene of sample.carbapenemases) {
      const { name } = normalizeGene(rawGene);
      if (name) sampleCarbGenes.add(name);
    }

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
    if (sampleCarbGenes.size > 0) acc.carbapenemaseCount += 1;
    if (species) {
      acc.speciesCounts.set(species, (acc.speciesCounts.get(species) ?? 0) + 1);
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
      lat: acc.coordCount > 0 ? acc.latSum / acc.coordCount : acc.fallbackLat,
      lon: acc.coordCount > 0 ? acc.lonSum / acc.coordCount : acc.fallbackLon,
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const speciesByState: SpeciesStateDatum[] = Array.from(
    speciesStateMap.values(),
  )
    .map((item) => ({
      ...item,
      percentage: toPercent(item.count, totalSamples),
    }))
    .sort(
      (a, b) =>
        b.count - a.count ||
        a.species.localeCompare(b.species) ||
        a.state.localeCompare(b.state),
    );

  return { states, outsideBrazil, brazilSamples, speciesByState };
};
