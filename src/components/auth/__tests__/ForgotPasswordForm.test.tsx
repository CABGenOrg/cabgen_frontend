import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ForgotPasswordForm from "../ForgotPasswordForm";

vi.mock("@/providers/LanguageContext", () => ({ useLanguage: () => "pt" }));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      General: {
        showPassword: "Mostrar senha",
        hidePassword: "Ocultar senha",
      },
      ForgotPassword: {
        title: "Esqueceu a senha?",
        description: "Informe seu e-mail para receber o link de redefinição.",
        emailField: "E-mail",
        emailFieldValidation: "Informe um e-mail válido",
        button: "Enviar",
        success: "E-mail enviado com sucesso",
        backToLogin: "Voltar para o login",
      },
      Errors: {},
    },
  }),
}));

const mocks = vi.hoisted(() => ({
  forgot: vi.fn(),
  state: { isLoading: false, error: null as unknown, isSuccess: false },
}));

vi.mock("@/redux/services/auth/authService", () => ({
  useForgotPasswordMutation: () => [mocks.forgot, mocks.state],
}));

describe("ForgotPasswordForm", () => {
  beforeEach(() => {
    mocks.forgot.mockClear();
    mocks.forgot.mockResolvedValue({ unwrap: () => Promise.resolve() });
    mocks.state.isLoading = false;
    mocks.state.error = null;
    mocks.state.isSuccess = false;
  });

  it("renders email field and submit button", () => {
    render(<ForgotPasswordForm />);
    expect(screen.getByText("Esqueceu a senha?")).toBeTruthy();
    expect(screen.getByLabelText(/^e-mail/i)).toBeTruthy();
    expect(screen.getByText("Enviar")).toBeTruthy();
  });

  it("shows validation error for empty email", async () => {
    const user = userEvent.setup();
    render(<ForgotPasswordForm />);
    await user.click(screen.getByText("Enviar"));
    expect(await screen.findByText("Informe um e-mail válido")).toBeTruthy();
    expect(mocks.forgot).not.toHaveBeenCalled();
  });

  it("shows validation error for invalid email format", async () => {
    const user = userEvent.setup();
    render(<ForgotPasswordForm />);
    await user.type(screen.getByLabelText(/^e-mail/i), "not-an-email");
    // jsdom blocks native type="email" validation on click; submit directly
    const form = document.querySelector("form");
    fireEvent.submit(form!);
    expect(await screen.findByText("Informe um e-mail válido")).toBeTruthy();
    expect(mocks.forgot).not.toHaveBeenCalled();
  });

  it("submits correct email payload", async () => {
    const user = userEvent.setup();
    render(<ForgotPasswordForm />);
    await user.type(screen.getByLabelText(/^e-mail/i), "user@fiocruz.br");
    await user.click(screen.getByText("Enviar"));

    await waitFor(() => {
      expect(mocks.forgot).toHaveBeenCalledWith({ email: "user@fiocruz.br" });
    });
  });

  it("shows error message when mutation fails", () => {
    mocks.state.error = new Error("network error");
    render(<ForgotPasswordForm />);
    expect(screen.getByText("Error: network error")).toBeTruthy();
  });

  it("shows success message and hides form on success", () => {
    mocks.state.isSuccess = true;
    render(<ForgotPasswordForm />);
    expect(screen.getByText("E-mail enviado com sucesso")).toBeTruthy();
    expect(screen.queryByLabelText(/^e-mail/i)).toBeNull();
  });

  it("renders back to login link", () => {
    render(<ForgotPasswordForm />);
    expect(screen.getByText("Voltar para o login")).toBeTruthy();
  });
});
