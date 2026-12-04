import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Banner from "../Banner";

vi.mock("@/i18n/getTranslateServer", () => ({
  getTranslateServer: () => ({
    dictionary: {
      Home: {
        Banner: {
          bannerTitle: "Plataforma CABGen",
        },
      },
    },
  }),
}));

describe("Banner - Rendering", () => {
  it("renders translated banner title", () => {
    render(<Banner lang="pt" />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Plataforma CABGen" }),
    ).toBeTruthy();
  });

  it("uses section id for anchor navigation", () => {
    const { container } = render(<Banner lang="pt" />);
    expect(container.querySelector('section[id="home-banner"]')).toBeTruthy();
  });

  it("applies background image with overlay", () => {
    const { container } = render(<Banner lang="pt" />);
    const section = container.querySelector("section") as HTMLElement;
    const bg = section.style.backgroundImage;
    expect(bg).toContain("linear-gradient");
    expect(bg).toContain("/Home/source.png");
  });
});
