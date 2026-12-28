import type { Locale } from "@/i18n/i18n.config";

export const switchLocale = async (
  locale: Locale,
  targetUrl: string,
  navigate: (url: string) => void = (url) => window.location.assign(url),
): Promise<void> => {
  try {
    await fetch("/api/locale", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ locale }),
    });
  } catch {
    // Fall through to navigation even if the cookie POST fails
  }
  navigate(targetUrl);
};
