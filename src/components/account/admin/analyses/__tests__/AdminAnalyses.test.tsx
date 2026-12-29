import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TooltipProvider } from "@/components/ui/tooltip";
import AdminAnalyses from "../AdminAnalyses";
import type { AnalysisResponse } from "@/redux/services/analyses/analysesService";

// jsdom polyfills for Radix Select
window.HTMLElement.prototype.hasPointerCapture = vi.fn();
window.HTMLElement.prototype.releasePointerCapture = vi.fn();
window.HTMLElement.prototype.scrollIntoView = vi.fn();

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

const mocks = vi.hoisted(() => ({
  search: "",
  push: vi.fn(),
  replace: vi.fn(),
  analyses: {
    data: undefined as { data: unknown[]; total_pages: number } | undefined,
    isLoading: false,
    error: null as unknown,
    refetch: vi.fn(),
  },
  queryArgs: [] as Array<{
    originCode?: string;
    type?: string;
    status?: string;
    username?: string;
    page?: number;
  }>,
  deleteAnalysis: vi.fn(),
  downloadBatch: vi.fn(),
  downloadDashboard: vi.fn(),
  toast: vi.fn(),
  saveBlob: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/account/admin/analyses",
  useSearchParams: () => new URLSearchParams(mocks.search),
  useRouter: () => ({ push: mocks.push, replace: mocks.replace }),
}));

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      close: "Fechar",
      General: {
        selectAll: "Selecionar tudo",
        selectRow: "Selecionar linha",
        pagination: {
          page: "Página {page} de {total}",
          previous: "Anterior",
          next: "Próxima",
        },
      },
      Errors: {
        downloadError: "Erro ao baixar arquivo. Tente novamente.",
        loadErrorTitle: "Erro ao carregar dados",
        loadErrorDescription: "Não foi possível carregar as informações.",
        retry: "Tentar novamente",
      },
      Account: {
        option: {
          analysis_type: { fastqc: "FastQC", pangolin: "Pangolin" },
        },
        analyses: {
          filterAll: "Todos",
          clearFilters: "Limpar filtros",
          filterBySample: "Buscar por amostra...",
          filterByType: "Filtrar por tipo...",
          filterByStatus: "Filtrar por status...",
          filterByUsername: "Filtrar por usuário...",
          newAnalysis: "Nova análise",
          view: "Ver",
          sample: "Amostra",
          type: "Tipo",
          status: "Status",
          step: "Etapa",
          startedAt: "Início",
          totalTime: "Tempo total",
          identifiedSpecies: "Espécie identificada",
          statusValues: {
            pending: "Pendente",
            running: "Executando",
            done: "Concluída",
            failed: "Falhou",
          },
        },
        admin: {
          allAnalyses: "Todas as análises",
          actions: "Ações",
          user: "Usuário",
          edit: "Editar",
          delete: "Excluir",
          cancel: "Cancelar",
          downloadTsv: "Baixar TSV",
          downloadDashboardTsv: "Baixar dashboard TSV",
          noAnalyses: "Nenhuma análise encontrada",
          showingAnalyses: "{count} análises",
          deleteConfirm:
            "Tem certeza de que deseja excluir {name}? Esta ação não pode ser desfeita.",
        },
      },
    },
  }),
}));

vi.mock("../AdminAnalysisModal", () => ({
  default: (props: { initial?: { id?: string } | null }) => (
    <div data-testid="analysis-modal">{props.initial?.id ?? "new"}</div>
  ),
}));

vi.mock("@/redux/services/admin/adminAnalysesService", () => ({
  useGetAdminAnalysesQuery: (args: {
    originCode?: string;
    type?: string;
    status?: string;
    username?: string;
    page?: number;
  }) => {
    mocks.queryArgs.push(args);
    return mocks.analyses;
  },
  useGetUsernamesQuery: () => ({
    data: [{ label: "ana", value: "ana" }],
    error: null,
  }),
  useDownloadAdminBatchAnalysisTSVsMutation: () => [
    mocks.downloadBatch,
    { isLoading: false },
  ],
  useDownloadAdminDashboardTSVsMutation: () => [
    mocks.downloadDashboard,
    { isLoading: false },
  ],
  useDeleteAdminAnalysisMutation: () => [
    mocks.deleteAnalysis,
    { isLoading: false, error: null },
  ],
}));

vi.mock("@/redux/services/select_options/selectOptionsService", () => ({
  useGetEnumSelectOptionsQuery: () => ({
    data: {
      analysis_types: [
        { value: "fastqc", label: "FastQC" },
        { value: "pangolin", label: "Pangolin" },
      ],
      analysis_statuses: [
        { value: "pending", label: "Pendente" },
        { value: "running", label: "Executando" },
        { value: "done", label: "Concluída" },
        { value: "failed", label: "Falhou" },
      ],
    },
    error: null,
  }),
}));

vi.mock("@/hooks/use-toast", () => ({ toast: mocks.toast }));

vi.mock("@/utils/downloadFile", () => ({ saveBlob: mocks.saveBlob }));

const makeAnalysis = (over: Record<string, unknown> = {}) =>
  ({
    id: "analysis-1",
    type: "pangolin",
    status: "done",
    step: "",
    error_message: "",
    sample: "ORIGIN-42",
    sample_id: "sample-1",
    user: "ana",
    user_id: "user-1",
    metrics: { primary_species: "Klebsiella pneumoniae" },
    results_zip_path: "zips/a.zip",
    fastqc1: "reports/f1.html",
    fastqc2: "reports/f2.html",
    started_at: "2026-01-02T10:00:00.000Z",
    finished_at: "2026-01-02T10:30:00.000Z",
    ...over,
  }) as unknown as AnalysisResponse;

const loadedState = () => {
  mocks.analyses.data = {
    data: [
      makeAnalysis(),
      makeAnalysis({
        id: "analysis-2",
        type: "fastqc",
        status: "running",
        sample: "ORIGIN-43",
        user: "bruno",
      }),
    ],
    total_pages: 1,
  };
  mocks.analyses.isLoading = false;
  mocks.analyses.error = null;
};

const lastQueryArgs = () => mocks.queryArgs[mocks.queryArgs.length - 1];

// Radix Tooltip (IconButton) requires a provider
const renderPage = () =>
  render(
    <TooltipProvider>
      <AdminAnalyses />
    </TooltipProvider>,
  );

describe("AdminAnalyses", () => {
  beforeEach(() => {
    mocks.search = "";
    mocks.queryArgs.length = 0;
    loadedState();
    mocks.push.mockReset();
    mocks.replace.mockReset();
    mocks.deleteAnalysis.mockReset();
    mocks.downloadBatch.mockReset();
    mocks.downloadDashboard.mockReset();
    mocks.toast.mockReset();
    mocks.saveBlob.mockReset();
    mocks.analyses.refetch.mockReset();
    mocks.deleteAnalysis.mockReturnValue({
      unwrap: () => Promise.resolve("deleted"),
    });
    mocks.downloadDashboard.mockReturnValue({
      unwrap: () => Promise.resolve(new Blob(["tsv"])),
    });
    mocks.downloadBatch.mockReturnValue({
      unwrap: () => Promise.resolve(new Blob(["tsv"])),
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders header, rows and row actions", () => {
    renderPage();
    expect(
      screen.getByRole("heading", { name: "Todas as análises" }),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Nova análise" })).toBeTruthy();
    expect(screen.getByText("ORIGIN-42")).toBeTruthy();
    expect(screen.getByText("ORIGIN-43")).toBeTruthy();
    expect(screen.getByText("ana")).toBeTruthy();
    expect(screen.getByText("Pangolin")).toBeTruthy();
    expect(screen.getByText("FastQC")).toBeTruthy();
    expect(screen.getByText("Concluída")).toBeTruthy();
    expect(screen.getByText("Executando")).toBeTruthy();
    expect(screen.getByText("2 análises")).toBeTruthy();
    expect(screen.getAllByRole("link", { name: "Ver" })).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "Editar" })).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "Excluir" })).toHaveLength(2);
    expect(
      screen.getByRole("button", { name: "Baixar dashboard TSV" }),
    ).toBeTruthy();
  });

  it("shows empty state when no analyses", () => {
    mocks.analyses.data = { data: [], total_pages: 1 };
    renderPage();
    expect(screen.getByText("Nenhuma análise encontrada")).toBeTruthy();
  });

  it("shows error state and retries", async () => {
    const user = userEvent.setup();
    mocks.analyses.data = { data: [], total_pages: 1 };
    mocks.analyses.error = new Error("boom");
    renderPage();
    expect(screen.getByText("Erro ao carregar dados")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(mocks.analyses.refetch).toHaveBeenCalled();
  });

  it("opens create modal from header action", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole("button", { name: "Nova análise" }));
    expect(screen.getByTestId("analysis-modal").textContent).toBe("new");
  });

  it("renders view link pointing to admin analysis detail and preserves returnTo", () => {
    mocks.search = "type=pangolin&page=2";
    renderPage();
    expect(screen.getAllByRole("link", { name: "Ver" })[0]).toHaveAttribute(
      "href",
      `/account/analysis/analysis-1?from=admin&returnTo=${encodeURIComponent("/account/admin/analyses?type=pangolin&page=2")}`,
    );
    expect(mocks.queryArgs[0]).toEqual({
      originCode: "",
      type: "pangolin",
      status: "",
      username: "",
      page: 2,
    });
  });

  it("renders view link pointing to analysis detail", () => {
    renderPage();
    expect(screen.getAllByRole("link", { name: "Ver" })[0]).toHaveAttribute(
      "href",
      "/account/analysis/analysis-1?from=admin",
    );
  });

  it("opens edit modal with the row analysis", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getAllByRole("button", { name: "Editar" })[0]);
    expect(screen.getByTestId("analysis-modal").textContent).toBe(
      "analysis-1",
    );
  });

  it("deletes an analysis after confirmation", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getAllByRole("button", { name: "Excluir" })[0]);

    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByText(/Tem certeza de que deseja excluir ORIGIN-42\?/),
    ).toBeTruthy();
    await user.click(
      within(dialog).getByRole("button", { name: "Excluir" }),
    );

    await waitFor(() =>
      expect(mocks.deleteAnalysis).toHaveBeenCalledWith("analysis-1"),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("decrements page when deleting the last row of a page", async () => {
    const user = userEvent.setup();
    mocks.analyses.data = { data: [makeAnalysis()], total_pages: 2 };
    renderPage();

    await user.click(screen.getByRole("button", { name: "Próxima" }));
    expect(lastQueryArgs()?.page).toBe(2);

    await user.click(screen.getAllByRole("button", { name: "Excluir" })[0]);
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: "Excluir",
      }),
    );

    await waitFor(() =>
      expect(mocks.deleteAnalysis).toHaveBeenCalledWith("analysis-1"),
    );
    await waitFor(() => expect(lastQueryArgs()?.page).toBe(1));
  });

  it("filters by origin code after debounce", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.type(screen.getByPlaceholderText("Buscar por amostra..."), "ORI");
    await waitFor(() => expect(lastQueryArgs()?.originCode).toBe("ORI"), {
      timeout: 2000,
    });
    expect(lastQueryArgs()?.page).toBe(1);
  });

  it("filters by type via select", async () => {
    const user = userEvent.setup();
    renderPage();
    const [typeTrigger] = screen.getAllByRole("combobox");
    await user.click(typeTrigger);
    await user.click(await screen.findByRole("option", { name: "Pangolin" }));
    await waitFor(() => expect(lastQueryArgs()?.type).toBe("pangolin"));
    expect(lastQueryArgs()?.page).toBe(1);
  });

  it("filters by status via select", async () => {
    const user = userEvent.setup();
    renderPage();
    const [, statusTrigger] = screen.getAllByRole("combobox");
    await user.click(statusTrigger);
    await user.click(await screen.findByRole("option", { name: "Falhou" }));
    await waitFor(() => expect(lastQueryArgs()?.status).toBe("failed"));
    expect(lastQueryArgs()?.page).toBe(1);
    expect(
      screen.getByRole("button", { name: "Limpar filtros (1)" }),
    ).not.toBeDisabled();
  });

  it("downloads dashboard TSV via saveBlob", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(
      screen.getByRole("button", { name: "Baixar dashboard TSV" }),
    );
    await waitFor(() => expect(mocks.downloadDashboard).toHaveBeenCalled());
    await waitFor(() =>
      expect(mocks.saveBlob).toHaveBeenCalledWith(
        expect.any(Blob),
        expect.stringMatching(/^cabgen_dashboard_\d{4}-\d{2}-\d{2}\.tsv$/),
      ),
    );
    expect(mocks.toast).not.toHaveBeenCalled();
  });

  it("downloads batch TSV for selected rows", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(
      screen.getAllByRole("checkbox", { name: "Selecionar linha" })[0],
    );
    await user.click(screen.getByRole("button", { name: "Baixar TSV (1)" }));
    await waitFor(() =>
      expect(mocks.downloadBatch).toHaveBeenCalledWith({
        ids: ["analysis-1"],
      }),
    );
    await waitFor(() =>
      expect(mocks.saveBlob).toHaveBeenCalledWith(
        expect.any(Blob),
        expect.stringMatching(/^analyses-\d{4}-\d{2}-\d{2}\.tsv$/),
      ),
    );
  });

  it("clears active filters and resets URL on clear filters click", async () => {
    const user = userEvent.setup();
    mocks.search = "q=ORIGIN&type=pangolin&username=ana&page=2";
    renderPage();

    const input = screen.getByPlaceholderText("Buscar por amostra...");
    expect(input).toHaveValue("ORIGIN");

    const sampleLink = screen.getByRole("link", { name: "ORIGIN-42" });
    expect(sampleLink).toHaveAttribute(
      "href",
      `/account/analysis/analysis-1?from=admin&returnTo=${encodeURIComponent("/account/admin/analyses?q=ORIGIN&type=pangolin&username=ana&page=2")}`,
    );

    const clearBtn = screen.getByRole("button", { name: "Limpar filtros (3)" });
    expect(clearBtn).not.toBeDisabled();
    await user.click(clearBtn);

    expect(input).toHaveValue("");
    expect(mocks.replace).toHaveBeenCalledWith("/account/admin/analyses", {
      scroll: false,
    });
    expect(lastQueryArgs()).toEqual({
      originCode: "",
      type: "",
      status: "",
      username: "",
      page: 1,
    });
    expect(screen.getByRole("button", { name: "Limpar filtros" })).toBeDisabled();
  });

  it("clears search text immediately via inline clear button", async () => {
    const user = userEvent.setup();
    mocks.search = "q=ORIGIN";
    renderPage();

    await user.click(
      screen.getByRole("button", { name: "Clear Buscar por amostra..." }),
    );
    expect(screen.getByPlaceholderText("Buscar por amostra...")).toHaveValue("");
    expect(mocks.replace).toHaveBeenCalledWith("/account/admin/analyses", {
      scroll: false,
    });
  });
});
