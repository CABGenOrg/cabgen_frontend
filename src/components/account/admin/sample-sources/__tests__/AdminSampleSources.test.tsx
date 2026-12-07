import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TooltipProvider } from "@/components/ui/tooltip";
import AdminSampleSources from "../AdminSampleSources";
import type {
  AdminSampleSourceTableResponse,
  AdminSampleSourceDetailResponse,
} from "@/redux/services/admin/adminSampleSourcesService";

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
  usePathname: () => "/account/admin/sample-sources",
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      close: "Fechar",
      General: {},
      Errors: {
        loadErrorTitle: "Erro ao carregar dados",
        loadErrorDescription:
          "Não foi possível carregar as informações. Tente novamente.",
        retry: "Tentar novamente",
      },
      Account: {
        admin: {
          sampleSources: "Fontes de Amostras",
          newSampleSource: "Nova Fonte de Amostra",
          search: "Buscar...",
          name: "Nome",
          group: "Grupo",
          isActive: "Ativo",
          actions: "Ações",
          edit: "Editar",
          delete: "Excluir",
          cancel: "Cancelar",
          deleteConfirm: "Tem certeza de que deseja excluir {name}?",
          activeValues: { yes: "Sim", no: "Não" },
          noSampleSources: "Nenhuma fonte de amostra encontrada",
          showingSampleSources: "{count} fontes de amostras",
        },
      },
    },
  }),
}));

vi.mock("../AdminSampleSourceModal", () => ({
  default: (props: {
    initial?: { names?: { pt?: string } } | undefined;
  }) => (
    <div data-testid="sample-source-modal">
      {props.initial ? props.initial.names?.pt ?? "" : "new"}
    </div>
  ),
}));

const mocks = vi.hoisted(() => ({
  full: {
    data: [] as Array<{
      id: string;
      name: string;
      group: string;
      is_active: boolean;
    }>,
    isLoading: false,
    error: null as unknown,
    refetch: vi.fn(),
  },
  search: {
    data: [] as Array<Record<string, unknown>>,
    error: null as unknown,
    refetch: vi.fn(),
  },
  byId: {} as Record<
    string,
    {
      id: string;
      names: { pt: string; en: string; es: string };
      groups: { pt: string; en: string; es: string };
      is_active: boolean;
    }
  >,
  deleteSampleSource: vi.fn(),
}));

vi.mock("@/redux/services/admin/adminSampleSourcesService", () => ({
  useGetSampleSourcesQuery: () => mocks.full,
  useGetSampleSourcesNyNameOrGroupQuery: () => mocks.search,
  useGetSampleSourceByIdQuery: (id: string) => ({
    data: mocks.byId[id],
    isLoading: false,
    error: null,
  }),
  useDeleteSampleSourceMutation: () => [
    mocks.deleteSampleSource,
    { isLoading: false, error: null },
  ],
}));

const rowA: AdminSampleSourceTableResponse = {
  id: "ss-1",
  name: "Água",
  group: "Ambiental",
  is_active: true,
};
const rowB: AdminSampleSourceTableResponse = {
  id: "ss-2",
  name: "Sangue",
  group: "Clínico",
  is_active: false,
};

// distinct from rowA.name: edit-modal initial comes from the by-ID query, not the table row
const detail: AdminSampleSourceDetailResponse = {
  id: "ss-1",
  names: { pt: "Água Mineral", en: "Mineral Water", es: "Agua Mineral" },
  groups: { pt: "Ambiental", en: "Environmental", es: "Ambiental" },
  is_active: true,
};

const loadedState = () => {
  mocks.full.data = [rowA, rowB];
  mocks.full.isLoading = false;
  mocks.full.error = null;
  mocks.byId["ss-1"] = detail;
};

// Radix Tooltip (IconButton) requires a provider
const renderPage = () =>
  render(
    <TooltipProvider>
      <AdminSampleSources />
    </TooltipProvider>,
  );

describe("AdminSampleSources", () => {
  beforeEach(() => {
    mocks.full.refetch.mockReset();
    mocks.search.refetch.mockReset();
    mocks.deleteSampleSource.mockReset();
    mocks.deleteSampleSource.mockReturnValue({
      unwrap: () => Promise.resolve("deleted"),
    });
    loadedState();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders header, table rows and active badges", () => {
    renderPage();
    expect(
      screen.getByRole("heading", { name: "Fontes de Amostras" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Nova Fonte de Amostra" }),
    ).toBeTruthy();
    expect(screen.getByText("Água")).toBeTruthy();
    expect(screen.getByText("Ambiental")).toBeTruthy();
    expect(screen.getByText("Sangue")).toBeTruthy();
    expect(screen.getByText("Clínico")).toBeTruthy();
    expect(screen.getByText("Sim")).toBeTruthy();
    expect(screen.getByText("Não")).toBeTruthy();
    expect(screen.getByText("2 fontes de amostras")).toBeTruthy();
  });

  it("shows empty state when no sample sources", () => {
    mocks.full.data = [];
    renderPage();
    expect(
      screen.getByText("Nenhuma fonte de amostra encontrada"),
    ).toBeTruthy();
  });

  it("shows error state and retries with the list refetch", async () => {
    const user = userEvent.setup();
    mocks.full.data = [];
    mocks.full.error = new Error("boom");
    renderPage();
    expect(screen.getByText("Erro ao carregar dados")).toBeTruthy();
    expect(
      screen.getByText(
        "Não foi possível carregar as informações. Tente novamente.",
      ),
    ).toBeTruthy();
    await user.click(
      screen.getByRole("button", { name: "Tentar novamente" }),
    );
    expect(mocks.full.refetch).toHaveBeenCalled();
    expect(mocks.search.refetch).not.toHaveBeenCalled();
  });

  it("opens create modal from header action", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(
      screen.getByRole("button", { name: "Nova Fonte de Amostra" }),
    );
    expect(screen.getByTestId("sample-source-modal").textContent).toBe("new");
  });

  it("opens edit modal with initial from the by-ID query", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getAllByRole("button", { name: "Editar" })[0]);
    expect(screen.getByTestId("sample-source-modal").textContent).toBe(
      "Água Mineral",
    );
  });

  it("deletes a sample source after confirmation", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getAllByRole("button", { name: "Excluir" })[0]);

    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByText(/Tem certeza de que deseja excluir Água\?/),
    ).toBeTruthy();
    await user.click(
      within(dialog).getByRole("button", { name: "Excluir" }),
    );

    await waitFor(() =>
      expect(mocks.deleteSampleSource).toHaveBeenCalledWith("ss-1"),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
