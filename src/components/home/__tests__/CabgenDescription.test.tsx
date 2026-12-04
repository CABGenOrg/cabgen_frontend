import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import CabgenDescription from "../CabgenDescription";

vi.mock("next/image", () => ({
  default: ({ src, alt }: Record<string, unknown>) => (
    // eslint-disable-next-line @next/next/no-img-element -- plain img is the mock target
    <img src={src as string} alt={alt as string} data-testid="image" />
  ),
}));

vi.mock("@/i18n/getTranslateServer", () => ({
  getTranslateServer: () => ({
    dictionary: {
      Home: {
        CabgenDescription: {
          description: "O CABGen é uma plataforma de vigilância genômica.",
          articleBtn: "Ler artigo",
        },
      },
    },
  }),
}));

describe("CabgenDescription - Rendering", () => {
  it("renders translated description and article button", () => {
    render(<CabgenDescription lang="pt" />);
    expect(
      screen.getByText("O CABGen é uma plataforma de vigilância genômica."),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Ler artigo" }),
    ).toBeTruthy();
  });

  it("renders article button linking to the Frontiers article", () => {
    render(<CabgenDescription lang="pt" />);
    const btn = screen.getByRole("button", { name: "Ler artigo" });
    const link = btn.closest("a") as HTMLAnchorElement;
    expect(link.getAttribute("href")).toBe(
      "https://www.frontiersin.org/journals/microbiology/articles/10.3389/fmicb.2022.893474/full",
    );
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("renders signature image", () => {
    render(<CabgenDescription lang="pt" />);
    const img = screen.getByTestId("image") as HTMLImageElement;
    expect(img.getAttribute("src")).toBe("/Home/signature_cabgen_dark.png");
    expect(img.getAttribute("alt")).toBe("cagben signature");
  });

  it("uses section id for anchor navigation", () => {
    const { container } = render(<CabgenDescription lang="pt" />);
    expect(
      container.querySelector('section[id="cagben-description"]'),
    ).toBeTruthy();
  });
});
