import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ChangeEmailCard from "../ChangeEmailCard";

vi.mock("@/providers/LanguageContext", () => ({ useLanguage: () => "pt" }));

const mocks = vi.hoisted(() => ({
  requestEmailUpdate: vi.fn(),
  toast: vi.fn(),
  state: { isLoading: false, error: null as unknown },
}));

vi.mock("@/redux/services/users/usersService", () => ({
  useRequestEmailUpdateMutation: () => [mocks.requestEmailUpdate, mocks.state],
}));

vi.mock("@/hooks/use-toast", () => ({
  toast: mocks.toast,
}));

const dict = {
  changeEmail: "Alterar E-mail",
  changeEmailDescription:
    "Um link de verificação será enviado para o novo endereço de e-mail.",
  newEmail: "Novo E-mail",
  confirmNewEmail: "Confirmar Novo E-mail",
  sendVerification: "Enviar Verificação",
  requestEmailSuccess: "E-mail de verificação enviado.",
  validation: {
    required: "Este campo é obrigatório",
    email: "Endereço de e-mail inválido",
    match: "Os campos não correspondem",
  },
};

const fillEmails = async (
  user: ReturnType<typeof userEvent.setup>,
  email: string,
  confirm: string,
) => {
  await user.type(screen.getByLabelText(/^novo e-mail/i), email);
  await user.type(screen.getByLabelText(/^confirmar novo e-mail/i), confirm);
};

describe("ChangeEmailCard", () => {
  beforeEach(() => {
    mocks.requestEmailUpdate.mockReset();
    mocks.toast.mockReset();
    // component calls requestEmailUpdate(...).unwrap(): mock must return an
    // object with unwrap, not a Promise (mockResolvedValue would break .unwrap)
    mocks.requestEmailUpdate.mockImplementation(() => ({
      unwrap: () => Promise.resolve(),
    }));
    mocks.state.isLoading = false;
    mocks.state.error = null;
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders fields and submit button", () => {
    render(<ChangeEmailCard dict={dict} errorsDict={{}} />);
    expect(screen.getByText("Alterar E-mail")).toBeTruthy();
    expect(screen.getByLabelText(/^novo e-mail/i)).toBeTruthy();
    expect(screen.getByLabelText(/^confirmar novo e-mail/i)).toBeTruthy();
    expect(screen.getByText("Enviar Verificação")).toBeTruthy();
  });

  it("shows required errors on empty submit", async () => {
    const user = userEvent.setup();
    render(<ChangeEmailCard dict={dict} errorsDict={{}} />);
    await user.click(screen.getByText("Enviar Verificação"));
    expect(
      (await screen.findAllByText("Este campo é obrigatório")).length,
    ).toBe(2);
    expect(mocks.requestEmailUpdate).not.toHaveBeenCalled();
  });

  it("shows invalid email error", async () => {
    const user = userEvent.setup();
    render(<ChangeEmailCard dict={dict} errorsDict={{}} />);
    // "a@b.c" passes HTML5 email constraint (jsdom blocks submit otherwise)
    // but fails the stricter zod email format
    await fillEmails(user, "a@b.c", "a@b.c");
    await user.click(screen.getByText("Enviar Verificação"));
    expect(await screen.findByText("Endereço de e-mail inválido")).toBeTruthy();
    expect(mocks.requestEmailUpdate).not.toHaveBeenCalled();
  });

  it("shows match error when emails differ", async () => {
    const user = userEvent.setup();
    render(<ChangeEmailCard dict={dict} errorsDict={{}} />);
    await fillEmails(user, "maria@fiocruz.br", "outro@fiocruz.br");
    await user.click(screen.getByText("Enviar Verificação"));
    expect(await screen.findByText("Os campos não correspondem")).toBeTruthy();
    expect(mocks.requestEmailUpdate).not.toHaveBeenCalled();
  });

  it("submits payload, toasts success and resets form", async () => {
    const user = userEvent.setup();
    render(<ChangeEmailCard dict={dict} errorsDict={{}} />);
    await fillEmails(user, "maria@fiocruz.br", "maria@fiocruz.br");
    await user.click(screen.getByText("Enviar Verificação"));

    await waitFor(() =>
      expect(mocks.requestEmailUpdate).toHaveBeenCalledWith({
        new_email: "maria@fiocruz.br",
        confirm_new_email: "maria@fiocruz.br",
      }),
    );
    expect(mocks.toast).toHaveBeenCalledWith({
      description: "E-mail de verificação enviado.",
    });
    await waitFor(() =>
      expect(
        (screen.getByLabelText(/^novo e-mail/i) as HTMLInputElement).value,
      ).toBe(""),
    );
  });

  it("shows api error from errorsDict", () => {
    mocks.state.error = "internalServer";
    render(
      <ChangeEmailCard dict={dict} errorsDict={{ internalServer: "Erro interno" }} />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Erro interno");
  });
});
