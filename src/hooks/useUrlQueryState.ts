"use client";

import { useCallback, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { i18n } from "@/i18n/i18n.config";

const localePrefixRegex = new RegExp(`^/(${i18n.locales.join("|")})(?=/|$)`);

export function stripLocalePrefix(path: string): string {
  return path.replace(localePrefixRegex, "") || "/";
}

export function sanitizeReturnTo(
  raw: string | null | undefined,
  fallback: string,
): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (
    !trimmed ||
    /[\u0000-\u001F\u007F\\]/.test(trimmed) ||
    trimmed.startsWith("//") ||
    trimmed.includes("://")
  ) {
    return fallback;
  }
  const normalized = stripLocalePrefix(trimmed);
  if (!/^\/account($|\/|\?)/.test(normalized)) {
    return fallback;
  }
  return normalized;
}

export function buildReturnToHref(
  basePath: string,
  queryString: string,
): string {
  const normalizedBase = stripLocalePrefix(basePath);
  return queryString ? `${normalizedBase}?${queryString}` : normalizedBase;
}

export function parsePositiveInt(
  value: string | undefined,
  fallback = 1,
): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : fallback;
}

function parseFromSearch<T extends Record<string, string>>(
  searchKey: string,
  defaults: T,
): T {
  const sp = new URLSearchParams(searchKey);
  const result = { ...defaults };
  for (const key of Object.keys(defaults) as (keyof T)[]) {
    const param = sp.get(String(key));
    if (param !== null) {
      result[key] = param as T[keyof T];
    }
  }
  return result;
}

export function useUrlQueryState<T extends Record<string, string>>(defaults: T) {
  const searchParams = useSearchParams();
  const pathname = usePathname() ?? "/";
  const router = useRouter();

  const searchKey = searchParams?.toString() ?? "";
  const defaultsKey = JSON.stringify(defaults);
  const stableDefaults = useMemo(
    () => JSON.parse(defaultsKey) as T,
    [defaultsKey],
  );

  const urlValues = useMemo(
    () => parseFromSearch(searchKey, stableDefaults),
    [searchKey, stableDefaults],
  );

  const [optimistic, setOptimistic] = useState<{
    forSearchKey: string;
    values: T;
  } | null>(null);

  const values =
    optimistic && optimistic.forSearchKey === searchKey
      ? optimistic.values
      : urlValues;

  const setParams = useCallback(
    (updates: Partial<T>, options?: { replace?: boolean }) => {
      const next = { ...values, ...updates };
      setOptimistic({ forSearchKey: searchKey, values: next });

      const sp = new URLSearchParams(searchKey);
      for (const key of Object.keys(stableDefaults)) {
        const val = next[key];
        if (val === undefined || val === "" || val === stableDefaults[key]) {
          sp.delete(key);
        } else {
          sp.set(key, val);
        }
      }

      const qs = sp.toString();
      const nextUrl = qs ? `${pathname}?${qs}` : pathname;
      if (options?.replace === false) {
        router.push(nextUrl, { scroll: false });
      } else {
        router.replace(nextUrl, { scroll: false });
      }
    },
    [pathname, router, searchKey, values, stableDefaults],
  );

  const resetParams = useCallback(
    (options?: { replace?: boolean }) => {
      setParams({ ...stableDefaults }, options);
    },
    [setParams, stableDefaults],
  );

  const queryString = useMemo(() => {
    const sp = new URLSearchParams();
    for (const key of Object.keys(stableDefaults)) {
      const val = values[key];
      if (val && val !== stableDefaults[key]) {
        sp.set(key, val);
      }
    }
    return sp.toString();
  }, [values, stableDefaults]);

  return {
    values,
    setParams,
    resetParams,
    queryString,
  };
}
