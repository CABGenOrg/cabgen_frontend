import { describe, expect, it } from "vitest";
import {
  BRAZIL_STATES,
  findStateByIbgeCode,
  findStateByName,
} from "../brazilStates";

describe("brazilStates", () => {
  it("contains all 27 Brazilian federative units", () => {
    expect(BRAZIL_STATES).toHaveLength(27);
  });

  it("finds states case- and accent-insensitively by full name or UF", () => {
    expect(findStateByName("Goiás")?.uf).toBe("GO");
    expect(findStateByName("goias")?.ibgeCode).toBe("52");
    expect(findStateByName("  paraná ")?.uf).toBe("PR");
    expect(findStateByName("rj")?.name).toBe("Rio de Janeiro");
    expect(findStateByName("Outro")).toBeUndefined();
  });

  it("finds states by IBGE code", () => {
    expect(findStateByIbgeCode("52")?.name).toBe("Goiás");
    expect(findStateByIbgeCode("33")?.uf).toBe("RJ");
    expect(findStateByIbgeCode("99")).toBeUndefined();
  });
});
