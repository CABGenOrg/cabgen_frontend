import type { ResistanceClass } from "./types";

export const OTHERS_COLOR = "#64748B";

export const CLASS_COLORS: Record<ResistanceClass, string> = {
  carbapenemases: "#E11D48",
  oxa51_like: "#EA580C",
  esbl: "#D97706",
  aminoglycosides: "#059669",
  fluoroquinolones: "#0284C7",
  sulfonamides: "#7C3AED",
};

export const CO_RESISTANCE_COLORS = [
  "#64748B",
  "#0284C7",
  "#0D9488",
  "#D97706",
  "#EA580C",
  "#E11D48",
  "#9F1239",
];

const SPECIES_BASE_COLORS = [
  "#0D9488",
  "#2563EB",
  "#D97706",
  "#7C3AED",
  "#E11D48",
  "#059669",
  "#0284C7",
  "#C026D3",
];

const GOLDEN_ANGLE = 137.508;

export const generateDistinctColor = (
  index: number,
  startHue = 170,
): string => {
  const hue = Math.round((startHue + index * GOLDEN_ANGLE) % 360);
  const saturation = 68 + (index % 3) * 6;
  const lightness = 44 + (index % 2) * 8;
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
};

export const buildSpeciesColorMap = (
  speciesNames: string[],
  othersLabel?: string,
): Map<string, string> => {
  const map = new Map<string, string>();
  let idx = 0;
  for (const name of speciesNames) {
    if (map.has(name)) continue;
    if (othersLabel && name === othersLabel) {
      map.set(name, OTHERS_COLOR);
      continue;
    }
    const color =
      idx < SPECIES_BASE_COLORS.length
        ? SPECIES_BASE_COLORS[idx]
        : generateDistinctColor(idx - SPECIES_BASE_COLORS.length, 25);
    map.set(name, color);
    idx += 1;
  }
  if (othersLabel && !map.has(othersLabel)) {
    map.set(othersLabel, OTHERS_COLOR);
  }
  return map;
};
