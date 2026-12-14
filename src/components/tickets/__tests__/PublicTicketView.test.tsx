import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PublicTicketView from "../PublicTicketView";
import type { PublicTicketResponse } from "@/redux/services/contact/contactService";

const mocks = vi.hoisted(() => ({
  ticketQuery: {
    data: undefined as PublicTicketResponse | undefined,
    isLoading: false,
    error: null as unknown,
    refetch: vi.fn(),
  },
  reply: vi.fn(),
  replyState: { isLoading: false, error: null as unknown },
  toast: vi.fn(),
}));

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      Errors: {
        retry: "Tentar novamente",
        internalServer: "Erro interno",
      },
      PublicTicket: {
        title: "Atendimento de Chamado",
        originalMessage: "Mensagem original",
        messages: "Mensagens",
        noMessages: "Nenhuma resposta até o momento.",
        replyLabel: "Nova resposta",
        replyPlaceholder: "Escreva sua mensagem para a equipe...",
        sendReply: "Enviar resposta",
        sending: "Enviando...",
        replySuccess: "Resposta enviada com sucesso.",
        resolvedNotice:
          "Este chamado foi resolvido e não aceita novas mensagens.",
        notFoundError: "Chamado não encontrado ou link inválido.",
        backToContact: "Ir para Contato",
        statusValues: {
          OPEN: "Aberto",
          IN_PROGRESS: "Em Andamento",
          RESOLVED: "Resolvido",
        },
        validation: {
          minLength: "A mensagem deve ter pelo menos 2 caracteres.",
          maxLength: "A mensagem deve ter no máximo 5.000 caracteres.",
        },
      },
    },
  }),
}));

vi.mock("@/redux/services/contact/contactService", () => ({
  useGetPublicTicketQuery: () => mocks.ticketQuery,
  useReplyPublicTicketMutation: () => [mocks.reply, mocks.replyState],
}));

vi.mock("@/hooks/use-toast", () => ({
  toast: mocks.toast,
}));

const baseTicket: PublicTicketResponse = {
  subject: "Dúvida sobre amostra",
  message: "Como envio duas amostras?",
  status: "IN_PROGRESS",
  created_at: "2026-12-14T15:00:00Z",
  messages: [
    {
      id: "m1",
      sender_type: "ADMIN",
      sender_name: "Equipe CABGen",
      message: "Você pode usar a planilha em lote.",
      created_at: "2026-12-14T15:10:00Z",
    },
    {
      id: "m2",
      sender_type: "COLLABORATOR",
      sender_name: "Maria",
      message: "Certo, onde baixo o modelo?",
      created_at: "2026-12-14T15:20:00Z",
    },
  ],
};

describe("PublicTicketView", () => {
  beforeEach(() => {
    mocks.ticketQuery.data = { ...baseTicket };
    mocks.ticketQuery.isLoading = false;
    mocks.ticketQuery.error = null;
    mocks.ticketQuery.refetch.mockReset();
    mocks.reply.mockReset();
    mocks.reply.mockReturnValue({ unwrap: () => Promise.resolve({}) });
    mocks.replyState.isLoading = false;
    mocks.replyState.error = null;
    mocks.toast.mockClear();
  });

  it("renders loading skeleton while fetching ticket", () => {
    mocks.ticketQuery.isLoading = true;
    mocks.ticketQuery.data = undefined;
    render(<PublicTicketView token="tok-1" />);
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("renders error state and contact link when ticket fails to load", async () => {
    const user = userEvent.setup();
    mocks.ticketQuery.data = undefined;
    mocks.ticketQuery.error = "Chamado não encontrado";
    render(<PublicTicketView token="tok-1" />);
    expect(screen.getByText("Chamado não encontrado")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir para Contato" })).toHaveAttribute(
      "href",
      "/contact",
    );
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(mocks.ticketQuery.refetch).toHaveBeenCalledTimes(1);
  });

  it("renders ticket header, original message, and chronological messages", () => {
    render(<PublicTicketView token="tok-1" />);
    expect(
      screen.getByRole("heading", { name: "Dúvida sobre amostra" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Em Andamento")).toBeInTheDocument();
    expect(screen.getByText("Como envio duas amostras?")).toBeInTheDocument();
    expect(screen.getByText("Equipe CABGen")).toBeInTheDocument();
    expect(
      screen.getByText("Você pode usar a planilha em lote."),
    ).toBeInTheDocument();
    expect(screen.getByText("Maria")).toBeInTheDocument();
    expect(
      screen.getByText("Certo, onde baixo o modelo?"),
    ).toBeInTheDocument();
  });

  it("validates minimum reply length before submitting", async () => {
    const user = userEvent.setup();
    render(<PublicTicketView token="tok-1" />);
    await user.type(
      screen.getByPlaceholderText("Escreva sua mensagem para a equipe..."),
      "a",
    );
    await user.click(screen.getByRole("button", { name: "Enviar resposta" }));
    expect(
      await screen.findByText("A mensagem deve ter pelo menos 2 caracteres."),
    ).toBeInTheDocument();
    expect(mocks.reply).not.toHaveBeenCalled();
  });

  it("submits public reply and resets form", async () => {
    const user = userEvent.setup();
    render(<PublicTicketView token="tok-1" />);
    const textarea = screen.getByPlaceholderText(
      "Escreva sua mensagem para a equipe...",
    );
    await user.type(textarea, "Encontrei aqui, obrigado!");
    await user.click(screen.getByRole("button", { name: "Enviar resposta" }));

    await waitFor(() => {
      expect(mocks.reply).toHaveBeenCalledWith({
        token: "tok-1",
        message: "Encontrei aqui, obrigado!",
      });
    });
    expect(mocks.toast).toHaveBeenCalledWith({
      description: "Resposta enviada com sucesso.",
    });
  });

  it("hides reply form and shows resolved notice when ticket is RESOLVED", () => {
    mocks.ticketQuery.data = { ...baseTicket, status: "RESOLVED" };
    render(<PublicTicketView token="tok-1" />);
    expect(
      screen.getByText(
        "Este chamado foi resolvido e não aceita novas mensagens.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Enviar resposta" }),
    ).not.toBeInTheDocument();
  });
});
