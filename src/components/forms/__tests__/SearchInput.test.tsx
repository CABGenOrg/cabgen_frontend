import "@testing-library/jest-dom";
import { describe, expect, it, vi, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SearchInput from "../SearchInput";

describe("SearchInput", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("debounces typed input and calls onSearch", () => {
    vi.useFakeTimers();
    const onSearch = vi.fn();
    render(<SearchInput onSearch={onSearch} placeholder="Buscar..." />);

    const input = screen.getByPlaceholderText("Buscar...");
    fireEvent.change(input, { target: { value: "ecoli" } });
    expect(onSearch).not.toHaveBeenCalled();

    vi.advanceTimersByTime(300);
    expect(onSearch).toHaveBeenCalledWith("ecoli");
  });

  it("syncs when external value changes and clears immediately on clear click", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const { rerender } = render(
      <SearchInput value="initial" onSearch={onSearch} clearLabel="Clear" />,
    );

    const input = screen.getByRole("textbox");
    expect(input).toHaveValue("initial");

    rerender(
      <SearchInput value="restored" onSearch={onSearch} clearLabel="Clear" />,
    );
    expect(input).toHaveValue("restored");

    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(input).toHaveValue("");
    expect(onSearch).toHaveBeenCalledWith("");
  });
});
