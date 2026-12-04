import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminLaboratoryModal from "../AdminLaboratoryModal";
import type { AdminLaboratoryTableResponse } from "@/redux/services/admin/adminLaboratoriesService";

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      close: "Fechar",
      Account: {
        admin: {
          newLaboratory: "Novo Laboratório",
          edit: "Editar",
          name: "Nome",
          abbreviation: "Abreviação",
          isActive: "Ativo",
          cancel: "Cancelar",
          save: "Salvar",
          createLaboratory: "Criar Laboratório",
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

vi.mock("@/redux/services/admin/adminLaboratoriesService", () => ({
  useCreateLaboratoryMutation: () => [
    mocks.create,
    { isLoading: false, error: null },
  ],
  useUpdateLaboratoryMutation: () => [
    mocks.update,
    { isLoading: false, error: null },
  ],
}));

const initial: AdminLaboratoryTableResponse = {
  id: "lab-1",
  name: "Fiocruz",
  abbreviation: "FIO",
  is_active: true,
};

describe("AdminLaboratoryModal", () => {
  beforeEach(() => {
    mocks.create.mockReset();
    mocks.update.mockReset();
    mocks.create.mockReturnValue({ unwrap: () => Promise.resolve() });
    mocks.update.mockReturnValue({ unwrap: () => Promise.resolve() });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders create mode title and required fields", () => {
    render(<AdminLaboratoryModal open onClose={() => {}} errorsDict={{}} />);
    expect(screen.getByText("Novo Laboratório")).toBeTruthy();
    expect(screen.getByLabelText(/^nome/i)).toBeTruthy();
    expect(screen.getByLabelText(/^abreviação/i)).toBeTruthy();
    expect(screen.getByLabelText("Ativo")).toBeTruthy();
    expect(screen.getByText("Criar Laboratório")).toBeTruthy();
  });

  it("prefills values in edit mode", () => {
    render(
      <AdminLaboratoryModal
        open
        onClose={() => {}}
        initial={initial}
        errorsDict={{}}
      />,
    );
    expect(screen.getByText("Editar")).toBeTruthy();
    expect(
      (screen.getByLabelText(/^nome/i) as HTMLInputElement).value,
    ).toBe("Fiocruz");
    expect(
      (screen.getByLabelText(/^abreviação/i) as HTMLInputElement).value,
    ).toBe("FIO");
    expect(
      (screen.getByLabelText("Ativo") as HTMLInputElement).checked,
    ).toBe(true);
    expect(screen.getByText("Salvar")).toBeTruthy();
  });

  // KNOWN COMPONENT BUG: useForm has no defaultValues (unlike AdminUserModal),
  // so untouched fields submit as undefined and zod's English default message
  // ("Invalid input: expected string, received undefined") renders instead of
  // dict.validation.required. Fails until the component is fixed.
  it("shows required validation errors on empty submit", async () => {
    const user = userEvent.setup();
    render(<AdminLaboratoryModal open onClose={() => {}} errorsDict={{}} />);
    await user.click(screen.getByText("Criar Laboratório"));
    expect(
      (await screen.findAllByText("Este campo é obrigatório")).length,
    ).toBe(2);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("creates laboratory with full payload and calls onClose", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<AdminLaboratoryModal open onClose={onClose} errorsDict={{}} />);

    await user.type(screen.getByLabelText(/^nome/i), "Instituto Butantan");
    await user.type(screen.getByLabelText(/^abreviação/i), "IB");
    await user.click(screen.getByLabelText("Ativo"));
    await user.click(screen.getByText("Criar Laboratório"));

    await waitFor(() => {
      expect(mocks.create).toHaveBeenCalledWith({
        name: "Instituto Butantan",
        abbreviation: "IB",
        is_active: true,
      });
    });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("updates only changed fields in edit mode", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <AdminLaboratoryModal
        open
        onClose={onClose}
        initial={initial}
        errorsDict={{}}
      />,
    );

    const nameInput = screen.getByLabelText(/^nome/i) as HTMLInputElement;
    await user.clear(nameInput);
    await user.type(nameInput, "Oswaldo Cruz");
    await user.click(screen.getByText("Salvar"));

    await waitFor(() => {
      expect(mocks.update).toHaveBeenCalledWith({
        id: "lab-1",
        data: { name: "Oswaldo Cruz" },
      });
    });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("does not update when nothing changed in edit mode", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <AdminLaboratoryModal
        open
        onClose={onClose}
        initial={initial}
        errorsDict={{}}
      />,
    );

    await user.click(screen.getByText("Salvar"));

    // flush the async submit pipeline (resolver + onSubmit) before
    // asserting that no mutation was ever called
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(mocks.update).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });
});
