import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AdminAnalysisCreateForm } from "../AdminAnalysisCreateForm";

// jsdom polyfills for Radix Select
window.HTMLElement.prototype.hasPointerCapture = vi.fn();
window.HTMLElement.prototype.releasePointerCapture = vi.fn();
window.HTMLElement.prototype.scrollIntoView = vi.fn();

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

// MultiSelect reads General.selected/selectAll/clear/noResults
vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      General: {
        selected: "{count} selecionado(s)",
        selectAll: "Selecionar tudo",
        clear: "Limpar",
        noResults: "Nenhum resultado",
      },
    },
  }),
}));

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
}));

vi.mock("@/redux/services/admin/adminAnalysesService", () => ({
  useCreateAdminAnalysesBatchMutation: () => [
    mocks.create,
    { isLoading: false, error: null },
  ],
}));

const labels = {
  required: "Campo obrigatório",
  type: "Tipo",
  selectType: "Selecione o tipo",
  sample: "Amostras",
  selectSample: "Selecione as amostras",
  user: "Usuário",
  selectPlaceholder: "Selecione",
  cancel: "Cancelar",
  createAnalysis: "Criar análise",
};

const renderForm = (onClose = vi.fn()) =>
  render(
    <AdminAnalysisCreateForm
      onClose={onClose}
      errorsDict={{}}
      typeOptions={[
        { value: "fastqc", label: "FastQC" },
        { value: "pangolin", label: "Pangolin" },
      ]}
      sampleOptions={[
        { value: "sample-1", label: "ORIGIN-42" },
        { value: "sample-2", label: "ORIGIN-43" },
      ]}
      userOptions={[{ value: "user-1", label: "ana" }]}
      labels={labels}
    />,
  );

describe("AdminAnalysisCreateForm", () => {
  beforeEach(() => {
    mocks.create.mockReset();
    mocks.create.mockReturnValue({ unwrap: () => Promise.resolve() });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders required fields and actions", () => {
    renderForm();
    expect(screen.getByText("Tipo")).toBeTruthy();
    expect(screen.getByText("Amostras")).toBeTruthy();
    expect(screen.getByText("Usuário")).toBeTruthy();
    expect(screen.getAllByRole("combobox")).toHaveLength(3);
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Criar análise" })).toBeTruthy();
  });

  it("shows required validation errors on empty submit", async () => {
    const user = userEvent.setup();
    renderForm();
    await user.click(screen.getByText("Criar análise"));
    expect((await screen.findAllByText("Campo obrigatório")).length).toBe(3);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("creates analyses batch with full payload and closes", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderForm(onClose);

    const [typeTrigger, samplesTrigger, userTrigger] =
      screen.getAllByRole("combobox");
    await user.click(typeTrigger);
    await user.click(await screen.findByRole("option", { name: "Pangolin" }));
    await user.click(samplesTrigger);
    await user.click(screen.getByText("ORIGIN-42"));
    await user.click(screen.getByText("ORIGIN-43"));
    await user.click(userTrigger);
    await user.click(await screen.findByRole("option", { name: "ana" }));

    await user.click(screen.getByText("Criar análise"));

    await waitFor(() => {
      expect(mocks.create).toHaveBeenCalledWith({
        type: "pangolin",
        sample_ids: ["sample-1", "sample-2"],
        user_id: "user-1",
      });
    });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("calls onClose on cancel without creating", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderForm(onClose);
    await user.click(screen.getByText("Cancelar"));
    expect(onClose).toHaveBeenCalled();
    expect(mocks.create).not.toHaveBeenCalled();
  });
});
