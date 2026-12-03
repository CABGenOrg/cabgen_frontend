import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import CabgenResults from "../CabgenResults";

vi.mock("next/image", () => ({
  default: ({ src, alt }: Record<string, unknown>) => (
    // eslint-disable-next-line @next/next/no-img-element -- plain img is the mock target
    <img src={src as string} alt={alt as string} data-testid="image" />
  ),
}));

vi.mock("@/i18n/getTranslateServer", () => ({
  getTranslateServer: () => ({
    dictionary: {
      About: {
        CabgenResults: {
          sectionTitle: "Resultados",
        },
      },
    },
  }),
}));

const getHeadingSpans = () =>
  Array.from(
    screen.getByText("CABGen").closest("h2")?.children ?? [],
  ) as HTMLElement[];

describe("CabgenResults - Heading order by locale", () => {
  it("puts subtitle first on non-english locales", () => {
    render(<CabgenResults lang="pt" />);
    const spans = getHeadingSpans();
    expect(spans[0].textContent).toBe("Resultados");
    expect(spans[1].textContent).toBe("CABGen");
  });

  it("puts CABGen first on english locale", () => {
    render(<CabgenResults lang="en" />);
    const spans = getHeadingSpans();
    expect(spans[0].textContent).toBe("CABGen");
    expect(spans[1].textContent).toBe("Resultados");
  });
});

describe("CabgenResults - Rendering", () => {
  it("renders result example image", () => {
    render(<CabgenResults lang="pt" />);
    const img = screen.getByTestId("image") as HTMLImageElement;
    expect(img.getAttribute("src")).toBe("/About/cabgen_result.png");
    expect(img.getAttribute("alt")).toBe("cabgen result example");
  });

  it("uses section id for anchor navigation", () => {
    const { container } = render(<CabgenResults lang="pt" />);
    expect(container.querySelector('section[id="cabgen-pipeline"]')).toBeTruthy();
  });
});
