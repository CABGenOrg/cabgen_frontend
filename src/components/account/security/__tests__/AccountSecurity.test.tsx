import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AccountSecurity from "../AccountSecurity";
import type { UserResponse } from "@/redux/services/users/usersService";

vi.mock("@/providers/LanguageContext", () => ({ useLanguage: () => "pt" }));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      close: "Fechar",
      General: {
        showPassword: "Mostrar senha",
        hidePassword: "Ocultar senha",
      },
      Errors: { internalServer: "Erro interno" },
      Account: {
        security: {
          title: "Segurança",
          changeEmail: "Alterar E-mail",
          changeEmailDescription:
            "Um link de verificação será enviado para o novo endereço de e-mail.",
          newEmail: "Novo E-mail",
          confirmNewEmail: "Confirmar Novo E-mail",
          sendVerification: "Enviar Verificação",
          requestEmailSuccess: "E-mail de verificação enviado.",
          changePassword: "Alterar Senha",
          changePasswordDescription: "Atualize a senha da sua conta.",
          currentPassword: "Senha Atual",
          newPassword: "Nova Senha",
          confirmPassword: "Confirmar Senha",
          save: "Salvar",
          changePasswordSuccess: "Senha atualizada com sucesso.",
          deleteAccount: "Excluir Conta",
          deleteAccountDescription:
            "Excluir permanentemente sua conta e todos os dados associados.",
          deleteConfirm: "Tem certeza? Esta ação não pode ser desfeita.",
          deleteNetworkImportanceTitle: "Suas amostras e análises são essenciais",
          deleteNetworkImportance:
            "As amostras e análises que você compartilha são essenciais para a vigilância.",
          deleteNetworkBlocked:
            "Sua conta faz parte da Rede Genômica. Para excluir sua conta, entre em contato com um administrador.",
          contact: "Contato",
          cancel: "Cancelar",
          delete: "Excluir",
          validation: {
            required: "Este campo é obrigatório",
            email: "Endereço de e-mail inválido",
            match: "Os campos não correspondem",
            passwordMinLength: "A senha precisa de pelo menos 8 caracteres.",
            passwordDifferent: "A nova senha deve ser diferente da atual.",
          },
        },
      },
    },
  }),
}));

const mocks = vi.hoisted(() => ({
  profile: { data: null as unknown as UserResponse | null },
  updatePassword: vi.fn(),
  requestEmailUpdate: vi.fn(),
  deleteProfile: vi.fn(),
}));

vi.mock("@/redux/services/users/usersService", () => ({
  useGetProfileQuery: () => mocks.profile,
  useUpdatePasswordMutation: () => [
    mocks.updatePassword,
    { isLoading: false, error: null },
  ],
  useRequestEmailUpdateMutation: () => [
    mocks.requestEmailUpdate,
    { isLoading: false, error: null },
  ],
  useDeleteProfileMutation: () => [
    mocks.deleteProfile,
    { isLoading: false, error: null },
  ],
}));

describe("AccountSecurity", () => {
  beforeEach(() => {
    mocks.profile.data = null;
    mocks.updatePassword.mockReset();
    mocks.requestEmailUpdate.mockReset();
    mocks.deleteProfile.mockReset();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders the three cards and treats missing profile as non-member", async () => {
    const user = userEvent.setup();
    render(<AccountSecurity />);
    expect(screen.getByText("Segurança")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Alterar E-mail" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Alterar Senha" })).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: "Excluir Conta" }),
    ).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Excluir Conta" }));
    expect(
      screen.getByText("Tem certeza? Esta ação não pode ser desfeita."),
    ).toBeTruthy();
  });

  it("blocks deletion when profile is a network member", async () => {
    const user = userEvent.setup();
    mocks.profile.data = {
      is_part_of_network: true,
    } as UserResponse;
    render(<AccountSecurity />);
    await user.click(screen.getByRole("button", { name: "Excluir Conta" }));
    expect(
      screen.getByText(
        "Sua conta faz parte da Rede Genômica. Para excluir sua conta, entre em contato com um administrador.",
      ),
    ).toBeTruthy();
  });

  it("allows deletion when profile is not a network member", async () => {
    const user = userEvent.setup();
    mocks.profile.data = {
      is_part_of_network: false,
    } as UserResponse;
    render(<AccountSecurity />);
    await user.click(screen.getByRole("button", { name: "Excluir Conta" }));
    expect(
      screen.getByText("Tem certeza? Esta ação não pode ser desfeita."),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Excluir" })).toBeTruthy();
  });
});
