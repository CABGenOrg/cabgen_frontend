import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Pagination from "../Pagination";

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      General: {
        pagination: {
          page: "Página {page} de {total}",
          previous: "Anterior",
          next: "Próximo",
        },
      },
    },
  }),
}));

const baseProps = {
  page: 1,
  totalPages: 5,
  onChange: () => {},
};

describe("Pagination - Rendering", () => {
  it("renders nothing when totalPages is 1", () => {
    const { container } = render(
      <Pagination {...baseProps} totalPages={1} />,
    );
    expect(container.textContent).toBe("");
  });

  it("renders nothing when totalPages is 0", () => {
    const { container } = render(
      <Pagination {...baseProps} totalPages={0} />,
    );
    expect(container.textContent).toBe("");
  });

  it("renders current page and total", () => {
    render(<Pagination {...baseProps} page={3} />);
    expect(screen.getByText("Página 3 de 5")).toBeTruthy();
  });
});

describe("Pagination - Navigation", () => {
  it("disables previous button on first page", () => {
    render(<Pagination {...baseProps} page={1} />);
    expect(screen.getByRole("button", { name: "Anterior" })).toBeDisabled();
  });

  it("disables next button on last page", () => {
    render(<Pagination {...baseProps} page={5} />);
    expect(screen.getByRole("button", { name: "Próximo" })).toBeDisabled();
  });

  it("enables both buttons on middle page", () => {
    render(<Pagination {...baseProps} page={3} />);
    expect(screen.getByRole("button", { name: "Anterior" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Próximo" })).toBeEnabled();
  });

  it("calls onChange with next page", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Pagination {...baseProps} page={2} onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: "Próximo" }));
    expect(onChange).toHaveBeenCalledWith(3);
  });

  it("calls onChange with previous page", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Pagination {...baseProps} page={3} onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: "Anterior" }));
    expect(onChange).toHaveBeenCalledWith(2);
  });
});

describe("Pagination - Disabled prop", () => {
  it("disables both buttons when disabled prop set", () => {
    render(<Pagination {...baseProps} page={3} disabled />);
    expect(screen.getByRole("button", { name: "Anterior" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Próximo" })).toBeDisabled();
  });
});
