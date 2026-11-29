import { NextFetchEvent, NextMiddleware, NextRequest } from "next/server";
import { MiddlewareFactory } from "./chain";
import { buildCspHeader } from "@/lib/csp";

const securityHeadersMiddleware: MiddlewareFactory = (next: NextMiddleware) => {
  return async (request: NextRequest, _next: NextFetchEvent) => {
    const response = await next(request, _next);
    if (response) {
      response.headers.set("Content-Security-Policy", buildCspHeader());
    }
    return response;
  };
};

export default securityHeadersMiddleware;
