import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/redux/store/store";
import { adminOriginsService } from "../adminOriginsService";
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

const endpoints = adminOriginsService.endpoints;

const tableRow = { id: "o1", name: "Hospital Quito", is_active: true };
const detail = {
  id: "o1",
  names: { en: "Hospital Quito", es: "Hospital Quito", pt: "Hospital Quito" },
  is_active: true,
};

describe("adminOriginsService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getOrigins unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [tableRow] }));

    const result = await makeTestStore().dispatch(
      endpoints.getOrigins.initiate("en"),
    );

    expect(result.data).toEqual([tableRow]);
    expect(lastRequest().url).toBe(`http://api.test${ADMIN_ENDPOINTS.ORIGINS}`);
    expect(lastRequest().method).toBe("GET");
  });

  it("getOriginByID unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: detail }));

    const result = await makeTestStore().dispatch(
      endpoints.getOriginByID.initiate("o1"),
    );

    expect(result.data).toEqual(detail);
    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.ORIGINS}/o1`,
    );
  });

  it("getOriginsByName hits the search URL", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [tableRow] }));

    const result = await makeTestStore().dispatch(
      endpoints.getOriginsByName.initiate("Quito"),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.ORIGINS_SEARCH}Quito`,
    );
    expect(result.data).toEqual([tableRow]);
  });

  it("getOrigins maps the error body through handleError", async () => {
    fetchMock.mockResolvedValue(jsonResponse(400, { error: "no origins" }));

    const result = await makeTestStore().dispatch(
      endpoints.getOrigins.initiate("en"),
    );

    expect(result.error).toBe("no origins");
  });

  it("createOrigin posts the input and unwraps data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: detail }));

    const result = await makeTestStore().dispatch(
      endpoints.createOrigin.initiate({ names: detail.names, is_active: true }),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.ORIGINS}`);
    expect(req.method).toBe("POST");
    expect(JSON.parse(await req.clone().text())).toEqual({
      names: detail.names,
      is_active: true,
    });
    expect(result.data).toEqual(detail);
  });

  it("updateOrigin sends a PUT with the JSON body", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: detail }));

    const result = await makeTestStore().dispatch(
      endpoints.updateOrigin.initiate({ id: "o1", data: { is_active: false } }),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.ORIGINS}/o1`);
    expect(req.method).toBe("PUT");
    expect(JSON.parse(await req.clone().text())).toEqual({ is_active: false });
    expect(result.data).toEqual(detail);
  });

  it("deleteOrigin deletes by id and returns the message", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { message: "origin deleted" }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.deleteOrigin.initiate("o1"),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.ORIGINS}/o1`);
    expect(req.method).toBe("DELETE");
    expect(result.data).toBe("origin deleted");
  });
});
