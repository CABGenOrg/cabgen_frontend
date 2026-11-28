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

const VFDB_NEW_REGEX =
  /^(.+?)\s+Locus:\s*(\S+)\s+(.+?)\s*\[([^\]]+)\]\s*\[([^\]]+)\]/;
const VFDB_OLD_REGEX = /^([^:]+):\s*(.+?)\s*\[([^\]]+)\]\s*\[([^\]]+)\]/;
const VFDB_DETAIL_REGEX =
  /^(.+?)\s*\((VF\d+)\)\s*-\s*(.+?)\s*\((VFC\d+)\)$/;

export function parseVfdb(value: unknown): ParsedVfdbEntry[] {
  return toStringList(value).map((raw) => {
    let locus = "";
    let gene = "";
    let description = "";
    let detailBlock = "";
    let organism = "";

    const newMatch = raw.match(VFDB_NEW_REGEX);
    const oldMatch = newMatch ? null : raw.match(VFDB_OLD_REGEX);

    if (newMatch) {
      [, gene, locus, description, detailBlock, organism] = newMatch;
    } else if (oldMatch) {
      const [, locusRaw, geneAndDesc, block, organismRaw] = oldMatch;
      locus = locusRaw.trim();
      description = geneAndDesc.trim();
      detailBlock = block.trim();
      organism = organismRaw.trim();
      const spaceIdx = description.indexOf(" ");
      gene = spaceIdx > 0 ? description.slice(0, spaceIdx).trim() : description;
      if (description.startsWith(gene) && description.length > gene.length) {
        description = description.slice(gene.length).trim();
      }
    } else {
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

    const cleanGene = gene.trim();
    const cleanDescription = description
      .replace(new RegExp(`^\\(\\(${cleanGene}\\)\\s*`, "i"), "")
      .replace(new RegExp(`^\\(${cleanGene}\\)\\s*`, "i"), "")
      .trim();

    const detailMatch = detailBlock.match(VFDB_DETAIL_REGEX);
    if (!detailMatch) {
      return {
        raw,
        locus: locus.trim(),
        gene: cleanGene,
        description: cleanDescription,
        vfId: "",
        category: "",
        vfcId: "",
        organism: organism.trim(),
      };
    }

    const [, detailGene, vfId, category, vfcId] = detailMatch;
    return {
      raw,
      locus: locus.trim(),
      gene: cleanGene || detailGene.trim(),
      description: cleanDescription,
      vfId,
      category: category.trim(),
      vfcId,
      organism: organism.trim(),
    };
  });
}
