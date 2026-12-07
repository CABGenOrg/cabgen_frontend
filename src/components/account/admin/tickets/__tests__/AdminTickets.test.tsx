import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TooltipProvider } from "@/components/ui/tooltip";
import AdminTickets from "../AdminTickets";
import type { TicketResponse } from "@/redux/services/admin/adminTicketsService";

// jsdom zero-height container renders no virtual rows
vi.mock("@tanstack/react-virtual", () => ({
  useVirtualizer: (options: { count: number }) => {
    const count = options.count ?? 0;
    const rows = Array.from({ length: count }, (_, i) => ({
      index: i,
      start: i * 48,
      key: i,
    }));
    return {
      getVirtualItems: () => rows,
      getTotalSize: () => count * 48,
      measureElement: () => undefined,
    };
  },
}));

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/account/admin/tickets",
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

vi.mock("@/providers/AuthContext", () => ({
  useAuth: () => ({ user: { id: "admin-1" } }),
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      close: "Fechar",
      Errors: {
        loadErrorTitle: "Erro ao carregar dados",
        loadErrorDescription: "Não foi possível carregar as informações.",
        retry: "Tentar novamente",
      },
      Account: {
        admin: {
          tickets: "Chamados",
          name: "Nome",
          email: "E-mail",
          subject: "Assunto",
          status: "Status",
          adminLabel: "Administrador",
          createdAt: "Criado em",
          actions: "Ações",
          view: "Ver",
          assign: "Atribuir",
          resolve: "Resolver",
          delete: "Excluir",
          cancel: "Cancelar",
          message: "Mensagem",
          institution: "Instituição",
          noTickets: "Nenhum chamado encontrado",
          showingTickets: "{count} chamados",
          deleteConfirm:
            "Tem certeza de que deseja excluir {name}? Esta ação não pode ser desfeita.",
          filterValues: {
            My: "Meus",
            Open: "Abertos",
            Resolved: "Resolvidos",
            All: "Todos",
          },
          ticketStatusValues: {
            OPEN: "Aberto",
            IN_PROGRESS: "Em andamento",
            RESOLVED: "Resolvido",
          },
        },
      },
    },
  }),
}));

const mocks = vi.hoisted(() => ({
  tickets: {
    data: undefined as unknown[] | undefined,
    isLoading: false,
    error: null as unknown,
    refetch: vi.fn(),
  },
  queryArgs: [] as Array<{ status: string; adminID: string }>,
  assign: vi.fn(),
  resolve: vi.fn(),
  delete: vi.fn(),
}));

vi.mock("@/redux/services/admin/adminTicketsService", () => ({
  useGetTicketsQuery: (args: { status: string; adminID: string }) => {
    mocks.queryArgs.push(args);
    return mocks.tickets;
  },
  useAssignTicketMutation: () => [mocks.assign, { isLoading: false }],
  useResolveTicketMutation: () => [mocks.resolve, { isLoading: false }],
  useDeleteTicketMutation: () => [
    mocks.delete,
    { isLoading: false, error: null },
  ],
}));

const makeTicket = (over: Record<string, unknown> = {}) =>
  ({
    id: "ticket-1",
    name: "Bruno Souza",
    email: "bruno@fiocruz.br",
    institution: "Fiocruz",
    subject: "Erro no upload",
    message: "Não consigo enviar arquivos fasta.",
    status: "OPEN",
    created_at: "2026-01-10T12:00:00Z",
    admin_id: null,
    admin: null,
    ...over,
  }) as unknown as TicketResponse;

const loadedState = () => {
  mocks.tickets.data = [
    makeTicket(),
    makeTicket({
      id: "ticket-2",
      name: "Carla Dias",
      email: "carla@uenf.br",
      institution: "",
      subject: "Dúvida sobre análise",
      message: "Como interpretar o relatório?",
      status: "IN_PROGRESS",
      created_at: "2026-01-11T09:30:00Z",
      admin: "Ana",
    }),
    makeTicket({
      id: "ticket-3",
      name: "Diego Lima",
      email: "diego@lapsi.br",
      institution: "UFRJ",
      subject: "Senha expirada",
      message: "Minha senha expirou.",
      status: "RESOLVED",
      created_at: "2026-01-12T18:45:00Z",
      admin: "Ana",
    }),
  ];
  mocks.tickets.isLoading = false;
  mocks.tickets.error = null;
};

const lastQueryArgs = () => mocks.queryArgs[mocks.queryArgs.length - 1];

// Radix Tooltip (IconButton) requires a provider
const renderPage = () =>
  render(
    <TooltipProvider>
      <AdminTickets />
    </TooltipProvider>,
  );

describe("AdminTickets", () => {
  beforeEach(() => {
    mocks.queryArgs.length = 0;
    loadedState();
    mocks.assign.mockReset();
    mocks.resolve.mockReset();
    mocks.delete.mockReset();
    mocks.tickets.refetch.mockReset();
    mocks.assign.mockReturnValue({ unwrap: () => Promise.resolve() });
    mocks.resolve.mockReturnValue({ unwrap: () => Promise.resolve() });
    mocks.delete.mockReturnValue({ unwrap: () => Promise.resolve("ok") });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders header, filter buttons and ticket rows", () => {
    renderPage();
    expect(screen.getByRole("heading", { name: "Chamados" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Meus" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Abertos" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Resolvidos" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Todos" })).toBeTruthy();
    expect(screen.getByText("Bruno Souza")).toBeTruthy();
    expect(screen.getByText("Erro no upload")).toBeTruthy();
    expect(screen.getByText("Aberto")).toBeTruthy();
    expect(screen.getByText("Em andamento")).toBeTruthy();
    expect(screen.getByText("Resolvido")).toBeTruthy();
    expect(screen.getByText("—")).toBeTruthy(); // unassigned admin
    expect(screen.getByText("10/01/2026")).toBeTruthy();
    expect(screen.getByText("3 chamados")).toBeTruthy();
    // one action button per row status
    expect(screen.getAllByRole("button", { name: "Ver" }).length).toBe(3);
    expect(screen.getByRole("button", { name: "Atribuir" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Resolver" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Excluir" })).toBeTruthy();
  });

  it("shows empty state when there are no tickets", () => {
    mocks.tickets.data = [];
    renderPage();
    expect(screen.getByText("Nenhum chamado encontrado")).toBeTruthy();
  });

  it("shows error state and retries", async () => {
    const user = userEvent.setup();
    mocks.tickets.data = [];
    mocks.tickets.error = new Error("boom");
    renderPage();
    expect(screen.getByText("Erro ao carregar dados")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(mocks.tickets.refetch).toHaveBeenCalled();
  });

  it("changes query args when switching status filters", async () => {
    const user = userEvent.setup();
    renderPage();
    expect(lastQueryArgs()).toEqual({ status: "OPEN", adminID: "" });
    await user.click(screen.getByRole("button", { name: "Todos" }));
    expect(lastQueryArgs()).toEqual({ status: "", adminID: "" });
    await user.click(screen.getByRole("button", { name: "Resolvidos" }));
    expect(lastQueryArgs()).toEqual({ status: "RESOLVED", adminID: "" });
    await user.click(screen.getByRole("button", { name: "Meus" }));
    expect(lastQueryArgs()).toEqual({ status: "", adminID: "admin-1" });
  });

  it("opens the view modal with ticket details", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getAllByRole("button", { name: "Ver" })[0]);
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Erro no upload")).toBeTruthy();
    expect(within(dialog).getByText("Aberto")).toBeTruthy();
    expect(within(dialog).getByText("Bruno Souza")).toBeTruthy();
    expect(within(dialog).getByText("bruno@fiocruz.br")).toBeTruthy();
    expect(within(dialog).getByText("Fiocruz")).toBeTruthy();
    expect(
      within(dialog).getByText("Não consigo enviar arquivos fasta."),
    ).toBeTruthy();
    await user.click(within(dialog).getByRole("button", { name: "Fechar" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("assigns an open ticket", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole("button", { name: "Atribuir" }));
    await waitFor(() => expect(mocks.assign).toHaveBeenCalledWith("ticket-1"));
  });

  it("resolves an in-progress ticket", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole("button", { name: "Resolver" }));
    await waitFor(() =>
      expect(mocks.resolve).toHaveBeenCalledWith("ticket-2"),
    );
  });

  it("deletes a resolved ticket after confirmation", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole("button", { name: "Excluir" }));
    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByText(
        /Tem certeza de que deseja excluir Senha expirada\?/,
      ),
    ).toBeTruthy();
    await user.click(
      within(dialog).getByRole("button", { name: "Excluir" }),
    );
    await waitFor(() => expect(mocks.delete).toHaveBeenCalledWith("ticket-3"));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
