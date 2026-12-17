import { findStateByName } from "../brazilStates";
import {
  normalizeGene,
  normalizeMlst,
  normalizePlasmid,
  normalizeSpecies,
} from "../geneNormalization";
import {
  OUTSIDE_BRAZIL_STATE,
  RESISTANCE_CLASSES,
  type DashboardSample,
  type DashboardSampleRow,
  type ResistanceClass,
} from "../types";

const OTHER_CLASSES: ResistanceClass[] = RESISTANCE_CLASSES.filter(
  (cls) => cls !== "carbapenemases",
);

const formatMlst = (raw: string | null): string | null => {
  const mlst = normalizeMlst(raw);
  if (!mlst) return null;
  if (mlst.toLowerCase() === "new st") return mlst;
  return /^ST/i.test(mlst) ? mlst.toUpperCase() : `ST${mlst}`;
};

export const buildSampleRows = (
  samples: DashboardSample[],
): DashboardSampleRow[] =>
  samples
    .map((sample) => {
      const stateTrimmed = sample.state.trim();
      const isOutsideBrazil = stateTrimmed === OUTSIDE_BRAZIL_STATE;
      const stateMeta =
        !isOutsideBrazil && stateTrimmed
          ? findStateByName(stateTrimmed)
          : undefined;

      const carbapenemases = Array.from(
        new Set(
          sample.carbapenemases
            .map((g) => normalizeGene(g).name)
            .filter(Boolean),
        ),
      );

      const seenOther = new Set<string>();
      const otherResistance: { gene: string; resistanceClass: ResistanceClass }[] = [];
      for (const cls of OTHER_CLASSES) {
        for (const rawGene of sample[cls]) {
          const { name } = normalizeGene(rawGene);
          const key = `${cls}::${name}`;
          if (!name || seenOther.has(key)) continue;
          seenOther.add(key);
          otherResistance.push({ gene: name, resistanceClass: cls });
        }
      }

      const plasmids = Array.from(
        new Set(sample.plasmids.map(normalizePlasmid).filter(Boolean)),
      );

      return {
        species: normalizeSpecies(sample.species) || sample.species.trim(),
        state: isOutsideBrazil
          ? OUTSIDE_BRAZIL_STATE
          : stateMeta?.name ?? stateTrimmed,
        uf: isOutsideBrazil ? null : stateMeta?.uf ?? null,
        isOutsideBrazil,
        year: sample.year,
        material: sample.material.trim(),
        mlst: formatMlst(sample.mlst),
        carbapenemases,
        otherResistance,
        plasmids,
      };
    })
    .sort(
      (a, b) =>
        b.year - a.year ||
        a.species.localeCompare(b.species) ||
        a.state.localeCompare(b.state),
    );
