import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/redux/store/store";
import { adminHealthServicesService } from "../adminHealthServicesService";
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

const endpoints = adminHealthServicesService.endpoints;

const healthService = {
  id: "h1",
  name: "Hospital Quito",
  type: "hospital",
  country: "Ecuador",
  city: "Quito",
  contactant: "Dr. Loor",
  contact_email: "dr@test.com",
  contact_phone: "123",
  is_active: true,
};

describe("adminHealthServicesService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getHealthServices unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [healthService] }));

    const result = await makeTestStore().dispatch(
      endpoints.getHealthServices.initiate(),
    );

    expect(result.data).toEqual([healthService]);
    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.HEALTH_SERVICES}`,
    );
    expect(lastRequest().method).toBe("GET");
  });

  it("getHealthServiceByID unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: healthService }));

    const result = await makeTestStore().dispatch(
      endpoints.getHealthServiceByID.initiate("h1"),
    );

    expect(result.data).toEqual(healthService);
    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.HEALTH_SERVICES}/h1`,
    );
  });

  it("getHealthServicesByName hits the search URL", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [healthService] }));

    const result = await makeTestStore().dispatch(
      endpoints.getHealthServicesByName.initiate("Quito"),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.HEALTH_SERVICES_SEARCH}Quito`,
    );
    expect(result.data).toEqual([healthService]);
  });

  it("getHealthServices maps the error body through handleError", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(400, { error: "no health services" }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.getHealthServices.initiate(),
    );

    expect(result.error).toBe("no health services");
  });

  it("createHealthService posts the input and unwraps data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: healthService }));

    const result = await makeTestStore().dispatch(
      endpoints.createHealthService.initiate({
        name: "Hospital Quito",
        type: "hospital",
        country_code: "EC",
        is_active: true,
      }),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.HEALTH_SERVICES}`);
    expect(req.method).toBe("POST");
    expect(JSON.parse(await req.clone().text())).toEqual({
      name: "Hospital Quito",
      type: "hospital",
      country_code: "EC",
      is_active: true,
    });
    expect(result.data).toEqual(healthService);
  });

  it("updateHealthService sends a PUT with the JSON body", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: healthService }));

    const result = await makeTestStore().dispatch(
      endpoints.updateHealthService.initiate({
        id: "h1",
        data: { name: "Hospital Cuenca" },
      }),
    );

    const req = lastRequest();
    expect(req.url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.HEALTH_SERVICES}/h1`,
    );
    expect(req.method).toBe("PUT");
    expect(JSON.parse(await req.clone().text())).toEqual({
      name: "Hospital Cuenca",
    });
    expect(result.data).toEqual(healthService);
  });

  it("deleteHealthService deletes by id and returns the message", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { message: "health service deleted" }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.deleteHealthService.initiate("h1"),
    );

    const req = lastRequest();
    expect(req.url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.HEALTH_SERVICES}/h1`,
    );
    expect(req.method).toBe("DELETE");
    expect(result.data).toBe("health service deleted");
  });
});
