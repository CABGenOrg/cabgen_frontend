import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminUserModal from "../AdminUserModal";
import type { AdminUserResponse } from "@/redux/services/admin/adminUsersService";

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
      General: {
        showPassword: "Mostrar senha",
        hidePassword: "Ocultar senha",
      },
      Account: {
        admin: {
          newUser: "Novo usuário",
          editUser: "Editar usuário",
          id: "ID",
          name: "Nome",
          username: "Usuário",
          email: "E-mail",
          password: "Senha",
          country: "País",
          userRole: "Função",
          selectPlaceholder: "Selecione",
          interest: "Interesse",
          role: "Cargo",
          institution: "Instituição",
          isPartOfNetwork: "Faz parte da rede",
          cancel: "Cancelar",
          save: "Salvar",
          createUser: "Criar usuário",
          validation: { required: "Campo obrigatório" },
        },
      },
    },
  }),
}));

vi.mock("@/redux/services/countries/countriesService", () => ({
  useGetCountriesQuery: () => ({
    data: [{ value: "BRA", label: "Brasil" }],
    error: null,
  }),
}));

vi.mock("@/redux/services/select_options/selectOptionsService", () => ({
  useGetEnumSelectOptionsQuery: () => ({
    data: { roles: [{ value: "Admin", label: "Administrador" }] },
    error: null,
  }),
}));

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  update: vi.fn(),
}));

vi.mock("@/redux/services/admin/adminUsersService", () => ({
  useCreateUserMutation: () => [
    mocks.create,
    { isLoading: false, error: null },
  ],
  useUpdateUserMutation: () => [
    mocks.update,
    { isLoading: false, error: null },
  ],
}));

const fillRequiredFields = async (
  user: ReturnType<typeof userEvent.setup>,
) => {
  await user.type(screen.getByLabelText(/^nome/i), "Maria Silva");
  await user.type(screen.getByLabelText(/^usuário/i), "maria");
  await user.type(screen.getByLabelText(/^e-mail/i), "maria@fiocruz.br");
  await user.type(screen.getByLabelText(/^senha/i), "secret123");
  const [countryTrigger, roleTrigger] = screen.getAllByRole("combobox");
  await user.click(countryTrigger);
  await user.click(await screen.findByRole("option", { name: "Brasil" }));
  await user.click(roleTrigger);
  await user.click(await screen.findByRole("option", { name: "Administrador" }));
};

const initial: AdminUserResponse = {
  id: "user-42",
  name: "Ana Paula",
  username: "ana",
  email: "ana@fiocruz.br",
  password: "",
  country_code: "BRA",
  user_role: "Admin",
  interest: "Pesquisa",
  role: "Pesquisadora",
  institution: "Fiocruz",
  is_part_of_network: true,
} as unknown as AdminUserResponse;

describe("AdminUserModal", () => {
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
      <AdminUserModal
        open
        onClose={() => {}}
        lang="pt"
        errorsDict={{}}
      />,
    );
    expect(screen.getByText("Novo usuário")).toBeTruthy();
    expect(screen.getByLabelText(/^nome/i)).toBeTruthy();
    expect(screen.getByLabelText(/^e-mail/i)).toBeTruthy();
    expect(screen.getByLabelText(/^senha/i)).toBeTruthy();
    expect(screen.getByText("Criar usuário")).toBeTruthy();
  });

  it("prefills values in edit mode and shows read-only ID", () => {
    render(
      <AdminUserModal
        open
        onClose={() => {}}
        lang="pt"
        initial={initial}
        errorsDict={{}}
      />,
    );
    expect(screen.getByText("Editar usuário")).toBeTruthy();
    expect((screen.getByLabelText(/^nome/i) as HTMLInputElement).value).toBe(
      "Ana Paula",
    );
    expect((screen.getByLabelText(/^usuário/i) as HTMLInputElement).value).toBe(
      "ana",
    );
    expect(screen.getByDisplayValue("user-42")).toBeTruthy();
    expect(screen.getByText("Salvar")).toBeTruthy();
  });

  it("shows required validation errors on empty submit", async () => {
    const user = userEvent.setup();
    render(
      <AdminUserModal open onClose={() => {}} lang="pt" errorsDict={{}} />,
    );
    await user.click(screen.getByText("Criar usuário"));
    expect(
      (await screen.findAllByText("Campo obrigatório")).length,
    ).toBeGreaterThan(0);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("creates user with full payload and is_active true", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <AdminUserModal open onClose={onClose} lang="pt" errorsDict={{}} />,
    );

    await fillRequiredFields(user);
    await user.click(screen.getByText("Criar usuário"));

    await waitFor(() => {
      expect(mocks.create).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Maria Silva",
          username: "maria",
          email: "maria@fiocruz.br",
          password: "secret123",
          country_code: "BRA",
          user_role: "Admin",
          is_active: true,
        }),
      );
    });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("updates only changed fields in edit mode", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <AdminUserModal
        open
        onClose={onClose}
        lang="pt"
        initial={initial}
        errorsDict={{}}
      />,
    );

    const nameInput = screen.getByLabelText(/^nome/i) as HTMLInputElement;
    await user.clear(nameInput);
    await user.type(nameInput, "Ana Maria");
    await user.click(screen.getByText("Salvar"));

    await waitFor(() => {
      expect(mocks.update).toHaveBeenCalledWith({
        id: "user-42",
        data: { name: "Ana Maria" },
      });
    });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("does not send unchanged empty password in edit payload", async () => {
    const user = userEvent.setup();
    render(
      <AdminUserModal
        open
        onClose={() => {}}
        lang="pt"
        initial={initial}
        errorsDict={{}}
      />,
    );

    const institutionInput = screen.getByLabelText(/^instituição/i) as HTMLInputElement;
    await user.clear(institutionInput);
    await user.type(institutionInput, "UERJ");
    await user.click(screen.getByText("Salvar"));

    await waitFor(() => {
      expect(mocks.update).toHaveBeenCalled();
    });
    const [args] = mocks.update.mock.calls[0];
    expect(args.data).toEqual({ institution: "UERJ" });
    expect(args.data).not.toHaveProperty("password");
  });

  it("preserves non-password draft on close/unmount and restores on reopen", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <AdminUserModal open onClose={() => {}} lang="pt" errorsDict={{}} />,
    );

    await user.type(screen.getByLabelText(/^nome/i), "Rascunho Nome");
    await user.type(screen.getByLabelText(/^senha/i), "secret123");
    unmount();

    const stored = JSON.parse(
      sessionStorage.getItem("cabgen:draft:admin-user-create") ?? "{}",
    );
    expect(stored.name).toBe("Rascunho Nome");
    expect(stored.password).toBeUndefined();

    render(
      <AdminUserModal open onClose={() => {}} lang="pt" errorsDict={{}} />,
    );
    expect((screen.getByLabelText(/^nome/i) as HTMLInputElement).value).toBe(
      "Rascunho Nome",
    );
    expect((screen.getByLabelText(/^senha/i) as HTMLInputElement).value).toBe(
      "",
    );
  });

  it("clears create draft when clicking Cancel", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <AdminUserModal open onClose={onClose} lang="pt" errorsDict={{}} />,
    );

    await user.type(screen.getByLabelText(/^nome/i), "Temporário");
    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(sessionStorage.getItem("cabgen:draft:admin-user-create")).toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not overwrite loaded user fields with create draft in edit mode", () => {
    sessionStorage.setItem(
      "cabgen:draft:admin-user-create",
      JSON.stringify({ name: "Outro Nome" }),
    );

    render(
      <AdminUserModal
        open
        onClose={() => {}}
        lang="pt"
        initial={initial}
        errorsDict={{}}
      />,
    );

    expect((screen.getByLabelText(/^nome/i) as HTMLInputElement).value).toBe(
      "Ana Paula",
    );
  });
});
