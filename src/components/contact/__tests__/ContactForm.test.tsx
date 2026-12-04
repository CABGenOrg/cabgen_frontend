import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ContactForm from "../ContactForm";

vi.mock("next/image", () => ({
  default: (rawProps: Record<string, unknown>) => {
    const imgProps = { ...rawProps };
    delete imgProps.blurDataURL;
    delete imgProps.placeholder;
    delete imgProps.priority;
    delete imgProps.quality;
    delete imgProps.fill;
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...imgProps} alt={imgProps.alt as string} />;
  },
}));

vi.mock("@/providers/LanguageContext", () => ({ useLanguage: () => "pt" }));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      Contact: {
        formSubtitle: "Por favor, deixe sua mensagem, dúvida ou sugestão.",
        nameField: "Nome",
        nameFieldValidation: "O nome é obrigatório.",
        emailField: "E-mail",
        emailFieldValidationNull: "O e-mail é obrigatório",
        emailFieldValidationValid: "Insira um e-mail válido.",
        institutionField: "Instituição",
        institutionFieldValidation: "A instituição é obrigatória.",
        subjectField: "Assunto",
        subjectFieldValidation: "O assunto é obrigatório.",
        messageField: "Mensagem",
        messageFieldValidation: "A mensagem é obrigatória.",
        sendBtn: "Enviar",
        successMessage: "Mensagem enviada com sucesso.",
      },
      Errors: {
        internalServer: "Erro interno",
      },
    },
  }),
}));

const mocks = vi.hoisted(() => ({
  contact: vi.fn(),
  toast: vi.fn(),
  state: { isLoading: false, error: null as unknown },
}));

vi.mock("@/redux/services/contact/contactService", () => ({
  useContactMutation: () => [mocks.contact, mocks.state],
}));

vi.mock("@/hooks/use-toast", () => ({
  toast: mocks.toast,
}));

const fillForm = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText(/^nome/i), "Maria Silva");
  await user.type(screen.getByLabelText(/^e-mail/i), "maria@fiocruz.br");
  await user.type(screen.getByLabelText(/^instituição/i), "Fiocruz");
  await user.type(screen.getByLabelText(/^assunto/i), "Parceria");
  await user.type(screen.getByLabelText(/^mensagem/i), "Gostaria de saber mais.");
};

describe("ContactForm", () => {
  beforeEach(() => {
    mocks.contact.mockReset();
    mocks.toast.mockReset();
    // mutation mock returns { unwrap }, not a Promise
    mocks.contact.mockImplementation(() => ({
      unwrap: () => Promise.resolve(),
    }));
    mocks.state.isLoading = false;
    mocks.state.error = null;
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders subtitle, all fields and submit button", () => {
    render(<ContactForm />);
    expect(
      screen.getByText("Por favor, deixe sua mensagem, dúvida ou sugestão."),
    ).toBeTruthy();
    expect(screen.getByLabelText(/^nome/i)).toBeTruthy();
    expect(screen.getByLabelText(/^e-mail/i)).toBeTruthy();
    expect(screen.getByLabelText(/^instituição/i)).toBeTruthy();
    expect(screen.getByLabelText(/^assunto/i)).toBeTruthy();
    expect(screen.getByLabelText(/^mensagem/i)).toBeTruthy();
    expect(screen.getByText("Enviar")).toBeTruthy();
  });

  it("shows required errors on empty submit and does not call mutation", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    await user.click(screen.getByText("Enviar"));
    expect(
      await screen.findByText("O nome é obrigatório."),
    ).toBeTruthy();
    expect(screen.getByText("O e-mail é obrigatório")).toBeTruthy();
    expect(screen.getByText("A instituição é obrigatória.")).toBeTruthy();
    expect(screen.getByText("O assunto é obrigatório.")).toBeTruthy();
    expect(screen.getByText("A mensagem é obrigatória.")).toBeTruthy();
    expect(mocks.contact).not.toHaveBeenCalled();
  });

  it("shows invalid email error and does not call mutation", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    await user.type(screen.getByLabelText(/^e-mail/i), "not-an-email");
    await user.type(screen.getByLabelText(/^nome/i), "Maria Silva");
    await user.type(screen.getByLabelText(/^instituição/i), "Fiocruz");
    await user.type(screen.getByLabelText(/^assunto/i), "Parceria");
    await user.type(screen.getByLabelText(/^mensagem/i), "Mensagem");
    // jsdom blocks native type="email" validation on click; submit directly
    fireEvent.submit(document.querySelector("form")!);
    expect(await screen.findByText("Insira um e-mail válido.")).toBeTruthy();
    expect(mocks.contact).not.toHaveBeenCalled();
  });

  it("submits full payload, toasts success and resets form", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillForm(user);
    await user.click(screen.getByText("Enviar"));

    await waitFor(() =>
      expect(mocks.contact).toHaveBeenCalledWith({
        name: "Maria Silva",
        email: "maria@fiocruz.br",
        institution: "Fiocruz",
        subject: "Parceria",
        message: "Gostaria de saber mais.",
      }),
    );
    expect(mocks.toast).toHaveBeenCalledWith({
      description: "Mensagem enviada com sucesso.",
    });
    await waitFor(() =>
      expect(
        (screen.getByLabelText(/^nome/i) as HTMLInputElement).value,
      ).toBe(""),
    );
  });

  it("does not toast nor reset when mutation rejects", async () => {
    mocks.contact.mockImplementation(() => ({
      unwrap: () => Promise.reject(new Error("network error")),
    }));
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillForm(user);
    await user.click(screen.getByText("Enviar"));

    await waitFor(() => expect(mocks.contact).toHaveBeenCalled());
    expect(mocks.toast).not.toHaveBeenCalled();
    expect((screen.getByLabelText(/^nome/i) as HTMLInputElement).value).toBe(
      "Maria Silva",
    );
  });

  it("shows api error message when mutation has error", () => {
    mocks.state.error = "internalServer";
    render(<ContactForm />);
    expect(screen.getByRole("alert")).toHaveTextContent("Erro interno");
  });

  it("shows loading state on submit button while isLoading", () => {
    mocks.state.isLoading = true;
    render(<ContactForm />);
    expect(
      (screen.getByText("Enviar").closest("button") as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });
});
