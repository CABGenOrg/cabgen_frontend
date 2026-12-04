import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/redux/store/store";
import { adminSampleSourcesService } from "../adminSampleSourcesService";
import { ADMIN_ENDPOINTS } from "../adminEndpoints";

const fetchMock = vi.fn();

// RTK Query calls fetch with a single Request object
const lastRequest = () => fetchMock.mock.calls[0][0] as Request;

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

// fresh store per test: RTK Query caches by endpoint+args
const makeTestStore = () => makeStore("http://api.test");

const endpoints = adminSampleSourcesService.endpoints;

const tableRow = { id: "ss1", name: "Blood", group: "Human", is_active: true };
const detail = {
  id: "ss1",
  names: { en: "Blood", es: "Sangre", pt: "Sangue" },
  groups: { en: "Human", es: "Humano", pt: "Humano" },
  is_active: true,
};

describe("adminSampleSourcesService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getSampleSources unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [tableRow] }));

    const result = await makeTestStore().dispatch(
      endpoints.getSampleSources.initiate("en"),
    );

    expect(result.data).toEqual([tableRow]);
    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.SAMPLE_SOURCES}`,
    );
    expect(lastRequest().method).toBe("GET");
  });

  it("getSampleSourceById unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: detail }));

    const result = await makeTestStore().dispatch(
      endpoints.getSampleSourceById.initiate("ss1"),
    );

    expect(result.data).toEqual(detail);
    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.SAMPLE_SOURCES}/ss1`,
    );
  });

  it("getSampleSourcesNyNameOrGroup hits the search URL", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [tableRow] }));

    const result = await makeTestStore().dispatch(
      endpoints.getSampleSourcesNyNameOrGroup.initiate("Blood"),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.SAMPLE_SOURCES_SEARCH}Blood`,
    );
    expect(result.data).toEqual([tableRow]);
  });

  it("getSampleSources maps the error body through handleError", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(400, { error: "no sample sources" }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.getSampleSources.initiate("en"),
    );

    expect(result.error).toBe("no sample sources");
  });

  it("createSampleSource posts the input and unwraps data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: detail }));

    const result = await makeTestStore().dispatch(
      endpoints.createSampleSource.initiate({
        names: detail.names,
        groups: detail.groups,
        is_active: true,
      }),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.SAMPLE_SOURCES}`);
    expect(req.method).toBe("POST");
    expect(JSON.parse(await req.clone().text())).toEqual({
      names: detail.names,
      groups: detail.groups,
      is_active: true,
    });
    expect(result.data).toEqual(detail);
  });

  it("updateSampleSource sends a PUT with the JSON body", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: detail }));

    const result = await makeTestStore().dispatch(
      endpoints.updateSampleSource.initiate({
        id: "ss1",
        data: { is_active: false },
      }),
    );

    const req = lastRequest();
    expect(req.url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.SAMPLE_SOURCES}/ss1`,
    );
    expect(req.method).toBe("PUT");
    expect(JSON.parse(await req.clone().text())).toEqual({ is_active: false });
    expect(result.data).toEqual(detail);
  });

  it("deleteSampleSource deletes by id and returns the message", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { message: "sample source deleted" }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.deleteSampleSource.initiate("ss1"),
    );

    const req = lastRequest();
    expect(req.url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.SAMPLE_SOURCES}/ss1`,
    );
    expect(req.method).toBe("DELETE");
    expect(result.data).toBe("sample source deleted");
  });
});
