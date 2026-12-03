import {
  NextFetchEvent,
  NextMiddleware,
  NextRequest,
  NextResponse,
} from "next/server";
import { vi } from "vitest";

export const event = undefined as unknown as NextFetchEvent;

export const makeRequest = (
  path: string,
  init: {
    headers?: Record<string, string>;
    cookies?: Record<string, string>;
  } = {},
) => {
  const headers = new Headers(init.headers);
  for (const [name, value] of Object.entries(init.cookies ?? {})) {
    const existing = headers.get("cookie");
    const cookie = `${name}=${value}`;
    headers.set("cookie", existing ? `${existing}; ${cookie}` : cookie);
  }
  return new NextRequest(`http://localhost:3000${path}`, { headers });
};

export const makeNext = () => {
  const next = vi.fn(() => NextResponse.next());
  return next as unknown as NextMiddleware & typeof next;
};
