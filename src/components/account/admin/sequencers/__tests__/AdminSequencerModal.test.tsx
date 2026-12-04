import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminSequencerModal from "../AdminSequencerModal";
import type { AdminSequencerTableResponse } from "@/redux/services/admin/adminSequencersService";

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      close: "Fechar",
      Account: {
        admin: {
          newSequencer: "Novo Sequenciador",
          editSequencer: "Editar Sequenciador",
          createSequencer: "Criar Sequenciador",
          save: "Salvar",
          cancel: "Cancelar",
          brand: "Marca",
          model: "Modelo",
          isActive: "Ativo",
          validation: { required: "Este campo é obrigatório" },
        },
      },
    },
  }),
}));

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  update: vi.fn(),
}));

vi.mock("@/redux/services/admin/adminSequencersService", () => ({
  useCreateSequencerMutation: () => [
    mocks.create,
    { isLoading: false, error: null },
  ],
  useUpdateSequencerMutation: () => [
    mocks.update,
    { isLoading: false, error: null },
  ],
}));

const initial: AdminSequencerTableResponse = {
  id: "seq-42",
  brand: "Illumina",
  model: "MiSeq",
  is_active: true,
};

describe("AdminSequencerModal", () => {
  beforeEach(() => {
    mocks.create.mockReset();
    mocks.update.mockReset();
    mocks.create.mockReturnValue({ unwrap: () => Promise.resolve() });
    mocks.update.mockReturnValue({ unwrap: () => Promise.resolve() });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders create mode fields", () => {
    render(<AdminSequencerModal open onClose={() => {}} errorsDict={{}} />);
    expect(screen.getByText("Novo Sequenciador")).toBeTruthy();
    expect(screen.getByLabelText(/^marca/i)).toBeTruthy();
    expect(screen.getByLabelText(/^modelo/i)).toBeTruthy();
    expect(screen.getByLabelText("Ativo")).toBeTruthy();
    expect(screen.getByText("Cancelar")).toBeTruthy();
    expect(screen.getByText("Criar Sequenciador")).toBeTruthy();
  });

  it("prefills values in edit mode", () => {
    render(
      <AdminSequencerModal
        open
        onClose={() => {}}
        initial={initial}
        errorsDict={{}}
      />,
    );
    expect(screen.getByText("Editar Sequenciador")).toBeTruthy();
    expect((screen.getByLabelText(/^marca/i) as HTMLInputElement).value).toBe(
      "Illumina",
    );
    expect((screen.getByLabelText(/^modelo/i) as HTMLInputElement).value).toBe(
      "MiSeq",
    );
    expect(
      (screen.getByLabelText("Ativo") as HTMLInputElement).checked,
    ).toBe(true);
    expect(screen.getByText("Salvar")).toBeTruthy();
  });

  it("shows validation errors on empty submit and does not create", async () => {
    const user = userEvent.setup();
    render(<AdminSequencerModal open onClose={() => {}} errorsDict={{}} />);
    await user.click(screen.getByText("Criar Sequenciador"));
    expect(
      (await screen.findAllByText("Este campo é obrigatório")).length,
    ).toBe(2);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("creates sequencer with full payload and is_active true", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<AdminSequencerModal open onClose={onClose} errorsDict={{}} />);

    await user.type(screen.getByLabelText(/^marca/i), "Oxford Nanopore");
    await user.type(screen.getByLabelText(/^modelo/i), "MinION");
    await user.click(screen.getByLabelText("Ativo"));
    await user.click(screen.getByText("Criar Sequenciador"));

    await waitFor(() => {
      expect(mocks.create).toHaveBeenCalledWith({
        brand: "Oxford Nanopore",
        model: "MinION",
        is_active: true,
      });
    });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("updates only the changed field in edit mode", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <AdminSequencerModal
        open
        onClose={onClose}
        initial={initial}
        errorsDict={{}}
      />,
    );

    const modelInput = screen.getByLabelText(/^modelo/i) as HTMLInputElement;
    await user.clear(modelInput);
    await user.type(modelInput, "NovaSeq");
    await user.click(screen.getByText("Salvar"));

    await waitFor(() => {
      expect(mocks.update).toHaveBeenCalledWith({
        id: "seq-42",
        data: { model: "NovaSeq" },
      });
    });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("sends nothing on unchanged edit submit and keeps the modal open", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <AdminSequencerModal
        open
        onClose={onClose}
        initial={initial}
        errorsDict={{}}
      />,
    );

    await user.click(screen.getByText("Salvar"));
    // let the async handler run before asserting no mutation was called
    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(mocks.update).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeTruthy();
  });
});
