import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/redux/store/store";
import { contactService } from "../contactService";
import { CONTACT_ENDPOINTS } from "../contactEndpoints";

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

describe("contactService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("contact posts the form data as JSON and returns the raw body", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { message: "message sent" }),
    );

    const result = await makeTestStore().dispatch(
      contactService.endpoints.contact.initiate({
        name: "Alice",
        email: "alice@test.com",
        subject: "hi",
        message: "help",
      }),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${CONTACT_ENDPOINTS.CONTACT}`);
    expect(req.method).toBe("POST");
    expect(JSON.parse(await req.clone().text())).toEqual({
      name: "Alice",
      email: "alice@test.com",
      subject: "hi",
      message: "help",
    });
    expect(req.headers.get("Content-Type")).toBe("application/json");
    expect(result.data).toEqual({ message: "message sent" });
    expect(result.error).toBeUndefined();
  });

  it("contact maps the error body through handleError", async () => {
    fetchMock.mockResolvedValue(jsonResponse(400, { error: "invalid form" }));

    const result = await makeTestStore().dispatch(
      contactService.endpoints.contact.initiate({ name: "Alice" }),
    );

    expect(result.error).toBe("invalid form");
  });

  it("getPublicTicket GETs /contact/tickets/:token and unwraps data", async () => {
    const ticketData = {
      subject: "Upload error",
      message: "Cannot upload",
      status: "OPEN",
      created_at: "2026-12-14T15:00:00Z",
      messages: [
        {
          id: "m1",
          sender_type: "ADMIN",
          sender_name: "CABGen Team",
          message: "Checking now.",
          created_at: "2026-12-14T15:05:00Z",
        },
      ],
    };
    fetchMock.mockResolvedValue(jsonResponse(200, { data: ticketData }));

    const result = await makeTestStore().dispatch(
      contactService.endpoints.getPublicTicket.initiate("abc123"),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${CONTACT_ENDPOINTS.TICKETS}/abc123`);
    expect(req.method).toBe("GET");
    expect(result.data).toEqual(ticketData);
  });

  it("replyPublicTicket POSTs message to /contact/tickets/:token/messages", async () => {
    const createdMsg = {
      id: "m2",
      sender_type: "COLLABORATOR",
      sender_name: "Alice",
      message: "Thanks for checking!",
      created_at: "2026-12-14T15:10:00Z",
    };
    fetchMock.mockResolvedValue(jsonResponse(201, { data: createdMsg }));

    const result = await makeTestStore().dispatch(
      contactService.endpoints.replyPublicTicket.initiate({
        token: "abc123",
        message: "Thanks for checking!",
      }),
    );

    const req = lastRequest();
    expect(req.url).toBe(
      `http://api.test${CONTACT_ENDPOINTS.TICKETS}/abc123/messages`,
    );
    expect(req.method).toBe("POST");
    expect(JSON.parse(await req.clone().text())).toEqual({
      message: "Thanks for checking!",
    });
    expect(result.data).toEqual(createdMsg);
  });
});
