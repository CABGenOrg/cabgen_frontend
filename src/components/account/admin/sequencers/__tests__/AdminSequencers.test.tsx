import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TooltipProvider } from "@/components/ui/tooltip";
import AdminSequencers from "../AdminSequencers";
import type { AdminSequencerTableResponse } from "@/redux/services/admin/adminSequencersService";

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
  usePathname: () => "/account/admin/sequencers",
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
          sequencers: "Sequenciadores",
          newSequencer: "Novo Sequenciador",
          search: "Buscar...",
          brand: "Marca",
          model: "Modelo",
          isActive: "Ativo",
          actions: "Ações",
          edit: "Editar",
          delete: "Excluir",
          cancel: "Cancelar",
          deleteConfirm: "Tem certeza de que deseja excluir {name}?",
          noSequencers: "Nenhum sequenciador encontrado",
          showingSequencers: "{count} sequenciadores",
          activeValues: { yes: "Sim", no: "Não" },
        },
        option: { sequencer: { other: "Outro" } },
      },
    },
  }),
}));

vi.mock("../AdminSequencerModal", () => ({
  default: (props: {
    initial?: { id: string; model: string } | undefined;
  }) => (
    <div data-testid="sequencer-modal">
      {props.initial ? `${props.initial.id}:${props.initial.model}` : "new"}
    </div>
  ),
}));

const mocks = vi.hoisted(() => ({
  sequencers: {
    data: undefined as AdminSequencerTableResponse[] | undefined,
    isLoading: false,
    error: null as unknown,
    refetch: vi.fn(),
  },
  search: {
    data: undefined as AdminSequencerTableResponse[] | undefined,
    error: null as unknown,
    refetch: vi.fn(),
  },
  searchArgs: [] as Array<{ input: string; skip: boolean | undefined }>,
  deleteSequencer: vi.fn(),
}));

vi.mock("@/redux/services/admin/adminSequencersService", () => ({
  useGetSequencersQuery: () => mocks.sequencers,
  useGetSequencersByBrandOrModelQuery: (
    input: string,
    opts?: { skip?: boolean },
  ) => {
    mocks.searchArgs.push({ input, skip: opts?.skip });
    return mocks.search;
  },
  useDeleteSequencerMutation: () => [
    mocks.deleteSequencer,
    { isLoading: false, error: null },
  ],
}));

const makeSequencer = (over: Record<string, unknown> = {}) =>
  ({
    id: "seq-1",
    brand: "Illumina",
    model: "MiSeq",
    is_active: true,
    ...over,
  }) as unknown as AdminSequencerTableResponse;

const loadedState = () => {
  mocks.sequencers.data = [
    makeSequencer(),
    makeSequencer({
      id: "seq-2",
      brand: "option.sequencer.other",
      model: "",
      is_active: false,
    }),
  ];
  mocks.sequencers.isLoading = false;
  mocks.sequencers.error = null;
  mocks.search.data = [];
  mocks.search.error = null;
};

const lastSearchArgs = () => mocks.searchArgs[mocks.searchArgs.length - 1];

// Radix Tooltip (IconButton) requires a provider
const renderPage = () =>
  render(
    <TooltipProvider>
      <AdminSequencers />
    </TooltipProvider>,
  );

describe("AdminSequencers", () => {
  beforeEach(() => {
    mocks.searchArgs.length = 0;
    loadedState();
    mocks.deleteSequencer.mockReset();
    mocks.sequencers.refetch.mockReset();
    mocks.search.refetch.mockReset();
    mocks.deleteSequencer.mockReturnValue({
      unwrap: () => Promise.resolve(),
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders header, table data, other-brand label and active badges", () => {
    renderPage();
    expect(
      screen.getByRole("heading", { name: "Sequenciadores" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Novo Sequenciador" }),
    ).toBeTruthy();
    expect(screen.getByText("Illumina")).toBeTruthy();
    expect(screen.getByText("MiSeq")).toBeTruthy();
    expect(screen.getByText("Outro")).toBeTruthy();
    expect(screen.getByText("-")).toBeTruthy();
    expect(screen.getByText("Sim")).toBeTruthy();
    expect(screen.getByText("Não")).toBeTruthy();
    expect(screen.getByText("2 sequenciadores")).toBeTruthy();
  });

  it("shows empty state when no sequencers", () => {
    mocks.sequencers.data = [];
    renderPage();
    expect(
      screen.getByText("Nenhum sequenciador encontrado"),
    ).toBeTruthy();
  });

  it("shows error state and retries with the full-list refetch", async () => {
    const user = userEvent.setup();
    mocks.sequencers.data = [];
    mocks.sequencers.error = new Error("boom");
    renderPage();
    expect(screen.getByText("Erro ao carregar dados")).toBeTruthy();
    expect(
      screen.getByText("Não foi possível carregar as informações."),
    ).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(mocks.sequencers.refetch).toHaveBeenCalled();
    expect(mocks.search.refetch).not.toHaveBeenCalled();
  });

  it("switches to search results while searching", async () => {
    const user = userEvent.setup();
    mocks.search.data = [
      makeSequencer({ id: "seq-9", brand: "Illumina", model: "NovaSeq" }),
    ];
    renderPage();
    // skip query while search term is empty
    expect(lastSearchArgs()?.skip).toBe(true);

    await user.type(screen.getByPlaceholderText("Buscar..."), "Illumina");
    await waitFor(
      () => expect(lastSearchArgs()?.input).toBe("Illumina"),
      { timeout: 3000 },
    );
    expect(lastSearchArgs()?.skip).toBe(false);
    expect(screen.getByText("NovaSeq")).toBeTruthy();
    expect(screen.getByText("1 sequenciadores")).toBeTruthy();
  });

  it("opens create modal from header action", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(
      screen.getByRole("button", { name: "Novo Sequenciador" }),
    );
    expect(screen.getByTestId("sequencer-modal").textContent).toBe("new");
  });

  it("opens edit modal with the row sequencer", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getAllByRole("button", { name: "Editar" })[0]);
    expect(screen.getByTestId("sequencer-modal").textContent).toBe("seq-1:MiSeq");
  });

  it("deletes a sequencer after confirmation", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getAllByRole("button", { name: "Excluir" })[0]);

    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByText(/Tem certeza de que deseja excluir MiSeq\?/),
    ).toBeTruthy();
    await user.click(
      within(dialog).getByRole("button", { name: "Excluir" }),
    );

    await waitFor(() =>
      expect(mocks.deleteSequencer).toHaveBeenCalledWith("seq-1"),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
