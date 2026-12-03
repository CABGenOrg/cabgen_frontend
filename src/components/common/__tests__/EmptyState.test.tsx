import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EmptyState from "../EmptyState";

describe("EmptyState - Rendering", () => {
  it("renders title, description and action", () => {
    render(
      <EmptyState
        title="No data"
        description="Add your first sample"
        action={<button>Go</button>}
      />,
    );
    expect(screen.getByText("No data")).toBeTruthy();
    expect(screen.getByText("Add your first sample")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Go" })).toBeTruthy();
  });

  it("omits optional props when not provided", () => {
    render(<EmptyState />);
    expect(screen.queryByRole("heading")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("renders custom icon instead of default", () => {
    const { container } = render(
      <EmptyState icon={<span data-testid="custom-icon" />} title="No data" />,
    );
    expect(screen.getByTestId("custom-icon")).toBeTruthy();
    // Default Inbox icon replaced
    expect(container.querySelector("svg.lucide-inbox")).toBeNull();
  });
});

describe("EmptyState - Action", () => {
  it("runs action callback on click", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<EmptyState action={<button onClick={onClick}>Go</button>} />);
    await user.click(screen.getByRole("button", { name: "Go" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
