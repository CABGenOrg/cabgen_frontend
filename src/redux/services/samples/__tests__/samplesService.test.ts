import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/redux/store/store";
import { samplesService } from "../samplesService";
import { SAMPLES_ENDPOINTS } from "../samplesEndpoints";

const fetchMock = vi.fn();

// RTK Query calls fetch with a single Request object
const lastRequest = () => fetchMock.mock.calls[0][0] as Request;

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const blobResponse = () => new Response("template-bytes");

// fresh store per test: RTK Query caches by endpoint+args
const makeTestStore = () => makeStore("http://api.test");

const endpoints = samplesService.endpoints;

const sample = {
  id: "s1",
  origin_code: "EC",
  run_number: "1",
  city: "Quito",
};

const sampleInput = {
  origin_code: "EC",
  collection_date: new Date("2026-01-01"),
  run_number: "1",
  run_date: new Date("2026-01-02"),
  city: "Quito",
  in_network: true,
  country_code: "EC",
  origin: "o1",
  sample_source: "ss1",
  microorganism: "m1",
  sequencer: "q1",
  laboratory: "l1",
  health_service: "h1",
};

describe("samplesService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getSamples lists without query string when no input or page", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { data: [sample], total_pages: 2 }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.getSamples.initiate({ lang: "en" }),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${SAMPLES_ENDPOINTS.DEFAULT}`,
    );
    expect(result.data).toEqual({ data: [sample], total_pages: 2 });
  });

  it("getSamples builds the input and page query string", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [sample] }));

    const result = await makeTestStore().dispatch(
      endpoints.getSamples.initiate({ input: "ec-001", lang: "en", page: 3 }),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${SAMPLES_ENDPOINTS.DEFAULT}?input=ec-001&page=3`,
    );
    // total_pages falls back to 1 when the API omits it
    expect(result.data?.total_pages).toBe(1);
  });

  it("getSamples maps the error body through handleError", async () => {
    fetchMock.mockResolvedValue(jsonResponse(400, { error: "no samples" }));

    const result = await makeTestStore().dispatch(
      endpoints.getSamples.initiate({ lang: "en" }),
    );

    expect(result.error).toBe("no samples");
  });

  it("getSampleByID unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: sample }));

    const result = await makeTestStore().dispatch(
      endpoints.getSampleByID.initiate("s1"),
    );

    expect(result.data).toEqual(sample);
    expect(lastRequest().url).toBe(
      `http://api.test${SAMPLES_ENDPOINTS.DEFAULT}/s1`,
    );
  });

  it("createSample posts the input and returns the message", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { message: "sample created" }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.createSample.initiate(sampleInput),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${SAMPLES_ENDPOINTS.DEFAULT}`);
    expect(req.method).toBe("POST");
    // dates serialize to ISO strings inside JSON
    expect(await req.clone().text()).toBe(JSON.stringify(sampleInput));
    expect(result.data).toBe("sample created");
  });

  it("updateSample sends a PUT with the JSON body and unwraps data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: sample }));

    const result = await makeTestStore().dispatch(
      endpoints.updateSample.initiate({ id: "s1", data: { city: "Cuenca" } }),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${SAMPLES_ENDPOINTS.DEFAULT}/s1`);
    expect(req.method).toBe("PUT");
    expect(JSON.parse(await req.clone().text())).toEqual({ city: "Cuenca" });
    expect(result.data).toEqual(sample);
  });

  it("createSamplesFromTable posts FormData as multipart without a manual Content-Type", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { message: "samples imported" }),
    );

    const fd = new FormData();
    fd.append("table", "csv,rows");

    const result = await makeTestStore().dispatch(
      endpoints.createSamplesFromTable.initiate(fd),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${SAMPLES_ENDPOINTS.TABLE}`);
    expect(req.method).toBe("POST");
    // the service passes FormData through untouched: undici adds the
    // multipart boundary itself, so no manual application/json header
    expect(req.headers.get("Content-Type")).toMatch(
      /^multipart\/form-data; boundary=/,
    );
    expect(await new Response(req.body).text()).toContain('name="table"');
    expect(result.data).toBe("samples imported");
  });

  it("downloadTemplate returns a Blob", async () => {
    fetchMock.mockResolvedValue(blobResponse());

    const result = await makeTestStore().dispatch(
      endpoints.downloadTemplate.initiate(),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${SAMPLES_ENDPOINTS.TEMPLATE}`,
    );
    expect(lastRequest().method).toBe("GET");
    expect(await (result.data as Blob).text()).toBe("template-bytes");
  });

  it("deleteSample deletes by id and returns the message", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { message: "sample deleted" }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.deleteSample.initiate("s1"),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${SAMPLES_ENDPOINTS.DEFAULT}/s1`);
    expect(req.method).toBe("DELETE");
    expect(result.data).toBe("sample deleted");
  });
});
