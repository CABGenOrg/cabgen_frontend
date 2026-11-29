import { cache } from "react";
import { cookies, headers } from "next/headers";
import { getInternalApiUrl } from "@/lib/runtimeConfig";
import { AUTH_ENDPOINTS } from "@/redux/services/auth/authEndpoints";
import type { User } from "@/providers/AuthContext";

export type ServerAuthState =
  | { status: "authenticated"; user: User }
  | { status: "unauthenticated" }
  | { status: "needs_refresh" }
  | { status: "error" };

async function fetchMe(apiUrl: string, cookieHeader: string) {
  return fetch(`${apiUrl}${AUTH_ENDPOINTS.ME}`, {
    headers: { Cookie: cookieHeader },
    cache: "no-store",
  });
}

async function resolveInternalApiUrl(): Promise<string> {
  const raw = getInternalApiUrl().replace(/\/+$/, "");
  if (!raw) return "";
  if (raw.startsWith("/")) {
    const reqHeaders = await headers();
    const proto = reqHeaders.get("x-forwarded-proto") || "http";
    const host = reqHeaders.get("x-forwarded-host") || reqHeaders.get("host");
    return host ? `${proto}://${host}${raw}` : "";
  }
  return raw;
}

function extractAccessCookie(res: Response): string | undefined {
  const setCookies =
    typeof res.headers.getSetCookie === "function"
      ? res.headers.getSetCookie()
      : [res.headers.get("set-cookie") ?? ""];
  for (const cookie of setCookies) {
    const match = cookie.match(/AccessCookie=([^;]+)/);
    if (match?.[1]) return match[1];
  }
  return undefined;
}

export const getServerAuthState = cache(async (): Promise<ServerAuthState> => {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("AccessCookie")?.value;
  const refreshToken = cookieStore.get("RefreshCookie")?.value;

  if (!accessToken && !refreshToken) {
    return { status: "unauthenticated" };
  }

  const apiUrl = await resolveInternalApiUrl();
  if (!apiUrl) {
    console.error(
      "[serverAuth] Missing API URL (INTERNAL_API_URL / API_URL / NEXT_PUBLIC_API_URL)",
    );
    return { status: "error" };
  }

  let cookieHeader = cookieStore
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");

  try {
    let res = await fetchMe(apiUrl, cookieHeader);

    if (res.status === 403 && refreshToken) {
      const refreshRes = await fetch(`${apiUrl}${AUTH_ENDPOINTS.REFRESH}`, {
        method: "POST",
        headers: { Cookie: cookieHeader },
        cache: "no-store",
      });

      if (refreshRes.ok) {
        const newAccess = extractAccessCookie(refreshRes);
        if (newAccess) {
          cookieHeader = cookieHeader
            .split("; ")
            .filter((c) => !c.startsWith("AccessCookie="))
            .concat(`AccessCookie=${newAccess}`)
            .join("; ");
        }
        res = await fetchMe(apiUrl, cookieHeader);
      }
    }

    if (res.status === 403) {
      console.warn("[serverAuth] /auth/me returned 403", {
        hasRefreshCookie: Boolean(refreshToken),
      });
      return { status: "needs_refresh" };
    }

    if (res.status === 401) {
      return { status: "unauthenticated" };
    }

    if (!res.ok) {
      console.warn("[serverAuth] /auth/me returned non-OK status:", res.status);
      return { status: "error" };
    }

    const json = (await res.json()) as { data?: User };
    if (!json?.data) {
      return { status: "unauthenticated" };
    }

    return { status: "authenticated", user: json.data };
  } catch (err) {
    console.error("[serverAuth] Failed to fetch /auth/me:", {
      url: `${apiUrl}${AUTH_ENDPOINTS.ME}`,
      error: err instanceof Error ? err.message : String(err),
      cause:
        err instanceof Error && err.cause instanceof Error
          ? err.cause.message
          : undefined,
    });
    return { status: "error" };
  }
});

export const getServerUser = cache(async (): Promise<User | null> => {
  const state = await getServerAuthState();
  return state.status === "authenticated" ? state.user : null;
});
