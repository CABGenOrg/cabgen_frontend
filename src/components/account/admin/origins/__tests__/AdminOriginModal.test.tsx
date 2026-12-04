import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminOriginModal from "../AdminOriginModal";
import type { AdminOriginDetailResponse } from "@/redux/services/admin/adminOriginsService";

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      close: "Fechar",
      Account: {
        admin: {
          newOrigin: "Nova Origem",
          edit: "Editar",
          save: "Salvar",
          cancel: "Cancelar",
          createOrigin: "Criar Origem",
          isActive: "Ativo",
          names: {
            pt: "Nome em Português",
            en: "Nome em Inglês",
            es: "Nome em Espanhol",
          },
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

vi.mock("@/redux/services/admin/adminOriginsService", () => ({
  useGetOriginByIDQuery: () => ({ data: undefined, isLoading: false }),
  useCreateOriginMutation: () => [
    mocks.create,
    { isLoading: false, error: null },
  ],
  useUpdateOriginMutation: () => [
    mocks.update,
    { isLoading: false, error: null },
  ],
}));

const fillNames = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText(/português/i), "LACEN");
  await user.type(screen.getByLabelText(/inglês/i), "LACEN EN");
  await user.type(screen.getByLabelText(/espanhol/i), "LACEN ES");
};

const initial: AdminOriginDetailResponse = {
  id: "origin-42",
  names: { pt: "LACEN", en: "LACEN", es: "LACEN" },
  is_active: false,
};

describe("AdminOriginModal", () => {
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
    render(<AdminOriginModal open onClose={() => {}} errorsDict={{}} />);
    expect(screen.getByText("Nova Origem")).toBeTruthy();
    expect(screen.getByLabelText(/português/i)).toBeTruthy();
    expect(screen.getByLabelText(/inglês/i)).toBeTruthy();
    expect(screen.getByLabelText(/espanhol/i)).toBeTruthy();
    expect(screen.getByLabelText("Ativo")).toBeTruthy();
    expect(screen.getByText("Cancelar")).toBeTruthy();
    expect(screen.getByText("Criar Origem")).toBeTruthy();
  });

  it("prefills values in edit mode", () => {
    render(
      <AdminOriginModal
        open
        onClose={() => {}}
        initial={initial}
        errorsDict={{}}
      />,
    );
    expect(screen.getByText("Editar")).toBeTruthy();
    expect((screen.getByLabelText(/português/i) as HTMLInputElement).value).toBe(
      "LACEN",
    );
    expect((screen.getByLabelText(/inglês/i) as HTMLInputElement).value).toBe(
      "LACEN",
    );
    expect((screen.getByLabelText(/espanhol/i) as HTMLInputElement).value).toBe(
      "LACEN",
    );
    expect(
      (screen.getByLabelText("Ativo") as HTMLInputElement).checked,
    ).toBe(false);
    expect(screen.getByText("Salvar")).toBeTruthy();
  });

  it("shows validation errors on empty submit and does not create", async () => {
    const user = userEvent.setup();
    render(<AdminOriginModal open onClose={() => {}} errorsDict={{}} />);
    await user.click(screen.getByText("Criar Origem"));
    expect(
      (await screen.findAllByText("Este campo é obrigatório")).length,
    ).toBe(3);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("creates origin with full payload and is_active true", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <AdminOriginModal open onClose={onClose} errorsDict={{}} />,
    );

    await fillNames(user);
    await user.click(screen.getByLabelText("Ativo"));
    await user.click(screen.getByText("Criar Origem"));

    await waitFor(() => {
      expect(mocks.create).toHaveBeenCalledWith({
        names: { pt: "LACEN", en: "LACEN EN", es: "LACEN ES" },
        is_active: true,
      });
    });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("updates with the whole names object when a name changes", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <AdminOriginModal
        open
        onClose={onClose}
        initial={initial}
        errorsDict={{}}
      />,
    );

    const ptInput = screen.getByLabelText(/português/i) as HTMLInputElement;
    await user.clear(ptInput);
    await user.type(ptInput, "Novo LACEN");
    await user.click(screen.getByText("Salvar"));

    await waitFor(() => {
      expect(mocks.update).toHaveBeenCalledWith({
        id: "origin-42",
        data: {
          names: { pt: "Novo LACEN", en: "LACEN", es: "LACEN" },
        },
      });
    });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("sends nothing on unchanged edit submit", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <AdminOriginModal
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
  });
});
