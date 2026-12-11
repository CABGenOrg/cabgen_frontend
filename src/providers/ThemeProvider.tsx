"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";

export type Theme = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: Theme) => void;
}

const STORAGE_KEY = "theme";
export const THEME_COOKIE_NAME = "CABGEN_THEME";
const DARK_QUERY = "(prefers-color-scheme: dark)";

const listeners = new Set<() => void>();

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }
  return window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

function readStoredTheme(defaultTheme: Theme = "system"): Theme {
  if (typeof window === "undefined") return defaultTheme;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === "light" || raw === "dark" || raw === "system") {
      return raw;
    }
  } catch {}
  return defaultTheme;
}

function resolveTheme(theme: Theme, enableSystem: boolean): ResolvedTheme {
  if (theme === "system") {
    return enableSystem ? getSystemTheme() : "light";
  }
  return theme;
}

function applyThemeToDom(
  resolved: ResolvedTheme,
  disableTransitionOnChange: boolean,
) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  let cleanupStyle: HTMLStyleElement | null = null;

  if (disableTransitionOnChange && typeof document.head !== "undefined") {
    cleanupStyle = document.createElement("style");
    cleanupStyle.appendChild(
      document.createTextNode(
        "*,*::before,*::after{-webkit-transition:none!important;-moz-transition:none!important;-o-transition:none!important;-ms-transition:none!important;transition:none!important}",
      ),
    );
    document.head.appendChild(cleanupStyle);
  }

  root.classList.remove("light", "dark");
  root.classList.add(resolved);
  root.style.colorScheme = resolved;

  try {
    document.cookie = `${THEME_COOKIE_NAME}=${resolved}; Path=/; Max-Age=31536000; SameSite=Lax`;
  } catch {}

  if (cleanupStyle) {
    window.getComputedStyle(document.body);
    setTimeout(() => {
      cleanupStyle?.parentNode?.removeChild(cleanupStyle);
    }, 1);
  }
}

function subscribeThemeStore(callback: () => void) {
  listeners.add(callback);

  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };

  let mediaQuery: MediaQueryList | null = null;
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
    if (typeof window.matchMedia === "function") {
      mediaQuery = window.matchMedia(DARK_QUERY);
      mediaQuery.addEventListener("change", callback);
    }
  }

  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
    mediaQuery?.removeEventListener("change", callback);
  };
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "system",
  resolvedTheme: "light",
  setTheme: () => {},
});

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
  enableSystem?: boolean;
  disableTransitionOnChange?: boolean;
  initialResolvedTheme?: ResolvedTheme;
}

export const ThemeProvider = ({
  children,
  defaultTheme = "system",
  enableSystem = true,
  disableTransitionOnChange = false,
  initialResolvedTheme,
}: ThemeProviderProps) => {
  const theme = useSyncExternalStore(
    subscribeThemeStore,
    () => readStoredTheme(defaultTheme),
    () => defaultTheme,
  );

  const resolvedTheme = useSyncExternalStore(
    subscribeThemeStore,
    () => resolveTheme(readStoredTheme(defaultTheme), enableSystem),
    () => initialResolvedTheme ?? (defaultTheme === "dark" ? "dark" : "light"),
  );

  useEffect(() => {
    applyThemeToDom(resolvedTheme, disableTransitionOnChange);
  }, [resolvedTheme, disableTransitionOnChange]);

  const setTheme = useCallback(
    (nextTheme: Theme) => {
      try {
        window.localStorage.setItem(STORAGE_KEY, nextTheme);
      } catch {}
      applyThemeToDom(
        resolveTheme(nextTheme, enableSystem),
        disableTransitionOnChange,
      );
      notifyListeners();
    },
    [enableSystem, disableTransitionOnChange],
  );

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
