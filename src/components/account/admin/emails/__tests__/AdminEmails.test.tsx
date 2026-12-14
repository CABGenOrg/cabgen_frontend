import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminEmails from "../AdminEmails";

const mocks = vi.hoisted(() => ({
  usersData: [
    { id: "u1", name: "Ana Silva", username: "anasilva", email: "ana@test.com" },
    { id: "u2", name: "Bruno Costa", username: "bruno", email: "bruno@test.com" },
  ],
  usersError: null as unknown,
  sendDirect: vi.fn(),
  directState: { isLoading: false, error: null as unknown, reset: vi.fn() },
  sendUser: vi.fn(),
  userState: { isLoading: false, error: null as unknown, reset: vi.fn() },
  sendBroadcast: vi.fn(),
  broadcastState: { isLoading: false, error: null as unknown, reset: vi.fn() },
  toast: vi.fn(),
}));

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      close: "Fechar",
      Errors: {
        optionsLoadError: "Erro ao carregar opções",
        internalServer: "Erro interno do servidor",
      },
      Account: {
        admin: {
          emails: {
            title: "E-mails",
            subtitle: "Envie e-mails personalizados.",
            tabs: {
              user: "Usuário específico",
              direct: "E-mail direto",
              broadcast: "Todos os usuários",
            },
            descriptions: {
              user: "Descrição usuário",
              direct: "Descrição direto",
              broadcast: "Descrição broadcast",
            },
            recipientEmail: "E-mail de destino",
            recipientEmailPlaceholder: "usuario@exemplo.com",
            recipientUser: "Usuário",
            selectUser: "Selecione um usuário...",
            subject: "Assunto",
            subjectPlaceholder: "Digite o assunto...",
            body: "Mensagem",
            bodyPlaceholder: "Digite a mensagem...",
            send: "Enviar e-mail",
            sending: "Enviando...",
            cancel: "Cancelar",
            confirmSend: "Confirmar envio",
            broadcastWarning: "Atenção: todos os usuários ativos receberão.",
            broadcastConfirmTitle: "Enviar para todos?",
            broadcastConfirmDescription: "Confirme o envio em massa.",
            successDirect: "E-mail enviado.",
            successUser: "E-mail enfileirado.",
            successBroadcast: "Broadcast enfileirado.",
            validation: {
              required: "Campo obrigatório",
              invalidEmail: "E-mail inválido",
              emailMax: "Máximo 255",
              subjectMax: "Máximo 200",
              bodyMax: "Máximo 10000",
            },
          },
        },
      },
    },
  }),
}));

vi.mock("@/redux/services/admin/adminUsersService", () => ({
  useGetUsersQuery: () => ({
    data: { data: mocks.usersData, total_pages: 1 },
    error: mocks.usersError,
  }),
}));

vi.mock("@/redux/services/admin/adminEmailsService", () => ({
  useSendDirectEmailMutation: () => [mocks.sendDirect, mocks.directState],
  useSendUserEmailMutation: () => [mocks.sendUser, mocks.userState],
  useSendBroadcastEmailMutation: () => [
    mocks.sendBroadcast,
    mocks.broadcastState,
  ],
}));

vi.mock("@/hooks/use-toast", () => ({
  toast: mocks.toast,
}));

vi.mock("@/components/forms/SmartSelect", () => ({
  SmartSelect: ({
    value,
    onChange,
    options,
    placeholder,
  }: {
    value: string;
    onChange: (val: string) => void;
    options: { value: string; label: string }[];
    placeholder: string;
  }) => (
    <select
      aria-label="Usuário"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  ),
}));

describe("AdminEmails", () => {
  beforeEach(() => {
    mocks.usersError = null;
    mocks.directState.isLoading = false;
    mocks.directState.error = null;
    mocks.directState.reset.mockClear();
    mocks.userState.isLoading = false;
    mocks.userState.error = null;
    mocks.userState.reset.mockClear();
    mocks.broadcastState.isLoading = false;
    mocks.broadcastState.error = null;
    mocks.broadcastState.reset.mockClear();
    mocks.toast.mockClear();
    mocks.sendDirect.mockReset();
    mocks.sendDirect.mockImplementation(() => ({
      unwrap: () => Promise.resolve({ message: "ok" }),
    }));
    mocks.sendUser.mockReset();
    mocks.sendUser.mockImplementation(() => ({
      unwrap: () => Promise.resolve({ message: "ok" }),
    }));
    mocks.sendBroadcast.mockReset();
    mocks.sendBroadcast.mockImplementation(() => ({
      unwrap: () => Promise.resolve({ message: "ok" }),
    }));
  });

  it("renders title and all three mode tabs", () => {
    render(<AdminEmails />);
    expect(screen.getByRole("heading", { name: "E-mails" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Usuário específico" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("tab", { name: "E-mail direto" })).toBeInTheDocument();
    expect(
      screen.getByRole("tab", { name: "Todos os usuários" }),
    ).toBeInTheDocument();
  });

  it("shows validation errors when submitting empty form", async () => {
    const user = userEvent.setup();
    render(<AdminEmails />);
    await user.click(screen.getByRole("button", { name: "Enviar e-mail" }));
    expect(await screen.findAllByText("Campo obrigatório")).toHaveLength(3);
    expect(mocks.sendUser).not.toHaveBeenCalled();
  });

  it("submits specific user email and shows success toast", async () => {
    const user = userEvent.setup();
    render(<AdminEmails />);

    await user.selectOptions(screen.getByLabelText("Usuário"), "u1");
    await user.type(
      screen.getByPlaceholderText("Digite o assunto..."),
      "Aviso importante",
    );
    await user.type(
      screen.getByPlaceholderText("Digite a mensagem..."),
      "Conteúdo do aviso",
    );
    await user.click(screen.getByRole("button", { name: "Enviar e-mail" }));

    await waitFor(() => {
      expect(mocks.sendUser).toHaveBeenCalledWith({
        userId: "u1",
        data: { subject: "Aviso importante", body: "Conteúdo do aviso" },
      });
    });
    expect(mocks.toast).toHaveBeenCalledWith({
      description: "E-mail enfileirado.",
    });
  });

  it("validates and submits direct email", async () => {
    const user = userEvent.setup();
    render(<AdminEmails />);

    await user.click(screen.getByRole("tab", { name: "E-mail direto" }));
    await user.type(
      screen.getByPlaceholderText("usuario@exemplo.com"),
      "externo@lab.org",
    );
    await user.type(
      screen.getByPlaceholderText("Digite o assunto..."),
      "Contato",
    );
    await user.type(
      screen.getByPlaceholderText("Digite a mensagem..."),
      "Mensagem direta",
    );
    await user.click(screen.getByRole("button", { name: "Enviar e-mail" }));

    await waitFor(() => {
      expect(mocks.sendDirect).toHaveBeenCalledWith({
        email: "externo@lab.org",
        subject: "Contato",
        body: "Mensagem direta",
      });
    });
    expect(mocks.toast).toHaveBeenCalledWith({
      description: "E-mail enviado.",
    });
  });

  it("requires confirmation modal before sending broadcast email", async () => {
    const user = userEvent.setup();
    render(<AdminEmails />);

    await user.click(screen.getByRole("tab", { name: "Todos os usuários" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Atenção: todos os usuários ativos receberão.",
    );

    await user.type(
      screen.getByPlaceholderText("Digite o assunto..."),
      "Manutenção",
    );
    await user.type(
      screen.getByPlaceholderText("Digite a mensagem..."),
      "Sistema offline às 22h",
    );
    await user.click(screen.getByRole("button", { name: "Enviar e-mail" }));

    expect(await screen.findByText("Enviar para todos?")).toBeInTheDocument();
    expect(mocks.sendBroadcast).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByText("Enviar para todos?")).not.toBeInTheDocument();
    expect(mocks.sendBroadcast).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Enviar e-mail" }));
    await user.click(
      await screen.findByRole("button", { name: "Confirmar envio" }),
    );

    await waitFor(() => {
      expect(mocks.sendBroadcast).toHaveBeenCalledWith({
        subject: "Manutenção",
        body: "Sistema offline às 22h",
      });
    });
    expect(mocks.toast).toHaveBeenCalledWith({
      description: "Broadcast enfileirado.",
    });
  });

  it("displays API error message when active mutation fails", () => {
    mocks.userState.error = "Falha no envio SMTP";
    render(<AdminEmails />);
    expect(screen.getByText("Falha no envio SMTP")).toBeInTheDocument();
  });
});
