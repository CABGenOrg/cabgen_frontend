import { describe, expect, it } from "vitest";
import { emptyToNull } from "../zodHelpers";

describe("emptyToNull", () => {
  it("transforms empty string to null", () => {
    expect(emptyToNull.parse("")).toBeNull();
  });

  it("keeps non-empty strings", () => {
    expect(emptyToNull.parse("hello")).toBe("hello");
  });

  it("passes null through", () => {
    expect(emptyToNull.parse(null)).toBeNull();
  });
});
