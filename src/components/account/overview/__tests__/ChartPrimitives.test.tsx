import "@testing-library/jest-dom";
import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { HorizontalBarChartCard } from "../ChartPrimitives";

describe("HorizontalBarChartCard - ranked species view", () => {
  const speciesData = [
    { name: "Klebsiella pneumoniae", value: 12, fill: "#0A6354" },
    { name: "Acinetobacter baumannii", value: 5, fill: "#59A5D8" },
    { name: "Outros", value: 3, fill: "#34B290" },
  ];

  it("renders full species names, counts and percentages without clipping", () => {
    render(
      <HorizontalBarChartCard
        title="Principais espécies"
        data={speciesData}
        variant="ranked"
        italicLabels
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Principais espécies" }),
    ).toBeTruthy();

    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(3);

    expect(within(items[0]).getByText("Klebsiella pneumoniae")).toHaveClass(
      "italic",
    );
    expect(within(items[0]).getByText("12 (60%)")).toBeTruthy();

    expect(within(items[1]).getByText("Acinetobacter baumannii")).toHaveClass(
      "italic",
    );
    expect(within(items[1]).getByText("5 (25%)")).toBeTruthy();

    const outrosLabel = within(items[2]).getByText("Outros");
    expect(outrosLabel).not.toHaveClass("italic");
    expect(within(items[2]).getByText("3 (15%)")).toBeTruthy();
  });

  it("sets proportional bar widths relative to max value", () => {
    const { container } = render(
      <HorizontalBarChartCard
        title="Espécies"
        data={[
          { name: "Escherichia coli", value: 10, fill: "#0A6354" },
          { name: "Pseudomonas aeruginosa", value: 5, fill: "#59A5D8" },
          { name: "Zero", value: 0, fill: "#34B290" },
        ]}
        variant="ranked"
      />,
    );

    const bars = container.querySelectorAll(".h-2\\.5 > div");
    expect(bars).toHaveLength(3);
    expect((bars[0] as HTMLElement).style.width).toBe("100%");
    expect((bars[1] as HTMLElement).style.width).toBe("50%");
    expect((bars[2] as HTMLElement).style.width).toBe("0%");
  });
});
