import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/redux/store/store";
import { selectOptionsService } from "../selectOptionsService";
import { SELECT_OPTIONS_ENDPOINTS } from "../selectOptionsEndpoints";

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

const endpoints = selectOptionsService.endpoints;

describe("selectOptionsService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getEnumSelectOptions unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, {
        data: { roles: [], taxons: [], genders: [], languages: [] },
      }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.getEnumSelectOptions.initiate("en"),
    );

    expect(result.data).toEqual({
      roles: [],
      taxons: [],
      genders: [],
      languages: [],
    });
    expect(lastRequest().url).toBe(
      `http://api.test${SELECT_OPTIONS_ENDPOINTS.ENUM}`,
    );
    expect(lastRequest().method).toBe("GET");
  });

  it("getFormSelectOptions unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, {
        data: { genders: [], laboratories: [], sequencers: [] },
      }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.getFormSelectOptions.initiate("en"),
    );

    expect(result.data).toEqual({ genders: [], laboratories: [], sequencers: [] });
    expect(lastRequest().url).toBe(
      `http://api.test${SELECT_OPTIONS_ENDPOINTS.FORM}`,
    );
  });

  it("getEnumSelectOptions maps the error body through handleError", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(400, { error: "no select options" }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.getEnumSelectOptions.initiate("en"),
    );

    expect(result.error).toBe("no select options");
  });
});
