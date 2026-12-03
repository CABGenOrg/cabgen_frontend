import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/redux/store/store";
import { authService } from "../authService";
import { AUTH_ENDPOINTS } from "../authEndpoints";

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

describe("authService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getMe unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, {
        data: { id: "1", username: "admin", user_role: "admin" },
      }),
    );

    const result = await makeTestStore().dispatch(
      authService.endpoints.getMe.initiate(),
    );

    expect(result.data).toEqual({
      id: "1",
      username: "admin",
      user_role: "admin",
    });
    expect(lastRequest().url).toBe(`http://api.test${AUTH_ENDPOINTS.ME}`);
    expect(lastRequest().method).toBe("GET");
  });

  it("getMe maps the error body through handleError", async () => {
    fetchMock.mockResolvedValue(jsonResponse(400, { error: "invalid token" }));

    const result = await makeTestStore().dispatch(
      authService.endpoints.getMe.initiate(),
    );

    expect(result.error).toBe("invalid token");
  });

  it("login posts credentials as JSON", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { message: "ok" }));

    const result = await makeTestStore().dispatch(
      authService.endpoints.login.initiate({
        username: "admin@example.com",
        password: "password123",
      }),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${AUTH_ENDPOINTS.LOGIN}`);
    expect(req.method).toBe("POST");
    expect(JSON.parse(await req.clone().text())).toEqual({
      username: "admin@example.com",
      password: "password123",
    });
    expect(req.headers.get("Content-Type")).toBe("application/json");
    expect(result.error).toBeUndefined();
  });
});
