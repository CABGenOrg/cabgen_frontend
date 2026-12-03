import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import CustomLink from "../CustomLink";

const mocks = vi.hoisted(() => ({
  language: "pt" as string,
}));

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => mocks.language,
}));

const getLink = () => screen.getByText("Home").closest("a") as HTMLAnchorElement;

describe("CustomLink - Locale", () => {
  it("keeps href as-is on default locale", () => {
    mocks.language = "pt";
    render(<CustomLink href="/dashboard">Home</CustomLink>);
    expect(getLink().getAttribute("href")).toBe("/dashboard");
  });

  it("prefixes path with locale when not default", () => {
    mocks.language = "en";
    render(<CustomLink href="/dashboard">Home</CustomLink>);
    expect(getLink().getAttribute("href")).toBe("/en/dashboard");
  });

  it("uses explicit lang prop over context language", () => {
    mocks.language = "pt";
    render(
      <CustomLink href="/dashboard" lang="es">
        Home
      </CustomLink>,
    );
    expect(getLink().getAttribute("href")).toBe("/es/dashboard");
  });

  it("keeps external http links unchanged", () => {
    mocks.language = "en";
    render(<CustomLink href="https://example.com">Home</CustomLink>);
    expect(getLink().getAttribute("href")).toBe("https://example.com");
  });

  it("keeps hash links unchanged", () => {
    mocks.language = "en";
    render(<CustomLink href="#section">Home</CustomLink>);
    expect(getLink().getAttribute("href")).toBe("#section");
  });
});

describe("CustomLink - Disabled", () => {
  it("blocks pointer events when disabled", () => {
    mocks.language = "pt";
    render(
      <CustomLink href="/dashboard" disabled>
        Home
      </CustomLink>,
    );
    expect(getLink().className).toContain("pointer-events-none");
  });

  it("keeps pointer events when not disabled", () => {
    mocks.language = "pt";
    render(<CustomLink href="/dashboard">Home</CustomLink>);
    expect(getLink().className).not.toContain("pointer-events-none");
  });
});
