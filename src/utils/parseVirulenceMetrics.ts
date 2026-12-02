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

const escapeRegExp = (str: string): string =>
  str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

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
    const escapedGene = escapeRegExp(cleanGene);
    const cleanDescription = description
      .replace(new RegExp(`^\\(\\(${escapedGene}\\)\\s*`, "i"), "")
      .replace(new RegExp(`^\\(${escapedGene}\\)\\s*`, "i"), "")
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

export interface GroupedVfdbGene {
  key: string;
  gene: string;
  locus: string;
  items: ParsedVfdbEntry[];
}

export interface GroupedVfdbCategory {
  category: string;
  vfcIds: string[];
  genes: GroupedVfdbGene[];
}

export function groupVfdbByCategory(
  entries: ParsedVfdbEntry[],
): GroupedVfdbCategory[] {
  const byCategory = new Map<string, ParsedVfdbEntry[]>();
  for (const entry of entries) {
    const cat = entry.category.trim();
    const list = byCategory.get(cat) ?? [];
    list.push(entry);
    byCategory.set(cat, list);
  }

  return Array.from(byCategory.entries())
    .map(([category, catEntries]) => {
      const vfcIds = Array.from(
        new Set(catEntries.map((e) => e.vfcId).filter(Boolean)),
      ).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

      const byGene = new Map<string, ParsedVfdbEntry[]>();
      for (const entry of catEntries) {
        const key = `${entry.gene || entry.raw}::${entry.locus || ""}`;
        const list = byGene.get(key) ?? [];
        list.push(entry);
        byGene.set(key, list);
      }

      const genes: GroupedVfdbGene[] = Array.from(byGene.entries())
        .sort(([a], [b]) =>
          a.localeCompare(b, undefined, {
            numeric: true,
            sensitivity: "base",
          }),
        )
        .map(([key, items]) => {
          const first = items[0];
          const seen = new Set<string>();
          const unique = items
            .filter((item) => {
              const sig = `${item.description}::${item.vfId}::${item.vfcId}::${item.organism}`;
              if (seen.has(sig)) return false;
              seen.add(sig);
              return true;
            })
            .sort((a, b) =>
              a.vfId.localeCompare(b.vfId, undefined, { numeric: true }),
            );
          return {
            key,
            gene: first.gene || first.raw,
            locus: first.locus,
            items: unique,
          };
        });

      return { category, vfcIds, genes };
    })
    .sort((a, b) => {
      if (!a.category && b.category) return 1;
      if (a.category && !b.category) return -1;
      return (
        b.genes.length - a.genes.length ||
        a.category.localeCompare(b.category, undefined, {
          sensitivity: "base",
        })
      );
    });
}
