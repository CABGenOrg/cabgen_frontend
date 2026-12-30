import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import RegisterForm from "../RegisterForm";

// jsdom polyfills for Radix Select & Checkbox
window.HTMLElement.prototype.hasPointerCapture = vi.fn();
window.HTMLElement.prototype.releasePointerCapture = vi.fn();
window.HTMLElement.prototype.scrollIntoView = vi.fn();
globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

vi.mock("@/providers/LanguageContext", () => ({ useLanguage: () => "pt" }));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      Register: {
        nameField: "Nome",
        countryField: "País",
        countryFieldLabel: "Selecione um país",
        usernameField: "Usuário",
        networkField: "Faz parte da rede",
        networkYes: "Sim",
        networkNo: "Não",
        networkHint: "Marque se participa de uma rede",
        interestField: "Interesse",
        institutionField: "Instituição",
        emailField: "E-mail",
        confirmEmailField: "Confirmar e-mail",
        passwordField: "Senha",
        confirmPasswordField: "Confirmar senha",
        roleField: "Cargo",
        registerBtn: "Registrar",
        formFooter1: "Já tem conta? ",
        formFooter2: "Faça login",
        success: "Registro realizado com sucesso",
        nameFieldValidation: "Nome é obrigatório",
        usernameFieldValidation: "Nome de usuário é obrigatório",
        emailFieldValidationNull: "E-mail é obrigatório",
        emailFieldValidationValid: "Informe um e-mail válido",
        confirmEmailFieldValidationNull: "Confirmação de e-mail é obrigatória",
        confirmEmailFieldValidationValid: "Informe um e-mail válido",
        passwordFieldValidationNull: "Senha é obrigatória",
        passwordFieldValidationMinimum: "Mínimo de 8 caracteres",
        confirmPasswordFieldValidation: "Confirmação de senha é obrigatória",
        countryFieldValidation: "Selecione um país",
        networkFieldValidation: "Selecione uma opção",
        bothEmailFieldsValidation: "Os e-mails não coincidem",
        bothPasswordFieldsValidation: "As senhas não coincidem",
        acceptTermsPrefix: "Li e aceito os ",
        termsOfUse: "Termos de Uso",
        acceptTermsAnd: " e a ",
        privacyPolicy: "Política de Privacidade",
        acceptTermsValidation:
          "Você deve aceitar os Termos de Uso e a Política de Privacidade.",
      },
      Errors: {
        generic: "Erro ao registrar",
      },
      General: {
        showPassword: "Mostrar senha",
        hidePassword: "Ocultar senha",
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

const mocks = vi.hoisted(() => ({
  register: vi.fn(),
  toast: vi.fn(),
  state: { isLoading: false, error: null as unknown, isSuccess: false },
}));

vi.mock("@/redux/services/auth/authService", () => ({
  useRegisterMutation: () => [mocks.register, mocks.state],
}));

vi.mock("@/hooks/use-toast", () => ({
  toast: mocks.toast,
}));

const fillForm = async (
  user: ReturnType<typeof userEvent.setup>,
  options: { acceptTerms?: boolean } = {},
) => {
  const { acceptTerms = true } = options;
  await user.type(screen.getByLabelText(/^nome/i), "Maria Silva");
  await user.type(screen.getByLabelText(/^usuário/i), "maria");
  await user.type(screen.getByLabelText(/^e-mail/i), "maria@fiocruz.br");
  await user.type(screen.getByLabelText(/^confirmar e-mail/i), "maria@fiocruz.br");
  await user.type(screen.getByLabelText(/^senha/i), "password123");
  await user.type(screen.getByLabelText(/^confirmar senha/i), "password123");
  const countryTrigger = screen.getByRole("combobox");
  await user.click(countryTrigger);
  await user.click(await screen.findByRole("option", { name: "Brasil" }));
  await user.click(screen.getByRole("button", { name: "Sim" }));
  if (acceptTerms) {
    await user.click(screen.getByRole("checkbox"));
  }
};

describe("RegisterForm", () => {
  beforeEach(() => {
    mocks.register.mockClear();
    mocks.toast.mockClear();
    // mutation mock returns { unwrap }, not a Promise
    mocks.register.mockImplementation(() => ({
      unwrap: () => Promise.resolve(),
    }));
    mocks.state.isLoading = false;
    mocks.state.error = null;
    mocks.state.isSuccess = false;
  });

  it("renders form fields and register button", () => {
    render(<RegisterForm />);
    expect(screen.getByLabelText(/^nome/i)).toBeTruthy();
    expect(screen.getByLabelText(/^usuário/i)).toBeTruthy();
    expect(screen.getByLabelText(/^e-mail/i)).toBeTruthy();
    expect(screen.getByLabelText(/^senha/i)).toBeTruthy();
    expect(screen.getByText("Registrar")).toBeTruthy();
  });

  it("renders footer link to login", () => {
    render(<RegisterForm />);
    expect(screen.getByText("Faça login")).toBeTruthy();
  });

  it("renders links to terms of use and privacy policy", () => {
    render(<RegisterForm />);
    const termsLink = screen.getByRole("link", { name: "Termos de Uso" });
    const privacyLink = screen.getByRole("link", {
      name: "Política de Privacidade",
    });

    expect(termsLink).toHaveAttribute("href", "/terms-of-use");
    expect(termsLink).toHaveAttribute("target", "_blank");
    expect(privacyLink).toHaveAttribute("href", "/privacy-policy");
    expect(privacyLink).toHaveAttribute("target", "_blank");
  });

  it("renders fields in the expected order", () => {
    render(<RegisterForm />);
    const elements = [
      screen.getByLabelText(/^nome/i),
      screen.getByLabelText(/^usuário/i),
      screen.getByLabelText(/^e-mail/i),
      screen.getByLabelText(/^confirmar e-mail/i),
      screen.getByLabelText(/^senha/i),
      screen.getByLabelText(/^confirmar senha/i),
      screen.getByRole("combobox"),
      screen.getByLabelText(/^interesse/i),
      screen.getByLabelText(/^instituição/i),
      screen.getByLabelText(/^cargo/i),
      screen.getByText("Faz parte da rede"),
      screen.getByRole("checkbox"),
    ];

    for (let i = 0; i < elements.length - 1; i++) {
      expect(
        elements[i].compareDocumentPosition(elements[i + 1]) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    }
  });

  it("shows validation error when terms checkbox is not accepted", async () => {
    const user = userEvent.setup();
    render(<RegisterForm />);
    await fillForm(user, { acceptTerms: false });
    await user.click(screen.getByText("Registrar"));

    expect(
      await screen.findByText(
        "Você deve aceitar os Termos de Uso e a Política de Privacidade.",
      ),
    ).toBeTruthy();
    expect(mocks.register).not.toHaveBeenCalled();
  });

  it("shows required errors on empty submit", async () => {
    const user = userEvent.setup();
    render(<RegisterForm />);
    await user.click(screen.getByText("Registrar"));
    expect(await screen.findByText("Nome é obrigatório")).toBeTruthy();
    expect(mocks.register).not.toHaveBeenCalled();
  });

  it("shows mismatch error when emails differ", async () => {
    const user = userEvent.setup();
    render(<RegisterForm />);
    await fillForm(user);
    const confirmEmail = screen.getByLabelText(/^confirmar e-mail/i);
    await user.clear(confirmEmail);
    await user.type(confirmEmail, "other@fiocruz.br");
    await user.click(screen.getByText("Registrar"));
    expect(await screen.findByText("Os e-mails não coincidem")).toBeTruthy();
    expect(mocks.register).not.toHaveBeenCalled();
  });

  it("shows mismatch error when passwords differ", async () => {
    const user = userEvent.setup();
    render(<RegisterForm />);
    await fillForm(user);
    const confirmPassword = screen.getByLabelText(/^confirmar senha/i);
    await user.clear(confirmPassword);
    await user.type(confirmPassword, "password456");
    await user.click(screen.getByText("Registrar"));
    expect(await screen.findByText("As senhas não coincidem")).toBeTruthy();
    expect(mocks.register).not.toHaveBeenCalled();
  });

  it("shows minimum length error for short password", async () => {
    const user = userEvent.setup();
    render(<RegisterForm />);
    await fillForm(user);
    const password = screen.getByLabelText(/^senha/i);
    await user.clear(password);
    await user.type(password, "short");
    await user.click(screen.getByText("Registrar"));
    expect(await screen.findByText("Mínimo de 8 caracteres")).toBeTruthy();
    expect(mocks.register).not.toHaveBeenCalled();
  });

  it("submits correct payload with boolean conversion and without accept_terms", async () => {
    const user = userEvent.setup();
    render(<RegisterForm />);
    await fillForm(user);
    await user.click(screen.getByText("Registrar"));

    await waitFor(() => {
      expect(mocks.register).toHaveBeenCalledWith({
        name: "Maria Silva",
        username: "maria",
        email: "maria@fiocruz.br",
        confirm_email: "maria@fiocruz.br",
        password: "password123",
        confirm_password: "password123",
        country_code: "BRA",
        interest: "",
        institution: "",
        role: "",
        is_part_of_network: true,
      });
    });
    expect(mocks.register.mock.calls[0][0]).not.toHaveProperty("accept_terms");
  });

  it("shows error message when mutation fails", () => {
    // RTK Query mutations don't reject; error comes from hook state
    mocks.state.error = new Error("network error");
    render(<RegisterForm />);

    expect(screen.getByText("Error: network error")).toBeTruthy();
  });

  it("shows success toast on successful registration", async () => {
    const user = userEvent.setup();
    render(<RegisterForm />);
    await fillForm(user);
    await user.click(screen.getByText("Registrar"));

    await waitFor(() => {
      expect(mocks.toast).toHaveBeenCalledWith({
        description: "Registro realizado com sucesso",
      });
    });
  });

  it("persists non-sensitive fields in sessionStorage while excluding passwords", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<RegisterForm />);

    await user.type(screen.getByLabelText(/^nome/i), "Maria Rascunho");
    await user.type(screen.getByLabelText(/^e-mail/i), "rascunho@fiocruz.br");
    await user.type(screen.getByLabelText(/^senha/i), "secret123");
    await user.type(screen.getByLabelText(/^confirmar senha/i), "secret123");
    unmount();

    const stored = JSON.parse(
      sessionStorage.getItem("cabgen:draft:register") ?? "{}",
    );
    expect(stored.name).toBe("Maria Rascunho");
    expect(stored.email).toBe("rascunho@fiocruz.br");
    expect(stored.password).toBeUndefined();
    expect(stored.confirm_password).toBeUndefined();

    render(<RegisterForm />);
    expect((screen.getByLabelText(/^nome/i) as HTMLInputElement).value).toBe(
      "Maria Rascunho",
    );
    expect((screen.getByLabelText(/^senha/i) as HTMLInputElement).value).toBe(
      "",
    );
    expect(
      (screen.getByLabelText(/^confirmar senha/i) as HTMLInputElement).value,
    ).toBe("");
  });
});
