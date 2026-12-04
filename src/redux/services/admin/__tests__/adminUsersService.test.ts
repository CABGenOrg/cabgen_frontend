import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/redux/store/store";
import { adminUsersService } from "../adminUsersService";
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

const endpoints = adminUsersService.endpoints;

const user = { id: "u1", name: "Alice", username: "alice" };

const userInput = {
  name: "Alice",
  username: "alice",
  email: "alice@test.com",
  password: "secret123",
  country_code: "EC",
  user_role: "user",
  is_active: true,
  is_part_of_network: false,
};

describe("adminUsersService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getUsers lists without query string when no input or page", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { data: [user], total_pages: 4 }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.getUsers.initiate({}),
    );

    expect(lastRequest().url).toBe(`http://api.test${ADMIN_ENDPOINTS.USERS}`);
    expect(result.data).toEqual({ data: [user], total_pages: 4 });
  });

  it("getUsers builds the input and page query string", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [user] }));

    const result = await makeTestStore().dispatch(
      endpoints.getUsers.initiate({ input: "alice", page: 2 }),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.USERS}?input=alice&page=2`,
    );
    expect(result.data?.total_pages).toBe(1);
  });

  it("getUsers maps the error body through handleError", async () => {
    fetchMock.mockResolvedValue(jsonResponse(400, { error: "no users" }));

    const result = await makeTestStore().dispatch(
      endpoints.getUsers.initiate({}),
    );

    expect(result.error).toBe("no users");
  });

  it("getUserByID unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: user }));

    const result = await makeTestStore().dispatch(
      endpoints.getUserByID.initiate("u1"),
    );

    expect(result.data).toEqual(user);
    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.USERS}/u1`,
    );
  });

  it("createUser posts the input and unwraps data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: user }));

    const result = await makeTestStore().dispatch(
      endpoints.createUser.initiate(userInput),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.USERS}`);
    expect(req.method).toBe("POST");
    expect(JSON.parse(await req.clone().text())).toEqual(userInput);
    expect(result.data).toEqual(user);
  });

  it("updateUser sends a PUT with the JSON body", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: user }));

    const result = await makeTestStore().dispatch(
      endpoints.updateUser.initiate({ id: "u1", data: { name: "Alice II" } }),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.USERS}/u1`);
    expect(req.method).toBe("PUT");
    expect(JSON.parse(await req.clone().text())).toEqual({ name: "Alice II" });
    expect(result.data).toEqual(user);
  });

  it("activateUser PATCHes the activate endpoint", async () => {
    // real backend: 204 No Content with an empty body
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    const result = await makeTestStore().dispatch(
      endpoints.activateUser.initiate("u1"),
    );

    const req = lastRequest();
    expect(req.url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.USERS}/u1/activate`,
    );
    expect(req.method).toBe("PATCH");
    expect(result.error).toBeUndefined();
  });

  it("deactivateUser PATCHes the deactivate endpoint", async () => {
    // real backend: 204 No Content with an empty body
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    const result = await makeTestStore().dispatch(
      endpoints.deactivateUser.initiate("u1"),
    );

    const req = lastRequest();
    expect(req.url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.USERS}/u1/deactivate`,
    );
    expect(req.method).toBe("PATCH");
    expect(result.error).toBeUndefined();
  });

  it("deleteUser deletes by id and returns the message", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { message: "user deleted" }));

    const result = await makeTestStore().dispatch(
      endpoints.deleteUser.initiate("u1"),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.USERS}/u1`);
    expect(req.method).toBe("DELETE");
    expect(result.data).toBe("user deleted");
  });
});
