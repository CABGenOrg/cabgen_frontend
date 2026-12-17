export const normalizeSpecies = (raw: string): string =>
  raw
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\s+subsp\.?\s+.*$/i, "")
    .trim();

export const normalizeGene = (
  raw: string,
): { name: string; inexact: boolean } => {
  const trimmed = raw.trim();
  const inexact = trimmed.endsWith("*");
  const name = inexact ? trimmed.slice(0, -1).trim() : trimmed;
  return { name, inexact };
};

export const getGeneFamily = (gene: string): string => {
  const { name } = normalizeGene(gene);
  if (!name) return "";
  const oxaMatch = name.match(/^(OXA-\d+)/i);
  if (oxaMatch) return oxaMatch[1].toUpperCase();
  const dashIdx = name.indexOf("-");
  return dashIdx > 0 ? name.slice(0, dashIdx) : name;
};

export const normalizePlasmid = (raw: string): string => {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  const underscoreIdx = trimmed.indexOf("_");
  return underscoreIdx > 0 ? trimmed.slice(0, underscoreIdx) : trimmed;
};

export const normalizeMlst = (raw: string | null): string | null => {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || /^not available\b/i.test(trimmed)) return null;
  return trimmed;
};
