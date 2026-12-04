import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/redux/store/store";
import { adminLaboratoriesService } from "../adminLaboratoriesService";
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

const endpoints = adminLaboratoriesService.endpoints;

const laboratory = {
  id: "l1",
  name: "Lab Central",
  abbreviation: "LC",
  is_active: true,
};

describe("adminLaboratoriesService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getLaboratories unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [laboratory] }));

    const result = await makeTestStore().dispatch(
      endpoints.getLaboratories.initiate(),
    );

    expect(result.data).toEqual([laboratory]);
    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.LABORATORIES}`,
    );
    expect(lastRequest().method).toBe("GET");
  });

  it("getLaboratoryById unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: laboratory }));

    const result = await makeTestStore().dispatch(
      endpoints.getLaboratoryById.initiate("l1"),
    );

    expect(result.data).toEqual(laboratory);
    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.LABORATORIES}/l1`,
    );
  });

  it("getLaboratoriesByNameOrAbbreviation hits the search URL", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [laboratory] }));

    const result = await makeTestStore().dispatch(
      endpoints.getLaboratoriesByNameOrAbbreviation.initiate("LC"),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.LABORATORIES_SEARCH}LC`,
    );
    expect(result.data).toEqual([laboratory]);
  });

  it("getLaboratories maps the error body through handleError", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(400, { error: "no laboratories" }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.getLaboratories.initiate(),
    );

    expect(result.error).toBe("no laboratories");
  });

  it("createLaboratory posts the input and unwraps data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: laboratory }));

    const result = await makeTestStore().dispatch(
      endpoints.createLaboratory.initiate({
        name: "Lab Central",
        abbreviation: "LC",
        is_active: true,
      }),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.LABORATORIES}`);
    expect(req.method).toBe("POST");
    expect(JSON.parse(await req.clone().text())).toEqual({
      name: "Lab Central",
      abbreviation: "LC",
      is_active: true,
    });
    expect(result.data).toEqual(laboratory);
  });

  it("updateLaboratory sends a PUT with the JSON body", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: laboratory }));

    const result = await makeTestStore().dispatch(
      endpoints.updateLaboratory.initiate({
        id: "l1",
        data: { abbreviation: "LAB" },
      }),
    );

    const req = lastRequest();
    expect(req.url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.LABORATORIES}/l1`,
    );
    expect(req.method).toBe("PUT");
    expect(JSON.parse(await req.clone().text())).toEqual({
      abbreviation: "LAB",
    });
    expect(result.data).toEqual(laboratory);
  });

  it("deleteLaboratory deletes by id and returns the message", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { message: "laboratory deleted" }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.deleteLaboratory.initiate("l1"),
    );

    const req = lastRequest();
    expect(req.url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.LABORATORIES}/l1`,
    );
    expect(req.method).toBe("DELETE");
    expect(result.data).toBe("laboratory deleted");
  });
});
