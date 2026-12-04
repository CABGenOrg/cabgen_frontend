import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminMicroorganismModal from "../AdminMicroorganismModal";
import type { AdminMicroorganismDetailResponse } from "@/redux/services/admin/adminMicroorganismsService";

// jsdom polyfills for Radix Select
window.HTMLElement.prototype.hasPointerCapture = vi.fn();
window.HTMLElement.prototype.releasePointerCapture = vi.fn();
window.HTMLElement.prototype.scrollIntoView = vi.fn();

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      close: "Fechar",
      Errors: {
        optionsLoadError:
          "Não foi possível carregar as opções do formulário. Tente recarregar a página.",
      },
      Account: {
        admin: {
          newMicroorganism: "Novo Microrganismo",
          editMicroorganism: "Editar Microrganismo",
          edit: "Editar",
          taxon: "Taxon",
          species: "Espécie",
          variety: "Variedade",
          isActive: "Ativo",
          selectPlaceholder: "Selecionar...",
          cancel: "Cancelar",
          save: "Salvar",
          createMicroorganism: "Criar Microrganismo",
          validation: { required: "Este campo é obrigatório" },
        },
      },
    },
  }),
}));

vi.mock("@/redux/services/select_options/selectOptionsService", () => ({
  useGetEnumSelectOptionsQuery: () => ({
    data: { taxons: [{ value: "Bacteria", label: "Bactéria" }] },
    error: null,
  }),
}));

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  update: vi.fn(),
}));

vi.mock("@/redux/services/admin/adminMicroorganismsService", () => ({
  useCreateMicroorganismMutation: () => [
    mocks.create,
    { isLoading: false, error: null },
  ],
  useUpdateMicroorganismMutation: () => [
    mocks.update,
    { isLoading: false, error: null },
  ],
}));

const fillRequiredFields = async (
  user: ReturnType<typeof userEvent.setup>,
) => {
  // SmartSelect drops the FormControl id, so selects are reachable only
  // via the combobox role (see AdminUserModal test).
  await user.click(screen.getByRole("combobox"));
  await user.click(await screen.findByRole("option", { name: "Bactéria" }));
  await user.type(screen.getByLabelText(/^espécie/i), "Klebsiella pneumoniae");
  await user.type(
    screen.getByLabelText(/^variedade \(pt\)/i),
    "Variedade A",
  );
  await user.type(
    screen.getByLabelText(/^variedade \(en\)/i),
    "Variety A",
  );
  await user.type(
    screen.getByLabelText(/^variedade \(es\)/i),
    "Variedad A",
  );
  await user.click(screen.getByLabelText(/^ativo/i));
};

const initial: AdminMicroorganismDetailResponse = {
  id: "micro-1",
  taxon: "Bacteria",
  species: "Klebsiella pneumoniae",
  variety: { pt: "Variedade A", en: "Variety A", es: "Variedad A" },
  is_active: true,
};

describe("AdminMicroorganismModal", () => {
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
    render(
      <AdminMicroorganismModal
        open
        onClose={() => {}}
        errorsDict={{}}
      />,
    );
    expect(screen.getByText("Novo Microrganismo")).toBeTruthy();
    expect(screen.getByRole("combobox")).toBeTruthy();
    expect(screen.getByLabelText(/^espécie/i)).toBeTruthy();
    expect(screen.getByLabelText(/^variedade \(pt\)/i)).toBeTruthy();
    expect(screen.getByLabelText(/^variedade \(en\)/i)).toBeTruthy();
    expect(screen.getByLabelText(/^variedade \(es\)/i)).toBeTruthy();
    expect(screen.getByLabelText(/^ativo/i)).toBeTruthy();
    expect(screen.getByText("Criar Microrganismo")).toBeTruthy();
  });

  it("prefills values in edit mode", () => {
    render(
      <AdminMicroorganismModal
        open
        onClose={() => {}}
        initial={initial}
        errorsDict={{}}
      />,
    );
    expect(screen.getByText("Editar")).toBeTruthy();
    expect(screen.getByRole("combobox").textContent).toContain("Bactéria");
    expect(
      (screen.getByLabelText(/^espécie/i) as HTMLInputElement).value,
    ).toBe("Klebsiella pneumoniae");
    expect(
      (screen.getByLabelText(/^variedade \(pt\)/i) as HTMLInputElement).value,
    ).toBe("Variedade A");
    expect((screen.getByLabelText(/^ativo/i) as HTMLInputElement).checked).toBe(
      true,
    );
    expect(screen.getByText("Salvar")).toBeTruthy();
  });

  it("shows validation errors on empty submit and does not call create", async () => {
    const user = userEvent.setup();
    render(
      <AdminMicroorganismModal open onClose={() => {}} errorsDict={{}} />,
    );
    await user.click(screen.getByText("Criar Microrganismo"));
    // variety fields default to "" and parse to null, so only taxon and
    // species show the required message
    expect(
      (await screen.findAllByText("Este campo é obrigatório")).length,
    ).toBe(2);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("creates a microorganism with full payload and then closes", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <AdminMicroorganismModal open onClose={onClose} errorsDict={{}} />,
    );

    await fillRequiredFields(user);
    await user.click(screen.getByText("Criar Microrganismo"));

    await waitFor(() => {
      expect(mocks.create).toHaveBeenCalledWith({
        taxon: "Bacteria",
        species: "Klebsiella pneumoniae",
        variety: { pt: "Variedade A", en: "Variety A", es: "Variedad A" },
        is_active: true,
      });
    });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("updates only the changed species in edit mode", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <AdminMicroorganismModal
        open
        onClose={onClose}
        initial={initial}
        errorsDict={{}}
      />,
    );

    const speciesInput = screen.getByLabelText(/^espécie/i) as HTMLInputElement;
    await user.clear(speciesInput);
    await user.type(speciesInput, "Klebsiella variicola");
    await user.click(screen.getByText("Salvar"));

    await waitFor(() => expect(mocks.update).toHaveBeenCalled());
    const [args] = mocks.update.mock.calls[0];
    expect(args.id).toBe("micro-1");
    expect(args.data).toEqual({ species: "Klebsiella variicola" });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("sends nothing on unchanged edit submit", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <AdminMicroorganismModal
        open
        onClose={onClose}
        initial={initial}
        errorsDict={{}}
      />,
    );

    await user.click(screen.getByText("Salvar"));
    // give the async submit handler a chance to run
    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(mocks.update).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });
});
