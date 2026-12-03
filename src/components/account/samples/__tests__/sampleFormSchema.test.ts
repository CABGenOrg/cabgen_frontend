import { describe, expect, it } from "vitest";
import {
  createSampleSchema,
  buildSampleCreatePayload,
  buildSampleUpdatePayload,
  buildSampleInitialValues,
  type SampleFormData,
} from "../sampleFormSchema";

const REQUIRED = "Campo obrigatório";
const NETWORK_REQUIRED = "Rede obrigatória";

const validData: SampleFormData = {
  collection_date: "2026-01-15",
  run_number: "RUN-1",
  run_date: "2026-01-16",
  city: "city-1",
  origin_code: "ORIGIN-42",
  in_network: "yes",
  gender: null,
  date_of_birth: null,
  country_code: "BRA",
  origin_id: "origin-1",
  sample_source_id: "src-1",
  microorganism_id: "micro-1",
  sequencer_id: "seq-1",
  laboratory_id: "lab-1",
  health_service_id: "hs-1",
};

describe("createSampleSchema", () => {
  const schema = createSampleSchema(REQUIRED, NETWORK_REQUIRED);

  it("accepts valid data", () => {
    expect(schema.safeParse(validData).success).toBe(true);
  });

  it("rejects empty required fields with required message", () => {
    const result = schema.safeParse({
      ...validData,
      origin_code: "",
      city: "",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((i) => i.message);
      expect(messages).toContain(REQUIRED);
    }
  });

  it("rejects empty in_network with network message", () => {
    const result = schema.safeParse({ ...validData, in_network: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((i) => i.message);
      expect(messages).toContain(NETWORK_REQUIRED);
    }
  });
});

describe("buildSampleCreatePayload", () => {
  it("converts in_network 'yes' to boolean true", () => {
    const payload = buildSampleCreatePayload(validData);
    expect(payload.in_network).toBe(true);
  });

  it("converts in_network 'no' to boolean false", () => {
    const payload = buildSampleCreatePayload({ ...validData, in_network: "no" });
    expect(payload.in_network).toBe(false);
  });

  it("keeps other fields untouched", () => {
    const payload = buildSampleCreatePayload(validData);
    expect(payload.origin_code).toBe("ORIGIN-42");
    expect(payload.city).toBe("city-1");
    expect(payload.country_code).toBe("BRA");
  });
});

describe("buildSampleUpdatePayload", () => {
  it("returns null when nothing changed", () => {
    expect(buildSampleUpdatePayload(validData, { ...validData })).toBeNull();
  });

  it("returns only changed fields", () => {
    const payload = buildSampleUpdatePayload(validData, {
      ...validData,
      run_number: "RUN-2",
    });
    expect(payload).toEqual({ run_number: "RUN-2" });
  });

  it("converts in_network string to boolean when changed", () => {
    const payload = buildSampleUpdatePayload(validData, {
      ...validData,
      in_network: "no",
    });
    expect(payload).toEqual({ in_network: false });
  });
});

describe("buildSampleInitialValues", () => {
  it("returns undefined without initial sample", () => {
    expect(
      buildSampleInitialValues(undefined, emptyOptions(), emptySentinels()),
    ).toBeUndefined();
  });

  it("maps sample response to form values", () => {
    const initial = {
      collection_date: "2026-01-15T00:00:00Z",
      run_number: "RUN-1",
      run_date: "2026-01-16T00:00:00Z",
      city: "city-1",
      origin_code: "ORIGIN-42",
      in_network: true,
      gender: "Feminino",
      date_of_birth: null,
      country_code: "BRA",
      origin: "origin-1",
      sample_source: "src-1",
      microorganism: "micro-1",
      sequencer: "seq-1",
      laboratory: "lab-1",
      health_service: "hs-1",
    };

    const values = buildSampleInitialValues(
      initial as never,
      emptyOptions(),
      emptySentinels(),
    );

    expect(values?.origin_code).toBe("ORIGIN-42");
    expect(values?.in_network).toBe("yes");
    expect(values?.city).toBe("city-1");
    expect(values?.country_code).toBe("BRA");
    expect(values?.origin_id).toBe("origin-1");
  });

  it("maps in_network false to 'no'", () => {
    const values = buildSampleInitialValues(
      { in_network: false } as never,
      emptyOptions(),
      emptySentinels(),
    );
    expect(values?.in_network).toBe("no");
  });
});

function emptyOptions() {
  return {
    cityOptions: [],
    genderOptions: [],
    countryOptions: [],
    origins: [],
    sampleSources: [],
    microorganisms: [],
    sequencers: [],
    laboratoryOptions: [],
    healthServiceOptions: [],
  };
}

function emptySentinels() {
  return { seqOther: "Outro", labOther: "Outro", hsOther: "Outro" };
}
