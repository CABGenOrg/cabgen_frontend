import { describe, expect, it } from "vitest";
import {
  buildSpeciesColorMap,
  generateDistinctColor,
  OTHERS_COLOR,
} from "../dashboardColors";

describe("dashboardColors", () => {
  it("generates distinct deterministic colors across 25+ indices", () => {
    const colors = Array.from({ length: 25 }, (_, i) =>
      generateDistinctColor(i, 28),
    );
    expect(new Set(colors).size).toBe(25);
    expect(generateDistinctColor(0, 28)).toBe(generateDistinctColor(0, 28));
  });

  it("maps species uniquely and assigns OTHERS_COLOR to othersLabel", () => {
    const species = Array.from({ length: 12 }, (_, i) => `Species ${i + 1}`);
    const map = buildSpeciesColorMap(species, "Outras");

    expect(map.get("Outras")).toBe(OTHERS_COLOR);
    const assigned = species.map((s) => map.get(s));
    expect(new Set(assigned).size).toBe(12);
    expect(assigned.every((c) => Boolean(c))).toBe(true);
  });
});
