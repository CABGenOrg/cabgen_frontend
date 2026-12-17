import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Modal from "../Modal";

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: { close: "Fechar" },
  }),
}));

const renderModal = (props: Partial<Parameters<typeof Modal>[0]> = {}) => {
  const onClose = vi.fn();
  render(
    <Modal open onClose={onClose} title="Edit sample" {...props}>
      <button>Save</button>
    </Modal>,
  );
  return { onClose };
};

describe("Modal - Rendering", () => {
  it("renders nothing when closed", () => {
    render(
      <Modal open={false} onClose={() => {}} title="Edit sample">
        Content
      </Modal>,
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("renders dialog with title when open", () => {
    renderModal();
    const dialog = screen.getByRole("dialog");
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(screen.getByRole("heading", { name: "Edit sample" })).toBeTruthy();
    expect(screen.getByText("Save")).toBeTruthy();
  });

  it("locks body scroll while open", () => {
    renderModal();
    expect(document.body.style.overflow).toBe("hidden");
  });

  it("restores focus and body scroll when closed", () => {
    const trigger = document.createElement("button");
    document.body.appendChild(trigger);
    trigger.focus();

    const onClose = vi.fn();
    const ui = (open: boolean) => (
      <Modal open={open} onClose={onClose} title="Edit sample">
        <button>Save</button>
      </Modal>
    );
    const { rerender } = render(ui(true));
    expect(document.body.style.overflow).toBe("hidden");

    rerender(ui(false));
    expect(document.body.style.overflow).toBe("");
    expect(trigger).toHaveFocus();

    document.body.removeChild(trigger);
  });
});

describe("Modal - Closing", () => {
  it("closes on Escape", () => {
    const { onClose } = renderModal();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not close when clicking backdrop", () => {
    const { onClose } = renderModal();
    const backdrop = screen.getByRole("dialog").parentElement as HTMLElement;
    fireEvent.click(backdrop);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("does not close when clicking inside dialog", () => {
    const { onClose } = renderModal();
    fireEvent.click(screen.getByRole("dialog"));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("closes via close button", async () => {
    const user = userEvent.setup();
    const { onClose } = renderModal();
    await user.click(screen.getByRole("button", { name: "Fechar" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("Modal - Focus management", () => {
  it("focuses first focusable element on open", () => {
    renderModal();
    expect(screen.getByRole("button", { name: "Fechar" })).toHaveFocus();
  });

  it("wraps Tab from last to first focusable", () => {
    renderModal();
    const closeButton = screen.getByRole("button", { name: "Fechar" });
    const saveButton = screen.getByRole("button", { name: "Save" });
    saveButton.focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(closeButton).toHaveFocus();
  });

  it("wraps Shift+Tab from first to last focusable", () => {
    renderModal();
    const closeButton = screen.getByRole("button", { name: "Fechar" });
    const saveButton = screen.getByRole("button", { name: "Save" });
    closeButton.focus();
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(saveButton).toHaveFocus();
  });
});
