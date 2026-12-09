import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/redux/store/store";
import { adminSamplesService } from "../adminSamplesService";
import { ADMIN_ENDPOINTS } from "../adminEndpoints";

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

const endpoints = adminSamplesService.endpoints;

const sample = { id: "s1", origin_code: "EC", run_number: "1", city: "Quito" };

const sampleInput = {
  collection_date: "2026-01-01",
  run_number: "1",
  run_date: "2026-01-02",
  city: "Quito",
  origin_code: "EC",
  in_network: true,
  country_code: "EC",
  user_id: "u1",
  origin_id: "o1",
  sample_source_id: "ss1",
  microorganism_id: "m1",
  sequencer_id: "q1",
  laboratory_id: "l1",
  health_service_id: "h1",
};

describe("adminSamplesService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getAdminSamples lists without query string when no page", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { data: [sample], total_pages: 2 }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.getAdminSamples.initiate({ lang: "en" }),
    );

    expect(lastRequest().url).toBe(`http://api.test${ADMIN_ENDPOINTS.SAMPLES}`);
    expect(result.data).toEqual({ data: [sample], total_pages: 2 });
  });

  it("getAdminSamples builds the page query string", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [sample] }));

    const result = await makeTestStore().dispatch(
      endpoints.getAdminSamples.initiate({ lang: "en", page: 2 }),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.SAMPLES}?page=2`,
    );
    expect(result.data?.total_pages).toBe(1);
  });

  it("getAdminSamples includes input and page query params when searching", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [sample] }));

    await makeTestStore().dispatch(
      endpoints.getAdminSamples.initiate({
        input: "EC",
        lang: "en",
        page: 2,
      }),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.SAMPLES}?input=EC&page=2`,
    );
  });

  it("getAdminSamples maps the error body through handleError", async () => {
    fetchMock.mockResolvedValue(jsonResponse(400, { error: "no samples" }));

    const result = await makeTestStore().dispatch(
      endpoints.getAdminSamples.initiate({ lang: "en" }),
    );

    expect(result.error).toBe("no samples");
  });

  it("getAdminSampleByID unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: sample }));

    const result = await makeTestStore().dispatch(
      endpoints.getAdminSampleByID.initiate("s1"),
    );

    expect(result.data).toEqual(sample);
    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.SAMPLES}/s1`,
    );
  });

  it("createAdminSample posts the input and returns the message", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { message: "sample created" }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.createAdminSample.initiate(sampleInput),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.SAMPLES}`);
    expect(req.method).toBe("POST");
    expect(JSON.parse(await req.clone().text())).toEqual(sampleInput);
    expect(result.data).toBe("sample created");
  });

  it("updateAdminSample sends a PUT with the JSON body and unwraps data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: sample }));

    const result = await makeTestStore().dispatch(
      endpoints.updateAdminSample.initiate({ id: "s1", data: { city: "Cuenca" } }),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.SAMPLES}/s1`);
    expect(req.method).toBe("PUT");
    expect(JSON.parse(await req.clone().text())).toEqual({ city: "Cuenca" });
    expect(result.data).toEqual(sample);
  });

  it("createAdminSamplesFromTable posts FormData without a manual Content-Type", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { message: "samples imported" }),
    );

    const fd = new FormData();
    fd.append("table", "csv,rows");

    const result = await makeTestStore().dispatch(
      endpoints.createAdminSamplesFromTable.initiate(fd),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.SAMPLES}/table`);
    expect(req.method).toBe("POST");
    // the service passes FormData through untouched: undici adds the
    // multipart boundary itself, so no manual application/json header
    expect(req.headers.get("Content-Type")).toMatch(
      /^multipart\/form-data; boundary=/,
    );
    expect(await new Response(req.body).text()).toContain('name="table"');
    expect(result.data).toBe("samples imported");
  });

  it("downloadAdminTemplate returns a Blob", async () => {
    fetchMock.mockResolvedValue(blobResponse());

    const result = await makeTestStore().dispatch(
      endpoints.downloadAdminTemplate.initiate(),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.SAMPLES}/download/template`,
    );
    expect(lastRequest().method).toBe("GET");
    expect(await (result.data as Blob).text()).toBe("template-bytes");
  });

  it("deleteAdminSample deletes by id and returns the message", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { message: "sample deleted" }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.deleteAdminSample.initiate("s1"),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.SAMPLES}/s1`);
    expect(req.method).toBe("DELETE");
    expect(result.data).toBe("sample deleted");
  });
});
