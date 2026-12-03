import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ChangePasswordCard from "../ChangePasswordCard";

vi.mock("@/providers/LanguageContext", () => ({ useLanguage: () => "pt" }));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      General: {
        showPassword: "Mostrar senha",
        hidePassword: "Ocultar senha",
      },
    },
  }),
}));

const mocks = vi.hoisted(() => ({
  updatePassword: vi.fn(),
  toast: vi.fn(),
  state: { isLoading: false, error: null as unknown },
}));

vi.mock("@/redux/services/users/usersService", () => ({
  useUpdatePasswordMutation: () => [mocks.updatePassword, mocks.state],
}));

vi.mock("@/hooks/use-toast", () => ({
  toast: mocks.toast,
}));

const dict = {
  changePassword: "Alterar Senha",
  changePasswordDescription: "Atualize a senha da sua conta.",
  currentPassword: "Senha Atual",
  newPassword: "Nova Senha",
  confirmPassword: "Confirmar Senha",
  save: "Salvar",
  changePasswordSuccess: "Senha atualizada com sucesso.",
  validation: {
    required: "Este campo é obrigatório",
    match: "Os campos não correspondem",
    passwordMinLength: "A senha precisa de pelo menos 8 caracteres.",
    passwordDifferent: "A nova senha deve ser diferente da atual.",
  },
};

const fillPasswords = async (
  user: ReturnType<typeof userEvent.setup>,
  current: string,
  next: string,
  confirm: string,
) => {
  await user.type(screen.getByLabelText(/^senha atual/i), current);
  await user.type(screen.getByLabelText(/^nova senha/i), next);
  await user.type(screen.getByLabelText(/^confirmar senha/i), confirm);
};

describe("ChangePasswordCard", () => {
  beforeEach(() => {
    mocks.updatePassword.mockReset();
    mocks.toast.mockReset();
    // component calls updatePassword(...).unwrap(): mock must return an
    // object with unwrap, not a Promise (mockResolvedValue would break .unwrap)
    mocks.updatePassword.mockImplementation(() => ({
      unwrap: () => Promise.resolve(),
    }));
    mocks.state.isLoading = false;
    mocks.state.error = null;
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders fields and submit button", () => {
    render(<ChangePasswordCard dict={dict} errorsDict={{}} />);
    expect(screen.getByText("Alterar Senha")).toBeTruthy();
    expect(screen.getByLabelText(/^senha atual/i)).toBeTruthy();
    expect(screen.getByLabelText(/^nova senha/i)).toBeTruthy();
    expect(screen.getByLabelText(/^confirmar senha/i)).toBeTruthy();
    expect(screen.getByText("Salvar")).toBeTruthy();
  });

  it("shows required errors on empty submit", async () => {
    const user = userEvent.setup();
    render(<ChangePasswordCard dict={dict} errorsDict={{}} />);
    await user.click(screen.getByText("Salvar"));
    expect(
      (await screen.findAllByText("Este campo é obrigatório")).length,
    ).toBe(3);
    expect(mocks.updatePassword).not.toHaveBeenCalled();
  });

  it("shows min length error for short new password", async () => {
    const user = userEvent.setup();
    render(<ChangePasswordCard dict={dict} errorsDict={{}} />);
    await fillPasswords(user, "secret123", "abc", "abc");
    await user.click(screen.getByText("Salvar"));
    expect(
      await screen.findByText("A senha precisa de pelo menos 8 caracteres."),
    ).toBeTruthy();
    expect(mocks.updatePassword).not.toHaveBeenCalled();
  });

  it("shows match error when passwords differ", async () => {
    const user = userEvent.setup();
    render(<ChangePasswordCard dict={dict} errorsDict={{}} />);
    await fillPasswords(user, "secret123", "newpass123", "different1");
    await user.click(screen.getByText("Salvar"));
    expect(await screen.findByText("Os campos não correspondem")).toBeTruthy();
    expect(mocks.updatePassword).not.toHaveBeenCalled();
  });

  it("shows error when new password equals current", async () => {
    const user = userEvent.setup();
    render(<ChangePasswordCard dict={dict} errorsDict={{}} />);
    await fillPasswords(user, "secret123", "secret123", "secret123");
    await user.click(screen.getByText("Salvar"));
    expect(
      await screen.findByText("A nova senha deve ser diferente da atual."),
    ).toBeTruthy();
    expect(mocks.updatePassword).not.toHaveBeenCalled();
  });

  it("submits payload, toasts success and resets form", async () => {
    const user = userEvent.setup();
    render(<ChangePasswordCard dict={dict} errorsDict={{}} />);
    await fillPasswords(user, "secret123", "newpass123", "newpass123");
    await user.click(screen.getByText("Salvar"));

    await waitFor(() =>
      expect(mocks.updatePassword).toHaveBeenCalledWith({
        current_password: "secret123",
        new_password: "newpass123",
        confirm_password: "newpass123",
      }),
    );
    expect(mocks.toast).toHaveBeenCalledWith({
      description: "Senha atualizada com sucesso.",
    });
    await waitFor(() =>
      expect(
        (screen.getByLabelText(/^senha atual/i) as HTMLInputElement).value,
      ).toBe(""),
    );
  });

  it("shows api error from errorsDict", () => {
    mocks.state.error = "internalServer";
    render(
      <ChangePasswordCard
        dict={dict}
        errorsDict={{ internalServer: "Erro interno" }}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Erro interno");
  });
});
