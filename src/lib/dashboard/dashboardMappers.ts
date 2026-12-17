import { findStateByName } from "./brazilStates";
import { getGeneFamily } from "./geneNormalization";
import { buildResistanceMetrics } from "./mappers/resistanceMappers";
import { buildSampleRows } from "./mappers/sampleRowMapper";
import { buildStateMetrics } from "./mappers/stateMappers";
import { buildTaxonomyMetrics } from "./mappers/taxonomyMappers";
import {
  OUTSIDE_BRAZIL_STATE,
  type DashboardData,
  type DashboardSample,
  type DashboardScopedData,
} from "./types";

const TOP_MLST_LIMIT = 12;
const TOP_PLASMIDS_LIMIT = 12;

export { getGeneFamily };

export const buildDashboardData = (
  samples: DashboardSample[],
  othersLabel: string,
): DashboardData => {
  const taxonomy = buildTaxonomyMetrics(samples, othersLabel);
  const stateMetrics = buildStateMetrics(samples);
  const resistanceMetrics = buildResistanceMetrics(samples, taxonomy.species);

  return {
    totals: {
      samples: samples.length,
      species: taxonomy.species.length,
      states: stateMetrics.states.length,
      genes: resistanceMetrics.geneCount,
      sequenceTypes: taxonomy.stCount,
      plasmids: taxonomy.plasmidCount,
      carbapenemasePct: resistanceMetrics.carbapenemasePct,
      mdrPct: resistanceMetrics.mdrPct,
      coProducers: resistanceMetrics.coProducers,
      brazilSamples: stateMetrics.brazilSamples,
      outsideBrazil: stateMetrics.outsideBrazil,
      newStCount: taxonomy.newStCount,
    },
    species: taxonomy.species,
    samplesByYear: taxonomy.samplesByYear,
    yearSeries: taxonomy.yearSeries,
    states: stateMetrics.states,
    speciesByState: stateMetrics.speciesByState,
    resistanceByClass: resistanceMetrics.resistanceByClass,
    topGenes: resistanceMetrics.topGenes,
    allGenes: resistanceMetrics.allGenes,
    speciesClassHeatmap: resistanceMetrics.speciesClassHeatmap,
    carbapenemasesByYear: resistanceMetrics.carbapenemasesByYear,
    carbapenemaseFamilies: resistanceMetrics.carbapenemaseFamilies,
    coResistance: resistanceMetrics.coResistance,
    topMlst: taxonomy.allMlst.slice(0, TOP_MLST_LIMIT),
    allMlst: taxonomy.allMlst,
    topPlasmids: taxonomy.allPlasmids
      .slice(0, TOP_PLASMIDS_LIMIT)
      .map(({ name, count }) => ({ name, count })),
    allPlasmids: taxonomy.allPlasmids,
    materials: taxonomy.materials,
    sampleRows: buildSampleRows(samples),
  };
};

export const buildScopedDashboardData = (
  samples: DashboardSample[],
  othersLabel: string,
): DashboardScopedData => {
  const brazilSamples = samples.filter(
    (s) => s.state.trim() !== OUTSIDE_BRAZIL_STATE,
  );
  const outsideSamples = samples.filter(
    (s) => s.state.trim() === OUTSIDE_BRAZIL_STATE,
  );

  const groupedByState = new Map<string, DashboardSample[]>();
  for (const sample of brazilSamples) {
    const meta = findStateByName(sample.state);
    if (!meta) continue;
    const list = groupedByState.get(meta.ibgeCode) ?? [];
    list.push(sample);
    groupedByState.set(meta.ibgeCode, list);
  }

  const byState: Record<string, DashboardData> = {};
  for (const [code, list] of groupedByState.entries()) {
    byState[code] = buildDashboardData(list, othersLabel);
  }

  return {
    all: buildDashboardData(samples, othersLabel),
    brazil: buildDashboardData(brazilSamples, othersLabel),
    outside: buildDashboardData(outsideSamples, othersLabel),
    byState,
  };
};
