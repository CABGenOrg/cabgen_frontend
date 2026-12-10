import {
  createApi,
  fetchBaseQuery,
  BaseQueryApi,
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
  FetchBaseQueryMeta,
} from "@reduxjs/toolkit/query/react";
import { AUTH_ENDPOINTS } from "../services/auth/authEndpoints";
import { i18n } from "@/i18n/i18n.config";

export interface StoreExtra {
  apiUrl: string;
}

const createRawBaseQuery = (apiUrl: string) =>
  fetchBaseQuery({
    baseUrl: apiUrl,
    credentials: "include",
    prepareHeaders: (headers) => {
      if (typeof window !== "undefined") {
        const locale = window.location.pathname.split("/")[1];
        const validLocale = i18n.locales.includes(
          locale as (typeof i18n.locales)[number],
        )
          ? locale
          : document.cookie.match(/NEXT_LOCALE=([^;]+)/)?.[1];
        if (
          validLocale &&
          i18n.locales.includes(validLocale as (typeof i18n.locales)[number])
        ) {
          headers.set("Accept-Language", validLocale);
        }
      }
      return headers;
    },
  });

const baseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError,
  object,
  FetchBaseQueryMeta
> = (args, api, extraOptions) => {
  const apiUrl = (api.extra as StoreExtra | undefined)?.apiUrl ?? "";
  return createRawBaseQuery(apiUrl)(args, api, extraOptions);
};

export type ApiResponse<T> = { data: T; total_pages?: number };
export type Paged<T> = { data: T; total_pages: number };
export type ApiMessage = { message: string };
export type ApiError = { error: string };

let refreshPromise: Promise<boolean> | null = null;
let isLoggingOut = false;

const isPublicRoute = () => {
  if (typeof window === "undefined") return false;
  return !window.location.pathname.includes("/account");
};

const forceLogoutAndRedirect = async (
  api: BaseQueryApi,
  extraOptions: object,
) => {
  if (isLoggingOut || isPublicRoute()) return;
  isLoggingOut = true;
  await baseQuery(
    { url: AUTH_ENDPOINTS.LOGOUT, method: "POST" },
    api,
    extraOptions,
  );
  if (typeof window !== "undefined") {
    document.cookie = "AccessCookie=; Path=/; Max-Age=0";
    document.cookie = "RefreshCookie=; Path=/; Max-Age=0";
    /*
     ?expired=1 tells authMiddleware the tokens are dead — it must not
     bounce /login back to /account (otherwise an infinite redirect loop
     happens when the logout request also failed to clear the cookies).
    */
    window.location.href = "/login?expired=1";
  }
};

const baseQueryWithReauth = async (
  args: string | FetchArgs,
  api: BaseQueryApi,
  extraOptions: object,
) => {
  const url = typeof args === "string" ? args : args.url;
  const isAuthEndpoint =
    url === AUTH_ENDPOINTS.REFRESH || url === AUTH_ENDPOINTS.LOGOUT;

  if (url === AUTH_ENDPOINTS.LOGOUT) {
    isLoggingOut = true;
  }

  let result = await baseQuery(args, api, extraOptions);

  if (url === AUTH_ENDPOINTS.LOGIN && !result.error) {
    isLoggingOut = false;
  }

  const status = result.error?.status;

  if (result.error && !isAuthEndpoint && !isLoggingOut) {
    if (status === 403) {
      if (!refreshPromise) {
        refreshPromise = (async () => {
          const res = await baseQuery(
            { url: AUTH_ENDPOINTS.REFRESH, method: "POST" },
            api,
            extraOptions,
          );
          return !!res.meta?.response?.ok;
        })();
      }

      const ok = await refreshPromise;
      refreshPromise = null;

      if (ok) {
        result = await baseQuery(args, api, extraOptions);
      } else {
        await forceLogoutAndRedirect(api, extraOptions);
      }
    } else if (status === 401) {
      await forceLogoutAndRedirect(api, extraOptions);
    }
  }

  return result;
};

export const apiSlice = createApi({
  baseQuery: baseQueryWithReauth,
  endpoints: (builder) => ({}),
  tagTypes: [
    "Auth",
    "Samples",
    "Users",
    "Countries",
    "Origins",
    "Microorganisms",
    "SampleSources",
    "SelectOptions",
    "Sequencers",
    "Laboratories",
    "HealthServices",
    "Cities",
    "Analyses",
    "Tickets",
    "Metrics",
    "Audit",
    "Health",
  ],
});
