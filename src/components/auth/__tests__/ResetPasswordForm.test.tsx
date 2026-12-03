import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ResetPasswordForm from "../ResetPasswordForm";

vi.mock("@/providers/LanguageContext", () => ({ useLanguage: () => "pt" }));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      General: {
        showPassword: "Mostrar senha",
        hidePassword: "Ocultar senha",
      },
      ResetPassword: {
        newPasswordField: "Nova senha",
        confirmPasswordField: "Confirmar senha",
        confirmPasswordFieldValidation: "Campo obrigatório",
        newPasswordFieldValidationMinimum: "Mínimo de 8 caracteres",
        bothPasswordFieldsValidation: "As senhas não coincidem",
        button: "Redefinir senha",
        success: "Senha redefinida com sucesso",
        backToLogin: "Voltar para o login",
      },
      Errors: {},
    },
  }),
}));

const mocks = vi.hoisted(() => ({
  reset: vi.fn(),
  state: { isLoading: false, error: null as unknown, isSuccess: false },
}));

vi.mock("@/redux/services/auth/authService", () => ({
  useResetPasswordMutation: () => [mocks.reset, mocks.state],
}));

const TOKEN = "reset-token-123";

const renderForm = () => render(<ResetPasswordForm token={TOKEN} />);

describe("ResetPasswordForm", () => {
  beforeEach(() => {
    mocks.reset.mockClear();
    mocks.reset.mockResolvedValue({ unwrap: () => Promise.resolve() });
    mocks.state.isLoading = false;
    mocks.state.error = null;
    mocks.state.isSuccess = false;
  });

  it("renders both password fields and submit button", () => {
    renderForm();
    expect(screen.getByLabelText(/^nova senha/i)).toBeTruthy();
    expect(screen.getByLabelText(/^confirmar senha/i)).toBeTruthy();
    expect(screen.getByText("Redefinir senha")).toBeTruthy();
  });

  it("shows required error for empty fields", async () => {
    const user = userEvent.setup();
    renderForm();
    await user.click(screen.getByText("Redefinir senha"));
    expect(
      (await screen.findAllByText("Campo obrigatório")).length,
    ).toBeGreaterThan(0);
    expect(mocks.reset).not.toHaveBeenCalled();
  });

  it("shows minimum length error for short password", async () => {
    const user = userEvent.setup();
    renderForm();
    await user.type(screen.getByLabelText(/^nova senha/i), "short");
    await user.type(screen.getByLabelText(/^confirmar senha/i), "short");
    await user.click(screen.getByText("Redefinir senha"));
    expect(
      await screen.findByText("Mínimo de 8 caracteres"),
    ).toBeTruthy();
    expect(mocks.reset).not.toHaveBeenCalled();
  });

  it("shows mismatch error when passwords differ", async () => {
    const user = userEvent.setup();
    renderForm();
    await user.type(screen.getByLabelText(/^nova senha/i), "password123");
    await user.type(screen.getByLabelText(/^confirmar senha/i), "password456");
    await user.click(screen.getByText("Redefinir senha"));
    expect(await screen.findByText("As senhas não coincidem")).toBeTruthy();
    expect(mocks.reset).not.toHaveBeenCalled();
  });

  it("submits token and passwords in payload", async () => {
    const user = userEvent.setup();
    renderForm();
    await user.type(screen.getByLabelText(/^nova senha/i), "password123");
    await user.type(screen.getByLabelText(/^confirmar senha/i), "password123");
    await user.click(screen.getByText("Redefinir senha"));

    await waitFor(() => {
      expect(mocks.reset).toHaveBeenCalledWith({
        token: TOKEN,
        new_password: "password123",
        confirm_password: "password123",
      });
    });
  });

  it("shows success screen on success", () => {
    mocks.state.isSuccess = true;
    renderForm();
    expect(screen.getByText("Senha redefinida com sucesso")).toBeTruthy();
    expect(screen.queryByLabelText(/^nova senha/i)).toBeNull();
    expect(screen.getByText("Voltar para o login")).toBeTruthy();
  });

  it("shows error message when mutation fails", () => {
    mocks.state.error = new Error("expired token");
    renderForm();
    expect(screen.getByText("Error: expired token")).toBeTruthy();
  });
});
