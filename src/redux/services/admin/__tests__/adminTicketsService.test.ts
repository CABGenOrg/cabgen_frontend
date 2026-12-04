import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/redux/store/store";
import { adminTicketsService } from "../adminTicketsService";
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

const endpoints = adminTicketsService.endpoints;

const ticket = {
  id: "t1",
  name: "Alice",
  email: "alice@test.com",
  subject: "hi",
  message: "help",
  status: "open",
  created_at: "2026-01-01",
};

describe("adminTicketsService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getTickets builds the status and admin query string", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [ticket] }));

    const result = await makeTestStore().dispatch(
      endpoints.getTickets.initiate({ status: "open", adminID: "a1" }),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.TICKETS}?status=open&admin=a1`,
    );
    expect(result.data).toEqual([ticket]);
  });

  it("getTickets lists without query string when no filters", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [ticket] }));

    const result = await makeTestStore().dispatch(
      endpoints.getTickets.initiate({ status: "", adminID: "" }),
    );

    expect(lastRequest().url).toBe(`http://api.test${ADMIN_ENDPOINTS.TICKETS}`);
    expect(result.data).toEqual([ticket]);
  });

  it("getTickets maps the error body through handleError", async () => {
    fetchMock.mockResolvedValue(jsonResponse(400, { error: "no tickets" }));

    const result = await makeTestStore().dispatch(
      endpoints.getTickets.initiate({ status: "", adminID: "" }),
    );

    expect(result.error).toBe("no tickets");
  });

  it("getTicketById unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: ticket }));

    const result = await makeTestStore().dispatch(
      endpoints.getTicketById.initiate("t1"),
    );

    expect(result.data).toEqual(ticket);
    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.TICKETS}/t1`,
    );
  });

  it("assignTicket PUTs to the assign endpoint", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { message: "assigned" }));

    const result = await makeTestStore().dispatch(
      endpoints.assignTicket.initiate("t1"),
    );

    const req = lastRequest();
    expect(req.url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.TICKETS}/t1/assign`,
    );
    expect(req.method).toBe("PUT");
    expect(result.error).toBeUndefined();
  });

  it("resolveTicket PUTs to the resolve endpoint", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { message: "resolved" }));

    const result = await makeTestStore().dispatch(
      endpoints.resolveTicket.initiate("t1"),
    );

    const req = lastRequest();
    expect(req.url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.TICKETS}/t1/resolve`,
    );
    expect(req.method).toBe("PUT");
    expect(result.error).toBeUndefined();
  });

  it("deleteTicket deletes by id and returns the message", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { message: "ticket deleted" }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.deleteTicket.initiate("t1"),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.TICKETS}/t1`);
    expect(req.method).toBe("DELETE");
    expect(result.data).toBe("ticket deleted");
  });
});
