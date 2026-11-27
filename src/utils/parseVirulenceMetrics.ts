export {
  groupAcquiredResistance,
  toListEntries,
  parseMutationEntry,
} from "./parseResistance";
export type {
  AmrClassKey,
  ParsedResistanceGene,
  GroupedResistanceClass,
  AmrAlertType,
  ParsedMutation,
} from "./parseResistance";

export interface ParsedPlasmid {
  raw: string;
  name: string;
  identity: number | null;
  coverage: number | null;
  database: string | null;
}

export interface ParsedVfdbEntry {
  raw: string;
  locus: string;
  gene: string;
  description: string;
  vfId: string;
  category: string;
  vfcId: string;
  organism: string;
}

const toStringList = (value: unknown): string[] => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.map((v) => String(v).trim()).filter(Boolean);
  }
  const str = String(value).trim();
  if (!str) return [];
  return str
    .split(/\s*[,;\r\n]+\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
};

const PLASMID_REGEX =
  /^(.+?)\s+\(IDENTITY:\s*([\d.]+)\s*COVERAGE:\s*([\d.]+)\s*DATABASE:\s*([^)]+)\)/i;

export function parsePlasmids(value: unknown): ParsedPlasmid[] {
  return toStringList(value).map((raw) => {
    const match = raw.match(PLASMID_REGEX);
    if (!match) {
      return {
        raw,
        name: raw,
        identity: null,
        coverage: null,
        database: null,
      };
    }
    const [, name, identityStr, coverageStr, database] = match;
    return {
      raw,
      name: name.trim(),
      identity: Number.parseFloat(identityStr),
      coverage: Number.parseFloat(coverageStr),
      database: database.trim(),
    };
  });
}

const VFDB_REGEX = /^([^:]+):\s*([^\[]+?)\s*\[([^\]]+)\]\s*\[([^\]]+)\]/;
const VFDB_DETAIL_REGEX =
  /^([^)]+?)\s*\((VF\d+)\)\s*-\s*([^(]+?)\s*\((VFC\d+)\)$/;

export function parseVfdb(value: unknown): ParsedVfdbEntry[] {
  return toStringList(value).map((raw) => {
    const match = raw.match(VFDB_REGEX);
    if (!match) {
      return {
        raw,
        locus: "",
        gene: raw,
        description: "",
        vfId: "",
        category: "",
        vfcId: "",
        organism: "",
      };
    }
    const [, locus, geneAndDesc, detailBlock, organismBlock] = match;
    const locusClean = locus.trim();
    const organism = organismBlock.trim();

    const detailMatch = detailBlock.trim().match(VFDB_DETAIL_REGEX);
    if (!detailMatch) {
      return {
        raw,
        locus: locusClean,
        gene: geneAndDesc.trim(),
        description: detailBlock.trim(),
        vfId: "",
        category: "",
        vfcId: "",
        organism,
      };
    }

    const [, gene, vfId, category, vfcId] = detailMatch;
    const descMatch = geneAndDesc.trim().match(/^([^(]+?)\s*\(([^)]+)\)\s*(.+)$/);
    const description = descMatch ? descMatch[3].trim() : geneAndDesc.trim();

    return {
      raw,
      locus: locusClean,
      gene: gene.trim(),
      description,
      vfId,
      category: category.trim(),
      vfcId,
      organism,
    };
  });
}
