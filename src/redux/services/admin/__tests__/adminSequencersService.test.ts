import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/redux/store/store";
import { adminSequencersService } from "../adminSequencersService";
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

const endpoints = adminSequencersService.endpoints;

const sequencer = { id: "q1", model: "MinION", brand: "Oxford", is_active: true };

describe("adminSequencersService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getSequencers unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [sequencer] }));

    const result = await makeTestStore().dispatch(
      endpoints.getSequencers.initiate(),
    );

    expect(result.data).toEqual([sequencer]);
    expect(lastRequest().url).toBe(`http://api.test${ADMIN_ENDPOINTS.SEQUENCERS}`);
    expect(lastRequest().method).toBe("GET");
  });

  it("getSequencerById unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: sequencer }));

    const result = await makeTestStore().dispatch(
      endpoints.getSequencerById.initiate("q1"),
    );

    expect(result.data).toEqual(sequencer);
    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.SEQUENCERS}/q1`,
    );
  });

  it("getSequencersByBrandOrModel hits the search URL", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [sequencer] }));

    const result = await makeTestStore().dispatch(
      endpoints.getSequencersByBrandOrModel.initiate("MinION"),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.SEQUENCERS_SEARCH}MinION`,
    );
    expect(result.data).toEqual([sequencer]);
  });

  it("getSequencers maps the error body through handleError", async () => {
    fetchMock.mockResolvedValue(jsonResponse(400, { error: "no sequencers" }));

    const result = await makeTestStore().dispatch(
      endpoints.getSequencers.initiate(),
    );

    expect(result.error).toBe("no sequencers");
  });

  it("createSequencer posts the input and unwraps data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: sequencer }));

    const result = await makeTestStore().dispatch(
      endpoints.createSequencer.initiate({
        model: "MinION",
        brand: "Oxford",
        is_active: true,
      }),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.SEQUENCERS}`);
    expect(req.method).toBe("POST");
    expect(JSON.parse(await req.clone().text())).toEqual({
      model: "MinION",
      brand: "Oxford",
      is_active: true,
    });
    expect(result.data).toEqual(sequencer);
  });

  it("updateSequencer sends a PUT with the JSON body", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: sequencer }));

    const result = await makeTestStore().dispatch(
      endpoints.updateSequencer.initiate({
        id: "q1",
        data: { model: "GridION" },
      }),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.SEQUENCERS}/q1`);
    expect(req.method).toBe("PUT");
    expect(JSON.parse(await req.clone().text())).toEqual({ model: "GridION" });
    expect(result.data).toEqual(sequencer);
  });

  it("deleteSequencer deletes by id and returns the message", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { message: "sequencer deleted" }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.deleteSequencer.initiate("q1"),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.SEQUENCERS}/q1`);
    expect(req.method).toBe("DELETE");
    expect(result.data).toBe("sequencer deleted");
  });
});
