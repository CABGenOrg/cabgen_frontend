const readRuntimeEnv = (key: string): string => process.env[key]?.trim() ?? "";

export const getServerApiUrl = (): string =>
  readRuntimeEnv("API_URL") || readRuntimeEnv("NEXT_PUBLIC_API_URL");

export const getInternalApiUrl = (): string =>
  readRuntimeEnv("INTERNAL_API_URL") || getServerApiUrl();

export interface PublicRuntimeConfig {
  apiUrl: string;
  officialUrl: string;
  warningKey: string;
}

export const getPublicRuntimeConfig = (): PublicRuntimeConfig => ({
  apiUrl: getServerApiUrl(),
  officialUrl:
    readRuntimeEnv("OFFICIAL_URL") ||
    readRuntimeEnv("NEXT_PUBLIC_OFFICIAL_URL"),
  warningKey:
    readRuntimeEnv("WARNING_KEY") || readRuntimeEnv("NEXT_PUBLIC_WARNING_KEY"),
});
