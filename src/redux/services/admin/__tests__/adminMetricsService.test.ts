import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/redux/store/store";
import { metricsService } from "../adminMetricsService";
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

describe("adminMetricsService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getAdminMetrics unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, {
        data: {
          total_samples: 10,
          total_countries: 3,
          total_users: 5,
          total_analyses: 7,
          analyses_by_status: { done: 7, running: 0, pending: 0, failed: 0 },
        },
      }),
    );

    const result = await makeTestStore().dispatch(
      metricsService.endpoints.getAdminMetrics.initiate(),
    );

    expect(result.data?.total_samples).toBe(10);
    expect(result.data?.total_analyses).toBe(7);
    expect(lastRequest().url).toBe(`http://api.test${ADMIN_ENDPOINTS.METRICS}`);
    expect(lastRequest().method).toBe("GET");
  });

  it("getAdminMetrics maps the error body through handleError", async () => {
    fetchMock.mockResolvedValue(jsonResponse(400, { error: "no metrics" }));

    const result = await makeTestStore().dispatch(
      metricsService.endpoints.getAdminMetrics.initiate(),
    );

    expect(result.error).toBe("no metrics");
  });
});
