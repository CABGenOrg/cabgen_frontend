import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { CompressionStream } from "node:stream/web";

// vmThreads VM context lacks the browser CompressionStream global
globalThis.CompressionStream ??= CompressionStream as typeof globalThis.CompressionStream;

afterEach(() => {
  if (typeof window !== "undefined") {
    window.sessionStorage.clear();
  }
});
