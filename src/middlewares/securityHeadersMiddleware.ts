import { NextFetchEvent, NextMiddleware, NextRequest } from "next/server";
import { MiddlewareFactory } from "./chain";
import { buildCspHeader, generateCspNonce } from "@/lib/csp";

const securityHeadersMiddleware: MiddlewareFactory = (next: NextMiddleware) => {
  return async (request: NextRequest, _next: NextFetchEvent) => {
    const nonce = generateCspNonce();
    const csp = buildCspHeader(nonce);
    request.headers.set("x-nonce", nonce);
    request.headers.set("Content-Security-Policy", csp);

    const response = await next(request, _next);
    if (response) {
      response.headers.set("Content-Security-Policy", csp);
    }
    return response;
  };
};

export default securityHeadersMiddleware;
