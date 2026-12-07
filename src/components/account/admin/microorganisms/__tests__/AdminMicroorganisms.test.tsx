import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TooltipProvider } from "@/components/ui/tooltip";
import AdminMicroorganisms from "../AdminMicroorganisms";
import type {
  AdminMicroorganismTableResponse,
  AdminMicroorganismDetailResponse,
} from "@/redux/services/admin/adminMicroorganismsService";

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
  usePathname: () => "/account/admin/microorganisms",
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      close: "Fechar",
      Errors: {
        loadErrorTitle: "Erro ao carregar dados",
        loadErrorDescription:
          "Não foi possível carregar as informações. Tente novamente.",
        retry: "Tentar novamente",
      },
      Account: {
        option: { microorganism: { other: "Outro" } },
        admin: {
          microorganisms: "Microrganismos",
          newMicroorganism: "Novo Microrganismo",
          search: "Buscar...",
          taxon: "Taxon",
          taxonValues: { Bacteria: "Bactéria", Virus: "Vírus" },
          species: "Espécie",
          variety: "Variedade",
          isActive: "Ativo",
          activeValues: { yes: "Sim", no: "Não" },
          actions: "Ações",
          edit: "Editar",
          delete: "Excluir",
          cancel: "Cancelar",
          deleteConfirm: "Tem certeza de que deseja excluir {name}?",
          noMicroorganisms: "Nenhum microrganismo encontrado",
          showingMicroorganisms: "{count} microrganismos",
        },
      },
    },
  }),
}));

vi.mock("../AdminMicroorganismModal", () => ({
  default: (props: {
    initial?: { species?: string; variety?: { pt?: string } } | null;
  }) => (
    <div data-testid="microorganism-modal">
      {props.initial
        ? `${props.initial.species}:${props.initial.variety?.pt ?? ""}`
        : "new"}
    </div>
  ),
}));

const mocks = vi.hoisted(() => ({
  full: {
    data: [] as unknown as AdminMicroorganismTableResponse[],
    isLoading: false,
    error: null as unknown,
    refetch: vi.fn(),
  },
  search: {
    data: [] as unknown as AdminMicroorganismTableResponse[],
    error: null as unknown,
    refetch: vi.fn(),
  },
  byId: {
    data: undefined as AdminMicroorganismDetailResponse | undefined,
  },
  deleteMicroorganism: vi.fn(),
}));

vi.mock("@/redux/services/admin/adminMicroorganismsService", () => ({
  useGetMicroorganismsQuery: () => mocks.full,
  useGetMicroorganismsBySpeciesQuery: () => mocks.search,
  useGetMicroorganismByIdQuery: () => ({
    data: mocks.byId.data,
    isLoading: false,
  }),
  useDeleteMicroorganismMutation: () => [
    mocks.deleteMicroorganism,
    { isLoading: false, error: null },
  ],
}));

const makeMicro = (over: Record<string, unknown> = {}) =>
  ({
    id: "micro-1",
    taxon: "Bacteria",
    species: "Klebsiella pneumoniae",
    variety: "option.microorganism.other",
    is_active: true,
    ...over,
  }) as unknown as AdminMicroorganismTableResponse;

const loadedState = () => {
  mocks.full.data = [
    makeMicro(),
    makeMicro({
      id: "micro-2",
      taxon: "Virus",
      species: "Influenza A",
      variety: "H1N1",
      is_active: false,
    }),
  ];
  mocks.full.isLoading = false;
  mocks.full.error = null;
  mocks.search.data = [];
  mocks.search.error = null;
  mocks.byId.data = {
    id: "micro-1",
    taxon: "Bacteria",
    species: "Klebsiella pneumoniae",
    variety: { pt: "Variedade A", en: "Variety A", es: "Variedad A" },
    is_active: true,
  };
};

// Radix Tooltip (IconButton) requires a provider
const renderPage = () =>
  render(
    <TooltipProvider>
      <AdminMicroorganisms />
    </TooltipProvider>,
  );

describe("AdminMicroorganisms", () => {
  beforeEach(() => {
    loadedState();
    mocks.full.refetch.mockReset();
    mocks.search.refetch.mockReset();
    mocks.deleteMicroorganism.mockReset();
    mocks.deleteMicroorganism.mockReturnValue({
      unwrap: () => Promise.resolve(),
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders header, table rows and active badges", () => {
    renderPage();
    expect(
      screen.getByRole("heading", { name: "Microrganismos" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Novo Microrganismo" }),
    ).toBeTruthy();
    expect(screen.getByText("Bactéria")).toBeTruthy();
    expect(screen.getByText("Klebsiella pneumoniae")).toBeTruthy();
    expect(screen.getByText("Outro")).toBeTruthy();
    expect(screen.getByText("Influenza A")).toBeTruthy();
    expect(screen.getByText("H1N1")).toBeTruthy();
    expect(screen.getByText("Sim")).toBeTruthy();
    expect(screen.getByText("Não")).toBeTruthy();
    expect(screen.getByText("2 microrganismos")).toBeTruthy();
  });

  it("shows empty state when no microorganisms", () => {
    mocks.full.data = [];
    renderPage();
    expect(
      screen.getByText("Nenhum microrganismo encontrado"),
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
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(mocks.full.refetch).toHaveBeenCalled();
    expect(mocks.search.refetch).not.toHaveBeenCalled();
  });

  it("opens create modal from header action", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(
      screen.getByRole("button", { name: "Novo Microrganismo" }),
    );
    expect(screen.getByTestId("microorganism-modal").textContent).toBe("new");
  });

  it("opens edit modal prefilled from the by-ID query data", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getAllByRole("button", { name: "Editar" })[0]);
    expect(screen.getByTestId("microorganism-modal").textContent).toBe(
      "Klebsiella pneumoniae:Variedade A",
    );
  });

  it("deletes a microorganism after confirmation and closes the modal", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getAllByRole("button", { name: "Excluir" })[0]);

    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByText(
        /Tem certeza de que deseja excluir Klebsiella pneumoniae\?/,
      ),
    ).toBeTruthy();
    await user.click(
      within(dialog).getByRole("button", { name: "Excluir" }),
    );

    await waitFor(() =>
      expect(mocks.deleteMicroorganism).toHaveBeenCalledWith("micro-1"),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
