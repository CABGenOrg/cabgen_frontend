import { afterEach, describe, expect, it, vi } from "vitest";
import maintenanceMiddleware from "../maintenanceMiddleware";
import { event, makeNext, makeRequest } from "./makeRequest";

describe("maintenanceMiddleware", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  describe("when BACKEND_MAINTENANCE is true", () => {
    it("redirects account pages to maintenance", async () => {
      vi.stubEnv("BACKEND_MAINTENANCE", "true");
      const middleware = maintenanceMiddleware(makeNext());

      const response = await middleware(makeRequest("/account"), event);

      expect(response?.headers.get("location")).toBe(
        "http://localhost:3000/maintenance",
      );
    });

    it("redirects auth pages to maintenance", async () => {
      vi.stubEnv("BACKEND_MAINTENANCE", "true");
      const middleware = maintenanceMiddleware(makeNext());

      const response = await middleware(makeRequest("/login"), event);

      expect(response?.headers.get("location")).toBe(
        "http://localhost:3000/maintenance",
      );
    });

    it("preserves the locale when redirecting to maintenance", async () => {
      vi.stubEnv("BACKEND_MAINTENANCE", "true");
      const middleware = maintenanceMiddleware(makeNext());

      const response = await middleware(makeRequest("/en/login"), event);

      expect(response?.headers.get("location")).toBe(
        "http://localhost:3000/en/maintenance",
      );
    });

    it("lets the maintenance page through", async () => {
      vi.stubEnv("BACKEND_MAINTENANCE", "true");
      const next = makeNext();
      const middleware = maintenanceMiddleware(next);

      await middleware(makeRequest("/maintenance"), event);

      expect(next).toHaveBeenCalledTimes(1);
    });

    it("lets public pages through", async () => {
      vi.stubEnv("BACKEND_MAINTENANCE", "true");
      const next = makeNext();
      const middleware = maintenanceMiddleware(next);

      await middleware(makeRequest("/about"), event);

      expect(next).toHaveBeenCalledTimes(1);
    });
  });

  describe("when BACKEND_MAINTENANCE is not true", () => {
    it("redirects the maintenance page home", async () => {
      const middleware = maintenanceMiddleware(makeNext());

      const response = await middleware(makeRequest("/maintenance"), event);

      expect(response?.headers.get("location")).toBe("http://localhost:3000/");
    });

    it("lets account pages through", async () => {
      const next = makeNext();
      const middleware = maintenanceMiddleware(next);

      await middleware(makeRequest("/account"), event);

      expect(next).toHaveBeenCalledTimes(1);
    });
  });
});
