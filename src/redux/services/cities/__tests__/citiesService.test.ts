import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/redux/store/store";
import { citiesService } from "../citiesService";
import { CITIES_ENDPOINTS } from "../citiesEndpoints";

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

describe("citiesService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getCities unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, {
        data: [{ label: "Quito", value: "EC-P" }],
      }),
    );

    const result = await makeTestStore().dispatch(
      citiesService.endpoints.getCities.initiate("en"),
    );

    expect(result.data).toEqual([{ label: "Quito", value: "EC-P" }]);
    expect(lastRequest().url).toBe(`http://api.test${CITIES_ENDPOINTS.DEFAULT}`);
    expect(lastRequest().method).toBe("GET");
  });

  it("getCities maps the error body through handleError", async () => {
    fetchMock.mockResolvedValue(jsonResponse(400, { error: "no cities" }));

    const result = await makeTestStore().dispatch(
      citiesService.endpoints.getCities.initiate("en"),
    );

    expect(result.error).toBe("no cities");
  });
});
