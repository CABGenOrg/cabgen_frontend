import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import CabgenPipeline from "../CabgenPipeline";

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
        CabgenPipeline: {
          sectionTitle: "Pipeline",
        },
      },
    },
  }),
}));

describe("CabgenPipeline - Rendering", () => {
  it("renders translated section title with CABGen name", () => {
    render(<CabgenPipeline lang="pt" />);
    expect(screen.getByText("Pipeline")).toBeTruthy();
    expect(screen.getByText("CABGen")).toBeTruthy();
  });

  it("renders pipeline image", () => {
    render(<CabgenPipeline lang="pt" />);
    const img = screen.getByTestId("image") as HTMLImageElement;
    expect(img.getAttribute("src")).toBe("/About/cabgen_pipeline.svg");
    expect(img.getAttribute("alt")).toBe("cabgen pipeline");
  });

  it("uses section id for anchor navigation", () => {
    const { container } = render(<CabgenPipeline lang="pt" />);
    expect(container.querySelector('section[id="cabgen-pipeline"]')).toBeTruthy();
  });
});
