import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ErrorState from "../ErrorState";

describe("ErrorState - Rendering", () => {
  it("renders title and description", () => {
    render(<ErrorState title="Error" description="Failed to load" />);
    expect(screen.getByText("Error")).toBeTruthy();
    expect(screen.getByText("Failed to load")).toBeTruthy();
  });

  it("omits optional props when not provided", () => {
    render(<ErrorState />);
    expect(screen.queryByRole("heading")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("ErrorState - Retry", () => {
  it("calls onRetry when retry button clicked", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<ErrorState title="Error" retryLabel="Retry" onRetry={onRetry} />);
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("does not render retry button without onRetry", () => {
    render(<ErrorState title="Error" retryLabel="Retry" />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("does not render retry button without retryLabel", () => {
    const onRetry = vi.fn();
    render(<ErrorState title="Error" onRetry={onRetry} />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
