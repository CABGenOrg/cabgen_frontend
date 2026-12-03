import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DeleteConfirmModal from "../DeleteConfirmModal";

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: { close: "Fechar" },
  }),
}));

const dict = {
  delete: "Excluir",
  cancel: "Cancelar",
  deleteConfirm: "Tem certeza que deseja excluir {name}?",
};

const renderModal = (props: Partial<Parameters<typeof DeleteConfirmModal>[0]> = {}) => {
  const onClose = vi.fn();
  const onDelete = vi.fn();
  render(
    <DeleteConfirmModal
      open
      onClose={onClose}
      onDelete={onDelete}
      entityName="Sample 1"
      deleting={false}
      dict={dict}
      {...props}
    />,
  );
  return { onClose, onDelete };
};

describe("DeleteConfirmModal - Rendering", () => {
  it("renders confirmation text with entity name", () => {
    renderModal();
    expect(screen.getByRole("heading", { name: "Excluir" })).toBeTruthy();
    expect(
      screen.getByText("Tem certeza que deseja excluir Sample 1?"),
    ).toBeTruthy();
  });

  it("renders nothing when closed", () => {
    renderModal({ open: false });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("DeleteConfirmModal - Actions", () => {
  it("calls onDelete when delete button clicked", async () => {
    const user = userEvent.setup();
    const { onDelete } = renderModal();
    await user.click(screen.getByRole("button", { name: "Excluir" }));
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when cancel button clicked", async () => {
    const user = userEvent.setup();
    const { onClose } = renderModal();
    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when close button clicked", async () => {
    const user = userEvent.setup();
    const { onClose } = renderModal();
    await user.click(screen.getByRole("button", { name: "Fechar" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("DeleteConfirmModal - States", () => {
  it("disables delete button while deleting", () => {
    renderModal({ deleting: true });
    expect(screen.getByRole("button", { name: "Excluir" })).toBeDisabled();
  });

  it("renders error message when error provided", () => {
    renderModal({ error: "Failed to delete" });
    expect(screen.getByRole("alert")).toHaveTextContent("Failed to delete");
  });

  it("does not render message for null error", () => {
    renderModal({ error: null });
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("does not render message for 'undefined' string error", () => {
    renderModal({ error: "undefined" });
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
