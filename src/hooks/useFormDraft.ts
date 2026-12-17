"use client";

import { useCallback, useEffect, useRef } from "react";
import type { FieldValues, Path, UseFormReturn } from "react-hook-form";

const DRAFT_PREFIX = "cabgen:draft:";
const DEFAULT_DEBOUNCE_MS = 300;

export interface UseFormDraftOptions<T extends FieldValues> {
  enabled?: boolean;
  exclude?: ReadonlyArray<Path<T>>;
  debounceMs?: number;
}

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  !(value instanceof Date) &&
  !(typeof File !== "undefined" && value instanceof File) &&
  !(typeof FileList !== "undefined" && value instanceof FileList);

const sanitizeValue = (value: unknown): unknown => {
  if (
    value === undefined ||
    typeof value === "function" ||
    typeof value === "symbol"
  ) {
    return undefined;
  }
  if (
    (typeof File !== "undefined" && value instanceof File) ||
    (typeof FileList !== "undefined" && value instanceof FileList)
  ) {
    return undefined;
  }
  if (Array.isArray(value)) {
    return value
      .map((item) => sanitizeValue(item))
      .filter((item) => item !== undefined);
  }
  if (isPlainObject(value)) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      const cleaned = sanitizeValue(v);
      if (cleaned !== undefined) {
        out[k] = cleaned;
      }
    }
    return out;
  }
  return value;
};

const sanitizeDraft = (
  values: Record<string, unknown>,
  exclude: ReadonlyArray<string>,
): Record<string, unknown> => {
  const excluded = new Set(exclude);
  const out: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(values)) {
    if (excluded.has(key)) continue;
    const cleaned = sanitizeValue(value);
    if (cleaned !== undefined) {
      out[key] = cleaned;
    }
  }

  return out;
};

const hasNonEmptyValue = (value: unknown): boolean => {
  if (value === null || value === undefined || value === "" || value === false) {
    return false;
  }
  if (Array.isArray(value)) {
    return value.some(hasNonEmptyValue);
  }
  if (isPlainObject(value)) {
    return Object.values(value).some(hasNonEmptyValue);
  }
  return true;
};

const readStorage = (storageKey: string): Record<string, unknown> | null => {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isPlainObject(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

const writeStorage = (storageKey: string, data: Record<string, unknown>) => {
  if (typeof window === "undefined") return;
  try {
    if (hasNonEmptyValue(data)) {
      window.sessionStorage.setItem(storageKey, JSON.stringify(data));
    } else {
      window.sessionStorage.removeItem(storageKey);
    }
  } catch {
    // Ignore storage quota or privacy mode errors.
  }
};

const removeStorage = (storageKey: string) => {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(storageKey);
  } catch {
    // Ignore storage access errors.
  }
};

export function useFormDraft<T extends FieldValues>(
  form: UseFormReturn<T>,
  key: string,
  options: UseFormDraftOptions<T> = {},
): { clearDraft: () => void } {
  const { enabled = true, exclude = [], debounceMs = DEFAULT_DEBOUNCE_MS } = options;
  const storageKey = `${DRAFT_PREFIX}${key}`;

  const formRef = useRef(form);
  const excludeRef = useRef<ReadonlyArray<string>>(exclude);

  useEffect(() => {
    formRef.current = form;
    excludeRef.current = exclude;
  });

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingValuesRef = useRef<Record<string, unknown> | null>(null);

  const clearDraft = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    pendingValuesRef.current = null;
    removeStorage(storageKey);
  }, [storageKey]);

  useEffect(() => {
    if (!enabled) return;

    const stored = readStorage(storageKey);
    if (!stored) return;

    const sanitized = sanitizeDraft(stored, excludeRef.current);
    if (!hasNonEmptyValue(sanitized)) return;

    const merged = {
      ...formRef.current.getValues(),
      ...sanitized,
    } as T;
    formRef.current.reset(merged);
  }, [enabled, storageKey]);

  useEffect(() => {
    if (!enabled) return;

    const subscription = formRef.current.watch((values, info) => {
      if (!info?.name) return;

      const snapshot = isPlainObject(values) ? values : {};
      pendingValuesRef.current = snapshot;

      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }

      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        const pending = pendingValuesRef.current;
        pendingValuesRef.current = null;
        if (!pending) return;

        const sanitized = sanitizeDraft(pending, excludeRef.current);
        writeStorage(storageKey, sanitized);
      }, debounceMs);
    });

    return () => {
      subscription.unsubscribe();
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
        if (pendingValuesRef.current) {
          const sanitized = sanitizeDraft(
            pendingValuesRef.current,
            excludeRef.current,
          );
          pendingValuesRef.current = null;
          writeStorage(storageKey, sanitized);
        }
      }
    };
  }, [enabled, storageKey, debounceMs]);

  return { clearDraft };
}
