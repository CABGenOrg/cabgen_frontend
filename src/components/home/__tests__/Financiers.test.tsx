import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Financiers from "../Financiers";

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
        Financiers: {
          sectionTitle: "Financiadores",
        },
      },
    },
  }),
}));

describe("Financiers - Rendering", () => {
  it("renders translated section title", () => {
    render(<Financiers lang="pt" />);
    expect(
      screen.getByRole("heading", { name: "Financiadores" }),
    ).toBeTruthy();
  });

  it("renders all four financier logos", () => {
    render(<Financiers lang="pt" />);
    const imgs = screen.getAllByTestId("image") as HTMLImageElement[];
    expect(imgs).toHaveLength(4);
    expect(imgs.map((img) => img.getAttribute("src"))).toEqual([
      "/Home/min_saude.png",
      "/Home/cnpq.png",
      "/Home/fiocruz.png",
      "/Home/inova_fiocruz.png",
    ]);
    expect(imgs[0]?.getAttribute("alt")).toBe("Ministério da Saúde logo");
    expect(imgs[1]?.getAttribute("alt")).toBe("CNPQ logo");
    expect(imgs[2]?.getAttribute("alt")).toBe("Fiocruz logo");
    expect(imgs[3]?.getAttribute("alt")).toBe("Inova Fiocruz logo");
  });

  it("uses section id for anchor navigation", () => {
    const { container } = render(<Financiers lang="pt" />);
    expect(container.querySelector('section[id="financiers"]')).toBeTruthy();
  });
});
