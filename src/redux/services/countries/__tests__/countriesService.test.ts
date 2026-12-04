import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/redux/store/store";
import { countriesService } from "../countriesService";
import { COUNTRIES_ENDPOINTS } from "../countriesEndpoints";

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

describe("countriesService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getCountries unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, {
        data: [{ label: "Ecuador", value: "EC" }],
      }),
    );

    const result = await makeTestStore().dispatch(
      countriesService.endpoints.getCountries.initiate("en"),
    );

    expect(result.data).toEqual([{ label: "Ecuador", value: "EC" }]);
    expect(lastRequest().url).toBe(
      `http://api.test${COUNTRIES_ENDPOINTS.DEFAULT}`,
    );
    expect(lastRequest().method).toBe("GET");
  });

  it("getCountries maps the error body through handleError", async () => {
    fetchMock.mockResolvedValue(jsonResponse(400, { error: "no countries" }));

    const result = await makeTestStore().dispatch(
      countriesService.endpoints.getCountries.initiate("en"),
    );

    expect(result.error).toBe("no countries");
  });
});
