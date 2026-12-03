import { describe, expect, it } from "vitest";
import { formatApiError } from "../formatApiError";

const errorsDict = { internalServer: "Erro interno do servidor" };

describe("formatApiError", () => {
  it("returns undefined for null or undefined", () => {
    expect(formatApiError(undefined, errorsDict)).toBeUndefined();
    expect(formatApiError(null, errorsDict)).toBeUndefined();
  });

  it("translates internalServer sentinel from dict", () => {
    expect(formatApiError("internalServer", errorsDict)).toBe(
      "Erro interno do servidor",
    );
  });

  it("falls back to raw sentinel when dict misses it", () => {
    expect(formatApiError("internalServer", {})).toBe("internalServer");
  });

  it("returns other values as string", () => {
    expect(formatApiError("sampleNotFound", errorsDict)).toBe("sampleNotFound");
    expect(formatApiError(42, errorsDict)).toBe("42");
  });
});
