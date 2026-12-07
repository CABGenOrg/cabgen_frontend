import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TooltipProvider } from "@/components/ui/tooltip";
import AdminOrigins from "../AdminOrigins";
import type {
  AdminOriginTableResponse,
  AdminOriginDetailResponse,
} from "@/redux/services/admin/adminOriginsService";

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
  usePathname: () => "/account/admin/origins",
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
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
          origins: "Origens",
          newOrigin: "Nova Origem",
          search: "Buscar...",
          name: "Nome",
          isActive: "Ativo",
          actions: "Ações",
          edit: "Editar",
          delete: "Excluir",
          cancel: "Cancelar",
          deleteConfirm: "Tem certeza de que deseja excluir {name}?",
          noOrigins: "Nenhuma origem encontrada",
          showingOrigins: "{count} origens",
          activeValues: { yes: "Sim", no: "Não" },
        },
      },
    },
  }),
}));

vi.mock("../AdminOriginModal", () => ({
  default: (props: {
    initial?: { id: string; names?: { pt?: string } } | undefined;
  }) => (
    <div data-testid="origin-modal">
      {props.initial ? `${props.initial.id}:${props.initial.names?.pt}` : "new"}
    </div>
  ),
}));

const mocks = vi.hoisted(() => ({
  origins: {
    data: undefined as AdminOriginTableResponse[] | undefined,
    isLoading: false,
    error: null as unknown,
    refetch: vi.fn(),
  },
  search: {
    data: undefined as AdminOriginTableResponse[] | undefined,
    error: null as unknown,
    refetch: vi.fn(),
  },
  byId: {
    data: undefined as AdminOriginDetailResponse | undefined,
    isLoading: false,
  },
  searchArgs: [] as Array<{ name: string; skip: boolean | undefined }>,
  byIdArgs: [] as Array<{ id: string; skip: boolean | undefined }>,
  deleteOrigin: vi.fn(),
}));

vi.mock("@/redux/services/admin/adminOriginsService", () => ({
  useGetOriginsQuery: () => mocks.origins,
  useGetOriginsByNameQuery: (name: string, opts?: { skip?: boolean }) => {
    mocks.searchArgs.push({ name, skip: opts?.skip });
    return mocks.search;
  },
  useGetOriginByIDQuery: (id: string, opts?: { skip?: boolean }) => {
    mocks.byIdArgs.push({ id, skip: opts?.skip });
    return mocks.byId;
  },
  useDeleteOriginMutation: () => [
    mocks.deleteOrigin,
    { isLoading: false, error: null },
  ],
}));

const makeOrigin = (over: Record<string, unknown> = {}) =>
  ({
    id: "origin-1",
    name: "LACEN",
    is_active: true,
    ...over,
  }) as unknown as AdminOriginTableResponse;

const loadedState = () => {
  mocks.origins.data = [
    makeOrigin(),
    makeOrigin({ id: "origin-2", name: "INCQS", is_active: false }),
  ];
  mocks.origins.isLoading = false;
  mocks.origins.error = null;
  mocks.search.data = [];
  mocks.search.error = null;
  mocks.byId.data = {
    id: "origin-1",
    names: { pt: "LACEN Detalhe PT", en: "LACEN EN", es: "LACEN ES" },
    is_active: true,
  };
};

const lastSearchArgs = () => mocks.searchArgs[mocks.searchArgs.length - 1];
const lastByIdArgs = () => mocks.byIdArgs[mocks.byIdArgs.length - 1];

// Radix Tooltip (IconButton) requires a provider
const renderPage = () =>
  render(
    <TooltipProvider>
      <AdminOrigins />
    </TooltipProvider>,
  );

describe("AdminOrigins", () => {
  beforeEach(() => {
    mocks.searchArgs.length = 0;
    mocks.byIdArgs.length = 0;
    loadedState();
    mocks.deleteOrigin.mockReset();
    mocks.origins.refetch.mockReset();
    mocks.search.refetch.mockReset();
    mocks.deleteOrigin.mockReturnValue({ unwrap: () => Promise.resolve() });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders header, table data and active badges", () => {
    renderPage();
    expect(screen.getByRole("heading", { name: "Origens" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Nova Origem" })).toBeTruthy();
    expect(screen.getByText("LACEN")).toBeTruthy();
    expect(screen.getByText("INCQS")).toBeTruthy();
    expect(screen.getByText("Sim")).toBeTruthy();
    expect(screen.getByText("Não")).toBeTruthy();
    expect(screen.getByText("2 origens")).toBeTruthy();
  });

  it("shows empty state when no origins", () => {
    mocks.origins.data = [];
    renderPage();
    expect(screen.getByText("Nenhuma origem encontrada")).toBeTruthy();
  });

  it("shows error state and retries with the full-list refetch", async () => {
    const user = userEvent.setup();
    mocks.origins.data = [];
    mocks.origins.error = new Error("boom");
    renderPage();
    expect(screen.getByText("Erro ao carregar dados")).toBeTruthy();
    expect(
      screen.getByText("Não foi possível carregar as informações."),
    ).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(mocks.origins.refetch).toHaveBeenCalled();
    expect(mocks.search.refetch).not.toHaveBeenCalled();
  });

  it("switches to search results while searching", async () => {
    const user = userEvent.setup();
    mocks.search.data = [
      makeOrigin({ id: "origin-9", name: "LACEN Busca" }),
    ];
    renderPage();
    // skip query while search term is empty
    expect(lastSearchArgs()?.skip).toBe(true);

    await user.type(screen.getByPlaceholderText("Buscar..."), "LACEN");
    await waitFor(
      () => expect(lastSearchArgs()?.name).toBe("LACEN"),
      { timeout: 3000 },
    );
    expect(lastSearchArgs()?.skip).toBe(false);
    expect(screen.getByText("LACEN Busca")).toBeTruthy();
    expect(screen.getByText("1 origens")).toBeTruthy();
  });

  it("opens create modal from header action", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole("button", { name: "Nova Origem" }));
    expect(screen.getByTestId("origin-modal").textContent).toBe("new");
  });

  it("opens edit modal with the by-ID query data", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getAllByRole("button", { name: "Editar" })[0]);
    expect(lastByIdArgs()).toEqual({ id: "origin-1", skip: false });
    expect(screen.getByTestId("origin-modal").textContent).toBe(
      "origin-1:LACEN Detalhe PT",
    );
  });

  it("deletes an origin after confirmation", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getAllByRole("button", { name: "Excluir" })[0]);

    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByText(/Tem certeza de que deseja excluir LACEN\?/),
    ).toBeTruthy();
    await user.click(
      within(dialog).getByRole("button", { name: "Excluir" }),
    );

    await waitFor(() =>
      expect(mocks.deleteOrigin).toHaveBeenCalledWith("origin-1"),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
