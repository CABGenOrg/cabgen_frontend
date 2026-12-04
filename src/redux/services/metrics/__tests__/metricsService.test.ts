import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/redux/store/store";
import { metricsService } from "../metricsService";
import { METRICS_ENDPOINTS } from "../metricsEndpoints";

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

describe("metricsService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getMetrics unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, {
        data: {
          total_samples: 10,
          total_countries: 3,
          total_species: 5,
          total_resistance_genes: 7,
        },
      }),
    );

    const result = await makeTestStore().dispatch(
      metricsService.endpoints.getMetrics.initiate(),
    );

    expect(result.data).toEqual({
      total_samples: 10,
      total_countries: 3,
      total_species: 5,
      total_resistance_genes: 7,
    });
    expect(lastRequest().url).toBe(
      `http://api.test${METRICS_ENDPOINTS.DEFAULT}`,
    );
    expect(lastRequest().method).toBe("GET");
  });

  it("getUserMetrics unwraps ApiResponse.data from the user endpoint", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, {
        data: {
          analyses_by_status: { done: 1, running: 0, pending: 0, failed: 0 },
          analyses_by_type: [],
          top_species: [],
          top_resistance_genes: [],
          samples_by_month: [],
        },
      }),
    );

    const result = await makeTestStore().dispatch(
      metricsService.endpoints.getUserMetrics.initiate(),
    );

    expect(result.data?.analyses_by_status.done).toBe(1);
    expect(lastRequest().url).toBe(`http://api.test${METRICS_ENDPOINTS.USER}`);
  });

  it("getMetrics maps the error body through handleError", async () => {
    fetchMock.mockResolvedValue(jsonResponse(400, { error: "no metrics" }));

    const result = await makeTestStore().dispatch(
      metricsService.endpoints.getMetrics.initiate(),
    );

    expect(result.error).toBe("no metrics");
  });
});
