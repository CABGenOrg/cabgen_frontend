import { describe, expect, it } from "vitest";
import handleError from "../handleError";

describe("handleError", () => {
  it("returns error message from response data", () => {
    expect(handleError({ data: { error: "sampleNotFound" } })).toBe(
      "sampleNotFound",
    );
  });

  it("returns internalServer when data has no error field", () => {
    expect(handleError({ data: { message: "boom" } })).toBe("internalServer");
  });

  it("returns internalServer for malformed responses", () => {
    expect(handleError(null)).toBe("internalServer");
    expect(handleError({})).toBe("internalServer");
    expect(handleError("timeout")).toBe("internalServer");
  });
});
