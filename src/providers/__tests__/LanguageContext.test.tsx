import "@testing-library/jest-dom";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { LanguageProvider, useLanguage } from "../LanguageContext";

const Probe = () => {
  const lang = useLanguage();
  return <span>{lang}</span>;
};

describe("LanguageContext", () => {
  it.each(["pt", "en", "es"] as const)(
    "useLanguage returns %s inside provider",
    (lang) => {
      render(
        <LanguageProvider lang={lang}>
          <Probe />
        </LanguageProvider>,
      );
      expect(screen.getByText(lang)).toBeInTheDocument();
    },
  );

  it("useLanguage returns default locale outside provider", () => {
    render(<Probe />);
    expect(screen.getByText("pt")).toBeInTheDocument();
  });
});
