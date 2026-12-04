import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/redux/store/store";
import { healthService } from "../healthService";
import { HEALTH_ENDPOINTS } from "../healthEndpoints";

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

describe("healthService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getHealth returns the raw response body", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { message: "ok" }));

    const result = await makeTestStore().dispatch(
      healthService.endpoints.getHealth.initiate(),
    );

    expect(result.data).toEqual({ message: "ok" });
    expect(lastRequest().url).toBe(
      `http://api.test${HEALTH_ENDPOINTS.DEFAULT}`,
    );
    expect(lastRequest().method).toBe("GET");
  });

  it("getHealth maps the error body through handleError", async () => {
    fetchMock.mockResolvedValue(jsonResponse(400, { error: "unhealthy" }));

    const result = await makeTestStore().dispatch(
      healthService.endpoints.getHealth.initiate(),
    );

    expect(result.error).toBe("unhealthy");
  });
});
