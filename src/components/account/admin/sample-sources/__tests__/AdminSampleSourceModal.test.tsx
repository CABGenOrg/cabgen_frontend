import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminSampleSourceModal from "../AdminSampleSourceModal";
import type { AdminSampleSourceDetailResponse } from "@/redux/services/admin/adminSampleSourcesService";

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      close: "Fechar",
      Account: {
        admin: {
          newSampleSource: "Nova Fonte de Amostra",
          editSampleSource: "Editar Fonte de Amostra",
          names: {
            pt: "Nome em Português",
            en: "Nome em Inglês",
            es: "Nome em Espanhol",
          },
          group: "Grupo",
          isActive: "Ativo",
          cancel: "Cancelar",
          save: "Salvar",
          createSampleSource: "Criar Fonte de Amostra",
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

vi.mock("@/redux/services/admin/adminSampleSourcesService", () => ({
  useCreateSampleSourceMutation: () => [
    mocks.create,
    { isLoading: false, error: null },
  ],
  useUpdateSampleSourceMutation: () => [
    mocks.update,
    { isLoading: false, error: null },
  ],
}));

const initial: AdminSampleSourceDetailResponse = {
  id: "ss-1",
  names: { pt: "Água", en: "Water", es: "Agua" },
  groups: { pt: "Ambiental", en: "Environmental", es: "Ambiental" },
  is_active: true,
};

const fillRequiredFields = async (
  user: ReturnType<typeof userEvent.setup>,
) => {
  await user.type(screen.getByLabelText(/^nome em português/i), "Água Mineral");
  await user.type(screen.getByLabelText(/^nome em inglês/i), "Mineral Water");
  await user.type(screen.getByLabelText(/^nome em espanhol/i), "Agua Mineral");
  await user.type(screen.getByLabelText(/^grupo \(pt\)/i), "Ambiental");
  await user.type(
    screen.getByLabelText(/^grupo \(en\)/i),
    "Environmental",
  );
  await user.type(screen.getByLabelText(/^grupo \(es\)/i), "Ambiental");
};

describe("AdminSampleSourceModal", () => {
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
    render(<AdminSampleSourceModal open onClose={() => {}} errorsDict={{}} />);
    expect(screen.getByText("Nova Fonte de Amostra")).toBeTruthy();
    expect(screen.getByLabelText(/^nome em português/i)).toBeTruthy();
    expect(screen.getByLabelText(/^nome em inglês/i)).toBeTruthy();
    expect(screen.getByLabelText(/^nome em espanhol/i)).toBeTruthy();
    expect(screen.getByLabelText(/^grupo \(pt\)/i)).toBeTruthy();
    expect(screen.getByLabelText(/^grupo \(en\)/i)).toBeTruthy();
    expect(screen.getByLabelText(/^grupo \(es\)/i)).toBeTruthy();
    expect(screen.getByLabelText("Ativo")).toBeTruthy();
    expect(screen.getByText("Criar Fonte de Amostra")).toBeTruthy();
  });

  it("prefills values in edit mode", () => {
    render(
      <AdminSampleSourceModal
        open
        onClose={() => {}}
        initial={initial}
        errorsDict={{}}
      />,
    );
    expect(screen.getByText("Editar Fonte de Amostra")).toBeTruthy();
    expect(
      (screen.getByLabelText(/^nome em português/i) as HTMLInputElement).value,
    ).toBe("Água");
    expect(
      (screen.getByLabelText(/^nome em inglês/i) as HTMLInputElement).value,
    ).toBe("Water");
    expect(
      (screen.getByLabelText(/^grupo \(pt\)/i) as HTMLInputElement).value,
    ).toBe("Ambiental");
    expect(
      (screen.getByLabelText(/^grupo \(es\)/i) as HTMLInputElement).value,
    ).toBe("Ambiental");
    expect(
      (screen.getByLabelText("Ativo") as HTMLInputElement).checked,
    ).toBe(true);
    expect(screen.getByText("Salvar")).toBeTruthy();
  });

  // KNOWN COMPONENT BUG: useForm has no defaultValues (unlike AdminUserModal),
  // so untouched fields submit as undefined and zod's English default message
  // renders instead of dict.validation.required. Fails until the component is
  // fixed.
  it("shows required validation errors on empty submit", async () => {
    const user = userEvent.setup();
    render(<AdminSampleSourceModal open onClose={() => {}} errorsDict={{}} />);
    await user.click(screen.getByText("Criar Fonte de Amostra"));
    expect(
      (await screen.findAllByText("Este campo é obrigatório")).length,
    ).toBe(6);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("creates sample source with full payload and calls onClose", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <AdminSampleSourceModal open onClose={onClose} errorsDict={{}} />,
    );

    await fillRequiredFields(user);
    await user.click(screen.getByLabelText("Ativo"));
    await user.click(screen.getByText("Criar Fonte de Amostra"));

    await waitFor(() => {
      expect(mocks.create).toHaveBeenCalledWith({
        names: {
          pt: "Água Mineral",
          en: "Mineral Water",
          es: "Agua Mineral",
        },
        groups: { pt: "Ambiental", en: "Environmental", es: "Ambiental" },
        is_active: true,
      });
    });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  // KNOWN COMPONENT BUG: zodResolver returns zod-parsed values, whose nested
  // objects are always NEW references; getChangedFields compares top-level
  // keys by reference, so update always sends both names and groups (full
  // objects) even when only names.pt changed. Fails until the component is
  // fixed.
  it("updates only the changed names in edit mode", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <AdminSampleSourceModal
        open
        onClose={onClose}
        initial={initial}
        errorsDict={{}}
      />,
    );

    const namePt = screen.getByLabelText(
      /^nome em português/i,
    ) as HTMLInputElement;
    await user.clear(namePt);
    await user.type(namePt, "Água Doce");
    await user.click(screen.getByText("Salvar"));

    await waitFor(() => {
      expect(mocks.update).toHaveBeenCalledWith({
        id: "ss-1",
        data: { names: { pt: "Água Doce", en: "Water", es: "Agua" } },
      });
    });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  // KNOWN COMPONENT BUG: same reference-comparison issue as above — an
  // unchanged submit still calls update with the full names/groups payload
  // instead of returning early. Fails until the component is fixed.
  it("does not update when nothing changed in edit mode", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <AdminSampleSourceModal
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
