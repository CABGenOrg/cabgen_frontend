import "@testing-library/jest-dom";
import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import {
  AdminOverviewSkeleton,
  BoxInfoSkeleton,
  ChartCardSkeleton,
  OverviewSkeleton,
  StatCardSkeleton,
  TableSkeleton,
} from "../Skeletons";

describe("Skeletons - Rendering", () => {
  it("renders StatCardSkeleton", () => {
    const { container } = render(<StatCardSkeleton />);
    expect(container.querySelectorAll(".animate-pulse").length).toBeGreaterThan(0);
  });

  it("renders ChartCardSkeleton", () => {
    const { container } = render(<ChartCardSkeleton />);
    expect(container.querySelectorAll(".animate-pulse").length).toBeGreaterThan(0);
  });

  it("renders BoxInfoSkeleton with 4 boxes", () => {
    const { container } = render(<BoxInfoSkeleton />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.children).toHaveLength(4);
  });

  it("renders OverviewSkeleton", () => {
    const { container } = render(<OverviewSkeleton />);
    expect(container.querySelectorAll(".animate-pulse").length).toBeGreaterThan(0);
  });

  it("renders AdminOverviewSkeleton", () => {
    const { container } = render(<AdminOverviewSkeleton />);
    expect(container.querySelectorAll(".animate-pulse").length).toBeGreaterThan(0);
  });
});

describe("Skeletons - TableSkeleton", () => {
  it("renders rows x columns cells", () => {
    const { container } = render(
      <table>
        <tbody>
          <TableSkeleton columns={3} rows={4} />
        </tbody>
      </table>,
    );
    expect(container.querySelectorAll("tr")).toHaveLength(4);
    expect(container.querySelectorAll("td")).toHaveLength(12);
  });

  it("defaults to 6 rows", () => {
    const { container } = render(
      <table>
        <tbody>
          <TableSkeleton columns={2} />
        </tbody>
      </table>,
    );
    expect(container.querySelectorAll("tr")).toHaveLength(6);
    expect(container.querySelectorAll("td")).toHaveLength(12);
  });
});
