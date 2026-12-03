import { describe, expect, it } from "vitest";
import chain, { MiddlewareFactory } from "../chain";
import { event, makeRequest } from "./makeRequest";

const makeTracing = (order: string[], name: string): MiddlewareFactory => {
  return (next) => async (request, nextEvent) => {
    order.push(`${name}:in`);
    const response = await next(request, nextEvent);
    order.push(`${name}:out`);
    return response;
  };
};

describe("chain", () => {
  it("returns a next response for an empty chain", async () => {
    const middleware = chain([]);

    const response = await middleware(makeRequest("/"), event);

    expect(response?.status).toBe(200);
    expect(response?.headers.get("location")).toBeNull();
  });

  it("runs the first factory as the outermost middleware", async () => {
    const order: string[] = [];
    const middleware = chain([
      makeTracing(order, "outer"),
      makeTracing(order, "inner"),
    ]);

    await middleware(makeRequest("/"), event);

    expect(order).toEqual(["outer:in", "inner:in", "inner:out", "outer:out"]);
  });
});
