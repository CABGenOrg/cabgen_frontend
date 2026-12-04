import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/redux/store/store";
import { usersService } from "../usersService";
import { USERS_ENDPOINTS } from "../usersEndpoints";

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

const endpoints = usersService.endpoints;

describe("usersService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getProfile unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, {
        data: { name: "Alice", username: "alice", email: "alice@test.com" },
      }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.getProfile.initiate(),
    );

    expect(result.data).toEqual({
      name: "Alice",
      username: "alice",
      email: "alice@test.com",
    });
    expect(lastRequest().url).toBe(`http://api.test${USERS_ENDPOINTS.DEFAULT}`);
    expect(lastRequest().method).toBe("GET");
  });

  it("getProfile maps the error body through handleError", async () => {
    fetchMock.mockResolvedValue(jsonResponse(400, { error: "not found" }));

    const result = await makeTestStore().dispatch(
      endpoints.getProfile.initiate(),
    );

    expect(result.error).toBe("not found");
  });

  it("updateProfile sends a PUT with the JSON body and unwraps data", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, {
        data: { name: "Alice II", username: "alice", email: "alice@test.com" },
      }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.updateProfile.initiate({ name: "Alice II" }),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${USERS_ENDPOINTS.DEFAULT}`);
    expect(req.method).toBe("PUT");
    expect(JSON.parse(await req.clone().text())).toEqual({ name: "Alice II" });
    expect(result.data).toEqual({
      name: "Alice II",
      username: "alice",
      email: "alice@test.com",
    });
  });

  it("deleteProfile returns ApiMessage.message", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { message: "user deleted" }));

    const result = await makeTestStore().dispatch(
      endpoints.deleteProfile.initiate(),
    );

    expect(lastRequest().method).toBe("DELETE");
    expect(result.data).toBe("user deleted");
  });

  it("updatePassword posts the passwords as JSON", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { message: "password updated" }));

    const result = await makeTestStore().dispatch(
      endpoints.updatePassword.initiate({
        current_password: "old",
        new_password: "new",
        confirm_password: "new",
      }),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${USERS_ENDPOINTS.UPDATE_PASSWORD}`);
    expect(req.method).toBe("POST");
    expect(JSON.parse(await req.clone().text())).toEqual({
      current_password: "old",
      new_password: "new",
      confirm_password: "new",
    });
    expect(result.data).toBe("password updated");
  });

  it("requestEmailUpdate posts the new email", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { message: "email requested" }));

    const result = await makeTestStore().dispatch(
      endpoints.requestEmailUpdate.initiate({
        new_email: "new@test.com",
        confirm_new_email: "new@test.com",
      }),
    );

    const req = lastRequest();
    expect(req.url).toBe(
      `http://api.test${USERS_ENDPOINTS.REQUEST_EMAIL_UPDATE}`,
    );
    expect(req.method).toBe("POST");
    expect(JSON.parse(await req.clone().text())).toEqual({
      new_email: "new@test.com",
      confirm_new_email: "new@test.com",
    });
    expect(result.data).toBe("email requested");
  });

  it("confirmEmailUpdate posts the token", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { message: "email updated" }));

    const result = await makeTestStore().dispatch(
      endpoints.confirmEmailUpdate.initiate({ token: "tok" }),
    );

    const req = lastRequest();
    expect(req.url).toBe(
      `http://api.test${USERS_ENDPOINTS.CONFIRM_EMAIL_UPDATE}`,
    );
    expect(req.method).toBe("POST");
    expect(JSON.parse(await req.clone().text())).toEqual({ token: "tok" });
    expect(result.data).toBe("email updated");
  });
});
