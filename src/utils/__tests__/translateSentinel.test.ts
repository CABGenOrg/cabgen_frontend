import { describe, expect, it } from "vitest";
import { translateSentinel } from "../translateSentinel";

describe("translateSentinel", () => {
  it("returns translated value when value matches sentinel", () => {
    expect(translateSentinel("N/A", "N/A", "Sem dados")).toBe("Sem dados");
  });

  it("returns original value when it does not match sentinel", () => {
    expect(translateSentinel("blaNDM-7", "N/A", "Sem dados")).toBe("blaNDM-7");
  });

  it("returns empty string for null or undefined", () => {
    expect(translateSentinel(null, "N/A", "Sem dados")).toBe("");
    expect(translateSentinel(undefined, "N/A", "Sem dados")).toBe("");
  });
});
