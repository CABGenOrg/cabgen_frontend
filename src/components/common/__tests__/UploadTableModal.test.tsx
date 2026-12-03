import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import UploadTableModal from "../UploadTableModal";

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: { close: "Fechar" },
  }),
}));

vi.mock("@/components/forms/SmartSelect", () => ({
  SmartSelect: ({
    value,
    onChange,
    options,
    placeholder,
  }: {
    value: string;
    onChange: (v: string) => void;
    options: { value: string; label: string }[];
    placeholder: string;
  }) => (
    <select
      aria-label="user"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">{placeholder}</option>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  ),
}));

const dict = {
  title: "Upload table",
  hint: "Only .xlsx files",
  fileLabel: "File",
  required: "Required field",
  cancel: "Cancel",
  submit: "Submit",
  selectPlaceholder: "Select",
};

const dictWithUser = {
  ...dict,
  userLabel: "User",
  userOptions: [
    { value: "u1", label: "User 1" },
    { value: "u2", label: "User 2" },
  ],
};

const errorsDict = { internalServer: "Internal server error" };

const makeFile = (name: string) =>
  new File(["content"], name, {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

const uploadFile = (file: File) => {
  const input = document.querySelector(
    'input[type="file"]',
  ) as HTMLInputElement;
  Object.defineProperty(input, "files", {
    value: [file],
    configurable: true,
  });
  fireEvent.change(input);
};

const renderModal = (
  onSubmit: (fd: FormData) => Promise<string>,
  props: Partial<Parameters<typeof UploadTableModal>[0]> = {},
) => {
  const onClose = vi.fn();
  render(
    <UploadTableModal
      open
      onClose={onClose}
      onSubmit={onSubmit}
      errorsDict={errorsDict}
      dict={dict}
      {...props}
    />,
  );
  return { onClose };
};

describe("UploadTableModal - Validation", () => {
  it("requires a file", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    renderModal(onSubmit);
    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Required field");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("rejects files that are not .xlsx", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    renderModal(onSubmit);
    uploadFile(makeFile("data.csv"));
    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Only .xlsx files");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("accepts .xlsx case-insensitively", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const { onClose } = renderModal(onSubmit);
    uploadFile(makeFile("data.XLSX"));
    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("requires user selection when userOptions provided", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    renderModal(onSubmit, { dict: dictWithUser });
    uploadFile(makeFile("data.xlsx"));
    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Required field");
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("UploadTableModal - Submit", () => {
  it("submits FormData with table file", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const { onClose } = renderModal(onSubmit);
    uploadFile(makeFile("data.xlsx"));
    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    const fd = onSubmit.mock.calls[0][0] as FormData;
    expect(fd.get("table")).toBeInstanceOf(File);
    expect(fd.get("user_id")).toBeNull();
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("submits FormData with selected user", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    renderModal(onSubmit, { dict: dictWithUser });
    uploadFile(makeFile("data.xlsx"));
    await user.selectOptions(screen.getByLabelText("user"), "u2");
    await user.click(screen.getByRole("button", { name: "Submit" }));
    const fd = onSubmit.mock.calls[0][0] as FormData;
    expect(fd.get("user_id")).toBe("u2");
  });

  it("shows string error from onSubmit and keeps modal open", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockRejectedValue("Import failed");
    const { onClose } = renderModal(onSubmit);
    uploadFile(makeFile("data.xlsx"));
    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Import failed");
    expect(onClose).not.toHaveBeenCalled();
  });

  it("maps non-string error to errorsDict message", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockRejectedValue(new Error("boom"));
    renderModal(onSubmit);
    uploadFile(makeFile("data.xlsx"));
    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Internal server error",
    );
  });

  it("clears validation error when file selected", async () => {
    const user = userEvent.setup();
    renderModal(vi.fn());
    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(screen.getByRole("alert")).toBeTruthy();
    uploadFile(makeFile("data.xlsx"));
    expect(screen.queryByRole("alert")).toBeNull();
  });
});

describe("UploadTableModal - Close", () => {
  it("calls onClose via cancel button and resets state", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const { onClose } = renderModal(onSubmit);
    uploadFile(makeFile("data.xlsx"));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    // File selection reset back to placeholder
    expect(screen.getByText(".xlsx")).toBeTruthy();
  });

  it("renders nothing when closed", () => {
    render(
      <UploadTableModal
        open={false}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        errorsDict={errorsDict}
        dict={dict}
      />,
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
