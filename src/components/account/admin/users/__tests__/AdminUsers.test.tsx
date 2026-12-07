import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TooltipProvider } from "@/components/ui/tooltip";
import AdminUsers from "../AdminUsers";
import type { AdminUserResponse } from "@/redux/services/admin/adminUsersService";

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
  usePathname: () => "/account/admin/users",
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      close: "Fechar",
      General: {
        pagination: {
          page: "Página {page} de {total}",
          previous: "Página anterior",
          next: "Próxima página",
        },
      },
      Errors: {
        loadErrorTitle: "Erro ao carregar dados",
        loadErrorDescription: "Não foi possível carregar as informações.",
        retry: "Tentar novamente",
      },
      Account: {
        admin: {
          users: "Usuários",
          newUser: "Novo Usuário",
          search: "Buscar...",
          name: "Nome",
          username: "Nome de usuário",
          userRole: "Função",
          roleValues: { Admin: "Administrador", Collaborator: "Colaborador" },
          isActive: "Ativo",
          activeValues: { yes: "Sim", no: "Não" },
          network: "Rede Genômica",
          activatedBy: "Ativado Por",
          actions: "Ações",
          activate: "Ativar",
          deactivate: "Desativar",
          edit: "Editar",
          delete: "Excluir",
          cancel: "Cancelar",
          deleteConfirm: "Tem certeza de que deseja excluir {name}?",
          noResults: "Nenhum usuário encontrado",
          showing: "{count} usuários",
        },
      },
    },
  }),
}));

vi.mock("../AdminUserModal", () => ({
  default: (props: { initial?: { name?: string } | undefined }) => (
    <div data-testid="user-modal">
      {props.initial ? `edit:${props.initial.name}` : "add"}
    </div>
  ),
}));

const mocks = vi.hoisted(() => ({
  users: {
    data: undefined as { data: unknown[]; total_pages: number } | undefined,
    isLoading: false,
    error: null as unknown,
    refetch: vi.fn(),
  },
  queryArgs: [] as Array<{ input?: string; page?: number }>,
  deleteUser: vi.fn(),
  activateUser: vi.fn(),
  deactivateUser: vi.fn(),
}));

vi.mock("@/redux/services/admin/adminUsersService", () => ({
  useGetUsersQuery: (args: { input?: string; page?: number }) => {
    mocks.queryArgs.push(args);
    return mocks.users;
  },
  useDeleteUserMutation: () => [
    mocks.deleteUser,
    { isLoading: false, error: null },
  ],
  useActivateUserMutation: () => [
    mocks.activateUser,
    { isLoading: false, error: null },
  ],
  useDeactivateUserMutation: () => [
    mocks.deactivateUser,
    { isLoading: false, error: null },
  ],
}));

const makeUser = (over: Record<string, unknown> = {}) =>
  ({
    id: "user-42",
    name: "Ana Paula",
    username: "ana",
    email: "ana@fiocruz.br",
    user_role: "Admin",
    is_active: true,
    is_part_of_network: true,
    activated_by: "admin",
    ...over,
  }) as unknown as AdminUserResponse;

const loadedState = () => {
  mocks.users.data = {
    data: [
      makeUser(),
      makeUser({
        id: "user-43",
        name: "Bruno Costa",
        username: "bruno",
        user_role: "Collaborator",
        is_active: false,
        is_part_of_network: false,
        activated_by: "",
      }),
    ],
    total_pages: 1,
  };
  mocks.users.isLoading = false;
  mocks.users.error = null;
};

const lastQueryArgs = () => mocks.queryArgs[mocks.queryArgs.length - 1];

// Radix Tooltip (IconButton) requires a provider
const renderPage = () =>
  render(
    <TooltipProvider>
      <AdminUsers />
    </TooltipProvider>,
  );

describe("AdminUsers", () => {
  beforeEach(() => {
    mocks.queryArgs.length = 0;
    loadedState();
    mocks.deleteUser.mockReset();
    mocks.activateUser.mockReset();
    mocks.deactivateUser.mockReset();
    mocks.users.refetch.mockReset();
    mocks.deleteUser.mockReturnValue({ unwrap: () => Promise.resolve() });
    mocks.activateUser.mockReturnValue({ unwrap: () => Promise.resolve() });
    mocks.deactivateUser.mockReturnValue({ unwrap: () => Promise.resolve() });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders header, table rows, role labels and badges", () => {
    renderPage();
    expect(screen.getByRole("heading", { name: "Usuários" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Novo Usuário" })).toBeTruthy();
    expect(screen.getByText("Ana Paula")).toBeTruthy();
    expect(screen.getByText("bruno")).toBeTruthy();
    expect(screen.getByText("Administrador")).toBeTruthy();
    expect(screen.getByText("Colaborador")).toBeTruthy();
    expect(screen.getByText("admin")).toBeTruthy();
    // active + network badges: two Sim (row 1) and two Não (row 2)
    expect(screen.getAllByText("Sim").length).toBe(2);
    expect(screen.getAllByText("Não").length).toBe(2);
    expect(screen.getByText("2 usuários")).toBeTruthy();
  });

  it("shows empty state when no users", () => {
    mocks.users.data = { data: [], total_pages: 1 };
    renderPage();
    expect(screen.getByText("Nenhum usuário encontrado")).toBeTruthy();
  });

  it("shows error state and retries", async () => {
    const user = userEvent.setup();
    mocks.users.data = { data: [], total_pages: 1 };
    mocks.users.error = new Error("boom");
    renderPage();
    expect(screen.getByText("Erro ao carregar dados")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(mocks.users.refetch).toHaveBeenCalled();
  });

  it("opens create modal from header action", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole("button", { name: "Novo Usuário" }));
    expect(screen.getByTestId("user-modal").textContent).toBe("add");
  });

  it("opens edit modal with the row user as initial", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getAllByRole("button", { name: "Editar" })[0]);
    expect(screen.getByTestId("user-modal").textContent).toBe("edit:Ana Paula");
  });

  it("toggles row active state via activate/deactivate mutations", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole("button", { name: "Desativar" }));
    expect(mocks.deactivateUser).toHaveBeenCalledWith("user-42");
    expect(mocks.activateUser).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Ativar" }));
    expect(mocks.activateUser).toHaveBeenCalledWith("user-43");
  });

  it("deletes a user after confirmation", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getAllByRole("button", { name: "Excluir" })[0]);

    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByText(/Tem certeza de que deseja excluir Ana Paula\?/),
    ).toBeTruthy();
    await user.click(
      within(dialog).getByRole("button", { name: "Excluir" }),
    );

    await waitFor(() =>
      expect(mocks.deleteUser).toHaveBeenCalledWith("user-42"),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("next page changes query args", async () => {
    const user = userEvent.setup();
    mocks.users.data = {
      data: [makeUser(), makeUser({ id: "user-43", name: "Bruno Costa", username: "bruno", user_role: "Collaborator", is_active: false, is_part_of_network: false, activated_by: "" })],
      total_pages: 2,
    };
    renderPage();
    await user.click(screen.getByRole("button", { name: "Próxima página" }));
    expect(lastQueryArgs()?.page).toBe(2);
  });

  it("search feeds the query input and resets page", async () => {
    const user = userEvent.setup();
    mocks.users.data = {
      data: [makeUser(), makeUser({ id: "user-43", name: "Bruno Costa", username: "bruno", user_role: "Collaborator", is_active: false, is_part_of_network: false, activated_by: "" })],
      total_pages: 2,
    };
    renderPage();

    await user.click(screen.getByRole("button", { name: "Próxima página" }));
    expect(lastQueryArgs()?.page).toBe(2);

    await user.type(screen.getByPlaceholderText("Buscar..."), "ana");
    await waitFor(() => {
      expect(lastQueryArgs()?.input).toBe("ana");
      expect(lastQueryArgs()?.page).toBe(1);
    });
  });

  it("decrements page when deleting the last row of a page", async () => {
    const user = userEvent.setup();
    mocks.users.data = { data: [makeUser()], total_pages: 2 };
    renderPage();

    await user.click(screen.getByRole("button", { name: "Próxima página" }));
    expect(lastQueryArgs()?.page).toBe(2);

    await user.click(screen.getAllByRole("button", { name: "Excluir" })[0]);
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: "Excluir",
      }),
    );

    await waitFor(() =>
      expect(mocks.deleteUser).toHaveBeenCalledWith("user-42"),
    );
    await waitFor(() => expect(lastQueryArgs()?.page).toBe(1));
  });
});
