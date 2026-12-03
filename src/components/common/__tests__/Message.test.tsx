import "@testing-library/jest-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import Message from "../Message";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("Message - Rendering", () => {
  it("renders message with alert role", () => {
    render(<Message msg="Something failed" type="error" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Something failed");
  });

  it.each(["error", "warning", "success"] as const)("renders %s message", (type) => {
    render(<Message msg={`A ${type} message`} type={type} />);
    expect(screen.getByRole("alert")).toHaveTextContent(`A ${type} message`);
  });
});

describe("Message - Timeout", () => {
  it("stays visible before timeout", () => {
    render(<Message msg="Something failed" type="error" />);
    act(() => {
      vi.advanceTimersByTime(9999);
    });
    expect(screen.getByRole("alert").className).not.toContain("hidden");
  });

  it("hides message after 10 seconds", () => {
    render(<Message msg="Something failed" type="error" />);
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(screen.getByRole("alert").className).toContain("hidden");
  });

  it("stays visible when timeout disabled", () => {
    render(<Message msg="Something failed" type="error" timeout={false} />);
    act(() => {
      vi.advanceTimersByTime(30000);
    });
    expect(screen.getByRole("alert").className).not.toContain("hidden");
  });
});
