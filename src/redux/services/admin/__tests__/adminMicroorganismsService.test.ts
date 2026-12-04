import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/redux/store/store";
import { adminMicroorganismsService } from "../adminMicroorganismsService";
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

const endpoints = adminMicroorganismsService.endpoints;

const tableRow = {
  id: "m1",
  taxon: "Bacteria",
  species: "E. coli",
  variety: "-",
  is_active: true,
};
const detail = {
  id: "m1",
  taxon: "Bacteria",
  species: "E. coli",
  variety: { en: "-", es: "-" },
  is_active: true,
};

describe("adminMicroorganismsService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getMicroorganisms unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [tableRow] }));

    const result = await makeTestStore().dispatch(
      endpoints.getMicroorganisms.initiate("en"),
    );

    expect(result.data).toEqual([tableRow]);
    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.MICROORGANISMS}`,
    );
    expect(lastRequest().method).toBe("GET");
  });

  it("getMicroorganismById unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: detail }));

    const result = await makeTestStore().dispatch(
      endpoints.getMicroorganismById.initiate("m1"),
    );

    expect(result.data).toEqual(detail);
    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.MICROORGANISMS}/m1`,
    );
  });

  it("getMicroorganismsBySpecies hits the search URL", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [tableRow] }));

    const result = await makeTestStore().dispatch(
      endpoints.getMicroorganismsBySpecies.initiate("coli"),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.MICROORGANISMS_SEARCH}coli`,
    );
    expect(result.data).toEqual([tableRow]);
  });

  it("getMicroorganisms maps the error body through handleError", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(400, { error: "no microorganisms" }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.getMicroorganisms.initiate("en"),
    );

    expect(result.error).toBe("no microorganisms");
  });

  it("createMicroorganism posts the input and unwraps data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: detail }));

    const result = await makeTestStore().dispatch(
      endpoints.createMicroorganism.initiate({
        taxon: "Bacteria",
        species: "E. coli",
        is_active: true,
      }),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.MICROORGANISMS}`);
    expect(req.method).toBe("POST");
    expect(JSON.parse(await req.clone().text())).toEqual({
      taxon: "Bacteria",
      species: "E. coli",
      is_active: true,
    });
    expect(result.data).toEqual(detail);
  });

  it("updateMicroorganism sends a PUT with the JSON body", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: detail }));

    const result = await makeTestStore().dispatch(
      endpoints.updateMicroorganism.initiate({
        id: "m1",
        data: { species: "S. aureus" },
      }),
    );

    const req = lastRequest();
    expect(req.url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.MICROORGANISMS}/m1`,
    );
    expect(req.method).toBe("PUT");
    expect(JSON.parse(await req.clone().text())).toEqual({
      species: "S. aureus",
    });
    expect(result.data).toEqual(detail);
  });

  it("deleteMicroorganism deletes by id and returns the message", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { message: "microorganism deleted" }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.deleteMicroorganism.initiate("m1"),
    );

    const req = lastRequest();
    expect(req.url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.MICROORGANISMS}/m1`,
    );
    expect(req.method).toBe("DELETE");
    expect(result.data).toBe("microorganism deleted");
  });
});
