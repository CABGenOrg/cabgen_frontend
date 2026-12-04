import { describe, expect, it } from "vitest";
import { getChangedFields } from "../getChangedFields";

describe("getChangedFields", () => {
  it("returns only changed keys", () => {
    const initial = { name: "Ana", email: "ana@x.com", age: 30 };
    const current = { name: "Ana Maria", email: "ana@x.com", age: 30 };

    expect(getChangedFields(initial, current)).toEqual({ name: "Ana Maria" });
  });

  it("returns empty object when nothing changed", () => {
    const initial = { a: 1, b: "two" };
    const current = { a: 1, b: "two" };

    expect(getChangedFields(initial, current)).toEqual({});
  });

  it("ignores keys with undefined current value", () => {
    const initial = { name: "Ana" };
    const current = { name: undefined } as unknown as { name: string };

    expect(getChangedFields(initial, current)).toEqual({});
  });

  it("includes keys changed to falsy values like false or 0", () => {
    const initial = { active: true, count: 5 };
    const current = { active: false, count: 0 };

    expect(getChangedFields(initial, current)).toEqual({
      active: false,
      count: 0,
    });
  });

  it("handles empty objects", () => {
    expect(getChangedFields({}, {})).toEqual({});
  });

  it("treats nested objects with same content as unchanged", () => {
    const initial = { names: { pt: "Água", en: "Water" }, active: true };
    const current = { names: { pt: "Água", en: "Water" }, active: true };

    expect(getChangedFields(initial, current)).toEqual({});
  });

  it("flags only the changed nested object", () => {
    const initial = { names: { pt: "Água" }, groups: { pt: "Grupo" } };
    const current = { names: { pt: "Água tratada" }, groups: { pt: "Grupo" } };

    expect(getChangedFields(initial, current)).toEqual({
      names: { pt: "Água tratada" },
    });
  });

  it("treats nested objects with different undefined keys as changed", () => {
    const initial = { meta: { x: undefined } as Record<string, unknown> };
    const current = { meta: { y: undefined } as Record<string, unknown> };

    expect(getChangedFields(initial, current)).toEqual({
      meta: { y: undefined },
    });
  });
});
