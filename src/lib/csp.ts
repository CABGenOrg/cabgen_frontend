import { getServerApiUrl } from "./runtimeConfig";

export const extractOrigin = (rawUrl: string | undefined): string | null => {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
};

export const generateCspNonce = (): string => {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Buffer.from(bytes).toString("base64");
};

export const buildCspHeader = (nonce?: string): string => {
  const isProd = process.env.NODE_ENV === "production";
  const apiOrigin = extractOrigin(getServerApiUrl());
  const microreactOrigin = extractOrigin(process.env.MICROREACT_URL);

  const scriptSrc = nonce
    ? isProd
      ? `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`
      : `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'unsafe-eval'`
    : isProd
      ? "script-src 'self'"
      : "script-src 'self' 'unsafe-eval'";

  const connectSources = ["'self'"];
  if (apiOrigin) connectSources.push(apiOrigin);
  if (!isProd) connectSources.push("ws:", "wss:");

  const directives = [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data: https://fonts.gstatic.com",
    `connect-src ${connectSources.join(" ")}`,
    `frame-src ${microreactOrigin ?? "'none'"}`,
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ];

  if (isProd) {
    directives.push("upgrade-insecure-requests");
  }

  return directives.join("; ");
};
