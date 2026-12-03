import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LoginForm from "../LoginForm";

const mockRouter = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => mockRouter,
}));

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      Login: {
        usernameField: "Usuário",
        passwordField: "Senha",
        usernameFieldValidation: "Usuário é obrigatório",
        passwordFieldValidation: "Senha é obrigatória",
        loginBtn: "Entrar",
        formFooter1: "Não tem conta? ",
        formFooter2: "Cadastre-se",
        forgotPassword: "Esqueceu sua senha?",
      },
      Errors: {
        invalidCredentials: "Credenciais inválidas",
      },
      General: {
        showPassword: "Mostrar senha",
        hidePassword: "Ocultar senha",
      },
    },
  }),
}));

const mocks = vi.hoisted(() => ({
  login: vi.fn(),
  state: { isLoading: false, error: null as unknown, isSuccess: false },
}));

vi.mock("@/redux/services/auth/authService", () => ({
  useLoginMutation: () => [mocks.login, mocks.state],
}));

const fillForm = async (user: ReturnType<typeof userEvent.setup>) => {
  const usernameInput = screen.getByLabelText(/^usuário/i);
  const passwordInput = screen.getByLabelText(/^senha/i);
  await user.type(usernameInput, "admin@example.com");
  await user.type(passwordInput, "password123");
  const submitButton = screen.getByRole("button", { name: "Entrar" });
  await user.click(submitButton);
};

describe("LoginForm", () => {
  beforeEach(() => {
    mockRouter.push.mockClear();
    mocks.login.mockClear();
    mocks.login.mockResolvedValue({ unwrap: () => Promise.resolve() });
    mocks.state.isLoading = false;
    mocks.state.error = null;
    mocks.state.isSuccess = false;
  });

  it("renders username and password fields", () => {
    render(<LoginForm />);
    expect(screen.getByLabelText(/^usuário/i)).toBeTruthy();
    expect(screen.getByLabelText(/^senha/i)).toBeTruthy();
  });

  it("renders login button", () => {
    render(<LoginForm />);
    expect(screen.getByText("Entrar")).toBeTruthy();
  });

  it("shows validation error for empty username", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);
    await user.click(screen.getByText("Entrar"));
    expect(await screen.findByText("Usuário é obrigatório")).toBeTruthy();
  });

  it("shows validation error for empty password", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);
    await user.click(screen.getByText("Entrar"));
    expect(await screen.findByText("Senha é obrigatória")).toBeTruthy();
  });

  it("renders links to register and forgot-password", () => {
    render(<LoginForm />);
    expect(screen.getByText("Cadastre-se")).toBeTruthy();
    expect(screen.getByText("Esqueceu sua senha?")).toBeTruthy();
  });

  it("toggles password visibility", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);
    const toggleButton = screen.getByLabelText("Mostrar senha");
    await user.click(toggleButton);
    expect(toggleButton.getAttribute("aria-pressed")).toBe("true");
  });

  it("calls login with correct payload", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    await fillForm(user);

    await waitFor(() => {
      expect(mocks.login).toHaveBeenCalledWith({
        username: "admin@example.com",
        password: "password123",
      });
    });
  });

  it("redirects to account page on success", async () => {
    // Component redirects via useEffect when isSuccess is true
    mocks.state.isSuccess = true;
    render(<LoginForm />);

    await waitFor(() => {
      expect(mockRouter.push).toHaveBeenCalledWith("/pt/account");
    });
  });

  it("shows error message on failed login", () => {
    // RTK Query mutations don't reject; error comes from hook state
    mocks.state.error = new Error("Invalid credentials");
    render(<LoginForm />);

    expect(screen.getByText("Error: Invalid credentials")).toBeTruthy();
  });
});
