import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/redux/store/store";
import { auditService } from "../adminAuditService";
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

const endpoints = auditService.endpoints;

const auditRow = {
  id: "ev1",
  event: "login",
  source: "api",
  status: 200,
  metadata: "{}",
  created_at: "2026-01-01",
  username: "alice",
};

describe("adminAuditService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getAudit lists without query string when no filters", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [auditRow] }));

    const result = await makeTestStore().dispatch(
      endpoints.getAudit.initiate({}),
    );

    expect(lastRequest().url).toBe(`http://api.test${ADMIN_ENDPOINTS.AUDIT}`);
    expect(result.data).toEqual([auditRow]);
  });

  it("getAudit builds the filter query string with user_id as user", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [auditRow] }));

    const result = await makeTestStore().dispatch(
      endpoints.getAudit.initiate({
        event: "login",
        source: "api",
        status: "200",
        date: "2026-01-01",
        user_id: "u1",
      }),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.AUDIT}?event=login&source=api&status=200&date=2026-01-01&user=u1`,
    );
    expect(result.data).toEqual([auditRow]);
  });

  it("getAudit maps the error body through handleError", async () => {
    fetchMock.mockResolvedValue(jsonResponse(400, { error: "no audit" }));

    const result = await makeTestStore().dispatch(
      endpoints.getAudit.initiate({}),
    );

    expect(result.error).toBe("no audit");
  });

  it("getAuditSelectOptions unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, {
        data: {
          events: [{ label: "login", value: "login" }],
          users: [{ label: "alice", value: "u1" }],
        },
      }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.getAuditSelectOptions.initiate("en"),
    );

    expect(result.data).toEqual({
      events: [{ label: "login", value: "login" }],
      users: [{ label: "alice", value: "u1" }],
    });
    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.AUDIT_SELECT_OPTIONS}`,
    );
  });
});
