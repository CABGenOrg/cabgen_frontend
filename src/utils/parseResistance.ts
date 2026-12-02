export type AmrClassKey =
  | "beta_lactam"
  | "aminoglycoside"
  | "quinolone_phenicol"
  | "mls"
  | "folate_pathway"
  | "fosfomycin"
  | "tetracycline"
  | "polymyxin"
  | "glycopeptide"
  | "oxazolidinone"
  | "other";

export type AmrAlertType = "carbapenemase" | "esbl";

export interface ParsedResistanceGene {
  raw: string;
  fullGene: string;
  gene: string;
  allele: string | null;
  drugs: string[];
  confidence: number | null;
  classKey: AmrClassKey;
  alert?: AmrAlertType;
}

export interface GroupedResistanceClass {
  classKey: AmrClassKey;
  genes: ParsedResistanceGene[];
}

export interface ParsedMutation {
  raw: string;
  gene: string;
  change: string | null;
  detail: string | null;
}

const DRUG_TO_CLASS: Record<string, AmrClassKey> = {
  "beta-lactam": "beta_lactam",
  carbapenem: "beta_lactam",
  cephalosporin: "beta_lactam",
  penicillin: "beta_lactam",
  aztreonam: "beta_lactam",
  streptomycin: "aminoglycoside",
  gentamicin: "aminoglycoside",
  amikacin: "aminoglycoside",
  kanamycin: "aminoglycoside",
  tobramycin: "aminoglycoside",
  spectinomycin: "aminoglycoside",
  neomycin: "aminoglycoside",
  quinolone: "quinolone_phenicol",
  fluoroquinolone: "quinolone_phenicol",
  ciprofloxacin: "quinolone_phenicol",
  phenicol: "quinolone_phenicol",
  chloramphenicol: "quinolone_phenicol",
  florfenicol: "quinolone_phenicol",
  erythromycin: "mls",
  azithromycin: "mls",
  clindamycin: "mls",
  "streptogramin b": "mls",
  "streptogramin a": "mls",
  spiramycin: "mls",
  telithromycin: "mls",
  tylosin: "mls",
  lincomycin: "mls",
  sulfonamide: "folate_pathway",
  trimethoprim: "folate_pathway",
  fosfomycin: "fosfomycin",
  tetracycline: "tetracycline",
  doxycycline: "tetracycline",
  minocycline: "tetracycline",
  tigecycline: "tetracycline",
  colistin: "polymyxin",
  polymyxin: "polymyxin",
  vancomycin: "glycopeptide",
  teicoplanin: "glycopeptide",
  linezolid: "oxazolidinone",
};

const CLASS_ORDER: AmrClassKey[] = [
  "beta_lactam",
  "aminoglycoside",
  "quinolone_phenicol",
  "mls",
  "folate_pathway",
  "fosfomycin",
  "tetracycline",
  "polymyxin",
  "glycopeptide",
  "oxazolidinone",
  "other",
];

const GENE_PREFIX_TO_CLASS: [RegExp, AmrClassKey][] = [
  [/^(bla|ampc|mec[ac])/, "beta_lactam"],
  [/^(aac|aph|ant|aad|arm|rmt)/, "aminoglycoside"],
  [/^(qnr|oqx|qep|cat|cml|flo|fex)/, "quinolone_phenicol"],
  [/^(erm|mph|msr|mef|lnu|lsa|vga|vat|ere)/, "mls"],
  [/^(sul|dfr)/, "folate_pathway"],
  [/^fos/, "fosfomycin"],
  [/^tet/, "tetracycline"],
  [/^mcr/, "polymyxin"],
  [/^van/, "glycopeptide"],
  [/^(cfr|optr|poxt)/, "oxazolidinone"],
];

const inferClassFromGene = (lowerGene: string): AmrClassKey | undefined =>
  GENE_PREFIX_TO_CLASS.find(([pattern]) => pattern.test(lowerGene))?.[1];

const detectAlert = (
  lowerGene: string,
  lowerDrugs: string,
): AmrAlertType | undefined =>
  lowerDrugs.includes("carbapenem") ||
  /^bla(ndm|kpc|vim|imp|oxa-48)/.test(lowerGene)
    ? "carbapenemase"
    : /^blactx-m/.test(lowerGene)
      ? "esbl"
      : undefined;

const ENTRY_REGEX =
  /^(\S+)(?:\s+\(resistance to ([^)]+)\))?\s*\(allele confidence:?\s+([\d.]+)%?\)/i;

const toResistanceEntries = (value: unknown): string[] => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.map((v) => String(v).trim()).filter(Boolean);
  }
  const str = String(value).trim();
  if (!str) return [];
  return str
    .split(/\),\s*(?=[A-Za-z0-9])|\r?\n/)
    .map((s) => {
      const clean = s.trim().replace(/,\s*$/, "");
      return clean.includes("(allele confidence") && !clean.endsWith(")")
        ? `${clean})`
        : clean;
    })
    .filter(Boolean);
};

export function toListEntries(value: unknown): string[] {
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
}

export function groupAcquiredResistance(value: unknown): GroupedResistanceClass[] {
  const entries = toResistanceEntries(value);

  const parsed: ParsedResistanceGene[] = entries.map((raw) => {
    const match = raw.match(ENTRY_REGEX);
    if (!match) {
      const lowerRaw = raw.toLowerCase();
      return {
        raw,
        fullGene: raw,
        gene: raw,
        allele: null,
        drugs: [],
        confidence: null,
        classKey: inferClassFromGene(lowerRaw) ?? "other",
        alert: detectAlert(lowerRaw, ""),
      };
    }

    const [, fullGene, drugsStr, confStr] = match;
    const parts = fullGene.split("_");
    const allele = parts.length > 1 ? parts.pop() ?? null : null;
    const gene = parts.join("_");
    const drugs = drugsStr
      ? drugsStr
          .split("/")
          .map((d) => d.trim())
          .filter(Boolean)
      : [];

    const lowerGene = gene.toLowerCase();
    const classKey =
      drugs
        .map((d) => DRUG_TO_CLASS[d.toLowerCase()])
        .find((k): k is AmrClassKey => Boolean(k)) ??
      inferClassFromGene(lowerGene) ??
      "other";

    const lowerDrugs = drugs.join(" ").toLowerCase();
    const alert = detectAlert(lowerGene, lowerDrugs);
    const parsedConf = Number.parseFloat(confStr);
    const confidence = Number.isNaN(parsedConf) ? null : parsedConf;

    return {
      raw,
      fullGene,
      gene,
      allele,
      drugs,
      confidence,
      classKey,
      alert,
    };
  });

  const grouped = new Map<AmrClassKey, ParsedResistanceGene[]>();
  for (const item of parsed) {
    const list = grouped.get(item.classKey) ?? [];
    list.push(item);
    grouped.set(item.classKey, list);
  }

  return CLASS_ORDER.filter((key) => grouped.has(key)).map((classKey) => ({
    classKey,
    genes: grouped.get(classKey)!,
  }));
}

export function parseMutationEntry(raw: string): ParsedMutation {
  const trimmed = raw.trim();
  const parenMatch = trimmed.match(/^([^(]+?)\s*\(([^)]+)\)\s*$/);
  const mainPart = parenMatch ? parenMatch[1].trim() : trimmed;
  const detail = parenMatch ? parenMatch[2].trim() : null;

  const colonIdx = mainPart.indexOf(":");
  if (colonIdx > 0 && colonIdx < mainPart.length - 1) {
    return {
      raw: trimmed,
      gene: mainPart.slice(0, colonIdx).trim(),
      change: mainPart.slice(colonIdx + 1).trim(),
      detail,
    };
  }

  const spaceParts = mainPart.split(/\s+/);
  if (spaceParts.length === 2) {
    return {
      raw: trimmed,
      gene: spaceParts[0],
      change: spaceParts[1],
      detail,
    };
  }

  return {
    raw: trimmed,
    gene: mainPart,
    change: null,
    detail,
  };
}
