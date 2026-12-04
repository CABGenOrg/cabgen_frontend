import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CreateAnalysisModal from "../CreateAnalysisModal";

// jsdom polyfills for Radix Select
window.HTMLElement.prototype.hasPointerCapture = vi.fn();
window.HTMLElement.prototype.releasePointerCapture = vi.fn();
window.HTMLElement.prototype.scrollIntoView = vi.fn();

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
      aria-label="type"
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

vi.mock("@/components/forms/MultiSelect", () => ({
  MultiSelect: ({
    values,
    onChange,
    options,
  }: {
    values: string[];
    onChange: (v: string[]) => void;
    options: { value: string; label: string }[];
  }) => (
    <select
      aria-label="samples"
      multiple
      value={values}
      onChange={(e) =>
        onChange(
          Array.from(e.target.selectedOptions).map((o) => o.value),
        )
      }
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  ),
}));

const mocks = vi.hoisted(() => ({
  createBatch: vi.fn(),
  createError: null as unknown,
  enumOptions: { data: undefined as unknown, isLoading: false },
  samples: { data: undefined as unknown, isLoading: false },
}));

vi.mock("@/redux/services/analyses/analysesService", () => ({
  useCreateAnalysesBatchMutation: () => [
    mocks.createBatch,
    { isLoading: false, error: mocks.createError },
  ],
}));

vi.mock("@/redux/services/select_options/selectOptionsService", () => ({
  useGetEnumSelectOptionsQuery: () => mocks.enumOptions,
}));

vi.mock("@/redux/services/samples/samplesService", () => ({
  useGetSamplesQuery: () => mocks.samples,
}));

const dict = {
  createAnalysis: "Criar Análise",
  type: "Tipo",
  selectType: "Selecionar tipo",
  sample: "Amostra",
  selectSample: "Selecionar amostra",
  cancel: "Cancelar",
  validation: { required: "Este campo é obrigatório" },
};

const errorsDict = { internalServer: "Erro interno do servidor" };

const loadedState = () => {
  mocks.enumOptions.data = {
    analysis_types: [
      { value: "fastqc", label: "Qualidade" },
      { value: "genome", label: "Genômica" },
    ],
  };
  mocks.enumOptions.isLoading = false;
  mocks.samples.data = {
    data: [
      {
        id: "sample-1",
        origin_code: "ORIGIN-42",
        microorganism: "Klebsiella pneumoniae",
        collection_date: "2026-01-15T00:00:00Z",
      },
      {
        id: "sample-2",
        origin_code: "ORIGIN-10",
        microorganism: "Escherichia coli",
        collection_date: "2026-02-15T00:00:00Z",
      },
    ],
  };
  mocks.samples.isLoading = false;
};

const renderModal = () => {
  const onClose = vi.fn();
  render(
    <CreateAnalysisModal
      open
      onClose={onClose}
      lang="pt"
      dict={dict}
      errorsDict={errorsDict}
    />,
  );
  return { onClose };
};

const selectSamples = (values: string[]) => {
  const samples = screen.getByLabelText("samples") as HTMLSelectElement;
  for (const option of Array.from(samples.options)) {
    option.selected = values.includes(option.value);
  }
  fireEvent.change(samples);
};

describe("CreateAnalysisModal", () => {
  beforeEach(() => {
    loadedState();
    mocks.createBatch.mockReset();
    mocks.createError = null;
    mocks.createBatch.mockReturnValue({
      unwrap: () => Promise.resolve("Análises criadas"),
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("shows loading while queries are pending", () => {
    mocks.enumOptions.data = undefined;
    mocks.enumOptions.isLoading = true;
    renderModal();
    expect(screen.queryByLabelText("type")).toBeNull();
  });

  it("renders form fields when loaded", () => {
    renderModal();
    expect(
      screen.getByRole("heading", { name: "Criar Análise" }),
    ).toBeTruthy();
    expect(screen.getByLabelText("type")).toBeTruthy();
    expect(screen.getByLabelText("samples")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeTruthy();
  });

  it("shows required validation errors on empty submit", async () => {
    const user = userEvent.setup();
    renderModal();

    await user.click(screen.getByRole("button", { name: "Criar Análise" }));

    expect(
      (await screen.findAllByText("Este campo é obrigatório")).length,
    ).toBe(2);
    expect(mocks.createBatch).not.toHaveBeenCalled();
  });

  it("submits type and selected samples and closes", async () => {
    const user = userEvent.setup();
    const { onClose } = renderModal();

    await user.selectOptions(screen.getByLabelText("type"), "genome");
    selectSamples(["sample-1", "sample-2"]);

    await user.click(screen.getByRole("button", { name: "Criar Análise" }));

    // sample options render sorted by label (ORIGIN-10 before ORIGIN-42)
    await waitFor(() =>
      expect(mocks.createBatch).toHaveBeenCalledWith({
        type: "genome",
        sample_ids: ["sample-2", "sample-1"],
      }),
    );
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("keeps modal open and shows error when creation fails", async () => {
    const user = userEvent.setup();
    mocks.createError = "internalServer";
    mocks.createBatch.mockReturnValue({
      unwrap: () => Promise.reject(new Error("boom")),
    });
    const { onClose } = renderModal();

    await user.selectOptions(screen.getByLabelText("type"), "fastqc");
    selectSamples(["sample-1"]);

    await user.click(screen.getByRole("button", { name: "Criar Análise" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Erro interno do servidor",
    );
    expect(onClose).not.toHaveBeenCalled();
  });
});
