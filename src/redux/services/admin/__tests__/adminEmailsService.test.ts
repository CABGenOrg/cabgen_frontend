import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/redux/store/store";
import { adminEmailsService } from "../adminEmailsService";
import { ADMIN_ENDPOINTS } from "../adminEndpoints";

const fetchMock = vi.fn();

const lastRequest = () => fetchMock.mock.calls[0][0] as Request;

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const makeTestStore = () => makeStore("http://api.test");

const endpoints = adminEmailsService.endpoints;

describe("adminEmailsService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sendDirectEmail POSTs to /admin/emails with email, subject and body", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { message: "sent" }));
    const payload = {
      email: "user@test.com",
      subject: "Hello",
      body: "Body text",
    };

    const result = await makeTestStore().dispatch(
      endpoints.sendDirectEmail.initiate(payload),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.EMAILS}`);
    expect(req.method).toBe("POST");
    expect(await req.json()).toEqual(payload);
    expect(result.data).toEqual({ message: "sent" });
  });

  it("sendUserEmail POSTs to /admin/emails/users/:userId with subject and body", async () => {
    fetchMock.mockResolvedValue(jsonResponse(202, { message: "queued" }));
    const payload = {
      userId: "u-123",
      data: { subject: "User Notice", body: "Notice body" },
    };

    const result = await makeTestStore().dispatch(
      endpoints.sendUserEmail.initiate(payload),
    );

    const req = lastRequest();
    expect(req.url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.EMAILS_USERS}/u-123`,
    );
    expect(req.method).toBe("POST");
    expect(await req.json()).toEqual(payload.data);
    expect(result.data).toEqual({ message: "queued" });
  });

  it("sendBroadcastEmail POSTs to /admin/emails/broadcast with subject and body", async () => {
    fetchMock.mockResolvedValue(jsonResponse(202, { message: "broadcast queued" }));
    const payload = { subject: "Maintenance", body: "Scheduled downtime" };

    const result = await makeTestStore().dispatch(
      endpoints.sendBroadcastEmail.initiate(payload),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.EMAILS_BROADCAST}`);
    expect(req.method).toBe("POST");
    expect(await req.json()).toEqual(payload);
    expect(result.data).toEqual({ message: "broadcast queued" });
  });

  it("maps error response through handleError", async () => {
    fetchMock.mockResolvedValue(jsonResponse(400, { error: "invalid email" }));

    const result = await makeTestStore().dispatch(
      endpoints.sendDirectEmail.initiate({
        email: "bad",
        subject: "S",
        body: "B",
      }),
    );

    expect(result.error).toBe("invalid email");
  });
});
