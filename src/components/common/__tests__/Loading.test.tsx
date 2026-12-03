import "@testing-library/jest-dom";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import Loading from "../Loading";

describe("Loading", () => {
  it("renders with status role and accessible label", () => {
    render(<Loading />);
    expect(screen.getByRole("status", { name: "Loading" })).toBeTruthy();
  });
});
