import "@testing-library/jest-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import { render, screen } from "@testing-library/react";
import StoreProvider, { useApiUrl } from "../StoreProvider";

const mocks = vi.hoisted(() => ({
  makeStore: vi.fn(),
}));

vi.mock("@/redux/store/store", () => ({
  makeStore: mocks.makeStore,
}));

const Probe = () => {
  const apiUrl = useApiUrl();
  return <span>{apiUrl}</span>;
};

describe("StoreProvider", () => {
  beforeEach(() => {
    mocks.makeStore.mockReset();
    mocks.makeStore.mockImplementation(
      () => configureStore({ reducer: { dummy: (state = null) => state } }), // real store so react-redux Provider accepts it
    );
  });

  it("renders children", () => {
    render(
      <StoreProvider apiUrl="http://localhost/api">
        <div>content</div>
      </StoreProvider>,
    );
    expect(screen.getByText("content")).toBeInTheDocument();
  });

  it("creates the store once with the given api url", () => {
    const { rerender } = render(
      <StoreProvider apiUrl="http://localhost/api">
        <div>content</div>
      </StoreProvider>,
    );
    rerender(
      <StoreProvider apiUrl="http://localhost/api">
        <div>other</div>
      </StoreProvider>,
    );
    expect(mocks.makeStore).toHaveBeenCalledTimes(1);
    expect(mocks.makeStore).toHaveBeenCalledWith("http://localhost/api");
  });

  it("useApiUrl returns the api url inside provider", () => {
    render(
      <StoreProvider apiUrl="http://localhost/api">
        <Probe />
      </StoreProvider>,
    );
    expect(screen.getByText("http://localhost/api")).toBeInTheDocument();
  });

  it("useApiUrl returns empty string outside provider", () => {
    const { container } = render(<Probe />);
    expect(container.textContent).toBe("");
  });
});
