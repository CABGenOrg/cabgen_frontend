import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import StatCard from "../StatCard";

describe("StatCard", () => {
  it("renders value and label", () => {
    render(<StatCard icon={<span>Icon</span>} value={42} label="Amostras" />);
    expect(screen.getByText("42")).toBeTruthy();
    expect(screen.getByText("Amostras")).toBeTruthy();
  });

  it("calls onClick on click and shows pointer cursor", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { container } = render(
      <StatCard icon={<span>Icon</span>} value={1} label="Total" onClick={onClick} />,
    );
    expect(container.firstElementChild?.className).toContain("cursor-pointer");
    await user.click(screen.getByText("Total"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("has no pointer cursor without onClick", () => {
    const { container } = render(
      <StatCard icon={<span>Icon</span>} value={1} label="Total" />,
    );
    expect(container.firstElementChild?.className).not.toContain("cursor-pointer");
  });
});
