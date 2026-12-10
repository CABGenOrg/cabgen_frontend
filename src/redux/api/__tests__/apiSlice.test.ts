import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { AUTH_ENDPOINTS } from "../../services/auth/authEndpoints";

type ApiSliceModule = typeof import("../apiSlice");

const fetchMock = vi.fn();

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

// RTK Query calls fetch with a single Request object
const requests = () => fetchMock.mock.calls.map(([req]) => req as Request);
const urls = () => requests().map((r) => r.url);

let apiSlice: ApiSliceModule["apiSlice"];

const makeApi = (url = "/ping") =>
  apiSlice.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({
      ping: builder.query<unknown, void>({ query: () => url }),
      pingId: builder.query<unknown, string>({
        query: (id) => `/ping/${id}`,
      }),
    }),
  });

const makeStore = (url = "/ping") => {
  const api = makeApi(url);
  const store = configureStore({
    reducer: { [apiSlice.reducerPath]: apiSlice.reducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: { extraArgument: { apiUrl: "http://api.test" } },
      }).concat(apiSlice.middleware),
  });
  return { store, api };
};

describe("apiSlice baseQueryWithReauth", () => {
  beforeEach(async () => {
    vi.resetModules();
    ({ apiSlice } = await import("../apiSlice"));
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
    window.history.replaceState(null, "", "/account/samples");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("returns data on success and hits the apiUrl base", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { ok: true }));

    const { store, api } = makeStore();
    const result = await store.dispatch(api.endpoints.ping.initiate());

    expect(result.data).toEqual({ ok: true });
    expect(result.error).toBeUndefined();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(urls()).toEqual(["http://api.test/ping"]);
  });

  it("sends Accept-Language from the URL locale", async () => {
    window.history.replaceState(null, "", "/pt/account/samples");
    fetchMock.mockResolvedValue(jsonResponse(200, { ok: true }));

    const { store, api } = makeStore();
    await store.dispatch(api.endpoints.ping.initiate());

    expect(requests()[0].headers.get("Accept-Language")).toBe("pt");
  });

  it("falls back to the NEXT_LOCALE cookie when the URL has no valid locale", async () => {
    document.cookie = "NEXT_LOCALE=es";
    fetchMock.mockResolvedValue(jsonResponse(200, { ok: true }));

    const { store, api } = makeStore();
    await store.dispatch(api.endpoints.ping.initiate());

    expect(requests()[0].headers.get("Accept-Language")).toBe("es");
    document.cookie = "NEXT_LOCALE=; Max-Age=0";
  });

  it("on 403 refreshes the token and retries the original request", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(403, { error: "forbidden" }))
      .mockResolvedValueOnce(jsonResponse(200, { message: "refreshed" }))
      .mockResolvedValueOnce(jsonResponse(200, { ok: true }));

    const { store, api } = makeStore();
    const result = await store.dispatch(api.endpoints.ping.initiate());

    expect(result.data).toEqual({ ok: true });
    expect(urls()).toEqual([
      "http://api.test/ping",
      "http://api.test/auth/refresh",
      "http://api.test/ping",
    ]);
    expect(requests()[1].method).toBe("POST");
  });

  it("on 403 with failed refresh logs out, clears cookies and redirects", async () => {
    // jsdom cannot navigate; the href assignment logs an error we silence
    vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock
      .mockResolvedValueOnce(jsonResponse(403, { error: "forbidden" }))
      .mockResolvedValueOnce(jsonResponse(401, { error: "expired" }))
      .mockResolvedValueOnce(jsonResponse(200, { message: "logged out" }));
    document.cookie = "AccessCookie=1; Path=/";
    document.cookie = "RefreshCookie=1; Path=/";

    const { store, api } = makeStore();
    const result = await store.dispatch(api.endpoints.ping.initiate());

    expect((result.error as FetchBaseQueryError).status).toBe(403);
    expect(urls()).toEqual([
      "http://api.test/ping",
      "http://api.test/auth/refresh",
      "http://api.test/auth/logout",
    ]);
    expect(document.cookie).not.toContain("AccessCookie");
    expect(document.cookie).not.toContain("RefreshCookie");
  });

  it("on 401 logs out without attempting a refresh", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock
      .mockResolvedValueOnce(jsonResponse(401, { error: "unauthorized" }))
      .mockResolvedValueOnce(jsonResponse(200, { message: "logged out" }));

    const { store, api } = makeStore();
    const result = await store.dispatch(api.endpoints.ping.initiate());

    expect((result.error as FetchBaseQueryError).status).toBe(401);
    expect(urls()).toEqual([
      "http://api.test/ping",
      "http://api.test/auth/logout",
    ]);
  });

  it("does not retry auth endpoints themselves", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(403, { error: "expired" }));

    const { store, api } = makeStore(AUTH_ENDPOINTS.REFRESH);
    const result = await store.dispatch(api.endpoints.ping.initiate());

    expect((result.error as FetchBaseQueryError).status).toBe(403);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not log out on public routes", async () => {
    window.history.replaceState(null, "", "/");
    fetchMock.mockResolvedValueOnce(jsonResponse(401, { error: "unauthorized" }));

    const { store, api } = makeStore();
    const result = await store.dispatch(api.endpoints.ping.initiate());

    expect((result.error as FetchBaseQueryError).status).toBe(401);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not trigger a duplicate logout when a 401 arrives during manual logout", async () => {
    const loggedOutApi = apiSlice.injectEndpoints({
      overrideExisting: true,
      endpoints: (builder) => ({
        manualLogout: builder.mutation<unknown, void>({
          query: () => ({ url: AUTH_ENDPOINTS.LOGOUT, method: "POST" }),
        }),
        pingMe: builder.query<unknown, void>({
          query: () => AUTH_ENDPOINTS.ME,
        }),
      }),
    });

    fetchMock
      .mockResolvedValueOnce(jsonResponse(200, { message: "logged out" }))
      .mockResolvedValueOnce(jsonResponse(401, { error: "unauthorized" }));

    const store = configureStore({
      reducer: { [apiSlice.reducerPath]: apiSlice.reducer },
      middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
          thunk: { extraArgument: { apiUrl: "http://api.test" } },
        }).concat(apiSlice.middleware),
    });

    await store.dispatch(loggedOutApi.endpoints.manualLogout.initiate());
    const meResult = await store.dispatch(
      loggedOutApi.endpoints.pingMe.initiate(),
    );

    expect((meResult.error as FetchBaseQueryError).status).toBe(401);
    const logoutCalls = requests().filter(
      (r) => r.url === `http://api.test${AUTH_ENDPOINTS.LOGOUT}`,
    );
    expect(logoutCalls).toHaveLength(1);
    expect(urls()).toEqual([
      `http://api.test${AUTH_ENDPOINTS.LOGOUT}`,
      `http://api.test${AUTH_ENDPOINTS.ME}`,
    ]);
  });

  it("shares one refresh between concurrent 403s", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(403, { error: "forbidden" }))
      .mockResolvedValueOnce(jsonResponse(403, { error: "forbidden" }))
      .mockResolvedValueOnce(jsonResponse(200, { message: "refreshed" }))
      .mockResolvedValueOnce(jsonResponse(200, { id: "a" }))
      .mockResolvedValueOnce(jsonResponse(200, { id: "b" }));

    const { store, api } = makeStore();
    const [a, b] = await Promise.all([
      store.dispatch(api.endpoints.pingId.initiate("a")),
      store.dispatch(api.endpoints.pingId.initiate("b")),
    ]);

    expect(a.data).toEqual({ id: "a" });
    expect(b.data).toEqual({ id: "b" });
    const refreshCalls = requests().filter(
      (r) => r.url === "http://api.test/auth/refresh",
    );
    expect(refreshCalls).toHaveLength(1);
  });
});
