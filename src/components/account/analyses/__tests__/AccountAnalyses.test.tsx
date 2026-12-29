import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TooltipProvider } from "@/components/ui/tooltip";
import AccountAnalyses from "../AccountAnalyses";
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

vi.mock("next/navigation", () => ({
  usePathname: () => "/account/analysis",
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
        pagination: {
          page: "Página {page} de {total}",
          previous: "Anterior",
          next: "Próxima",
        },
        selectAll: "Selecionar todas",
        selectRow: "Selecionar linha",
      },
      Errors: {
        downloadError: "Erro ao baixar arquivo. Tente novamente.",
        loadErrorTitle: "Erro ao carregar dados",
        loadErrorDescription: "Não foi possível carregar as informações.",
        retry: "Tentar novamente",
      },
      Account: {
        analyses: {
          title: "Análises",
          newAnalysis: "Nova Análise",
          sample: "Amostra",
          type: "Tipo",
          status: "Estado",
          step: "Etapa",
          startedAt: "Início",
          totalTime: "Tempo Total",
          identifiedSpecies: "Espécie Identificada",
          actions: "Ações",
          view: "Ver",
          delete: "Excluir",
          cancel: "Cancelar",
          noResults: "Nenhuma análise encontrada",
          showing: "{count} análises",
          downloadTsv: "Baixar TSV",
          search: "Buscar...",
          filterByType: "Filtrar por Tipo",
          filterByStatus: "Filtrar por Estado",
          filterAll: "Todos",
          clearFilters: "Limpar filtros",
          deleteConfirm: "Tem certeza de que deseja excluir esta análise?",
          statusValues: {
            pending: "Pendente",
            running: "Em execução",
            done: "Concluída",
            failed: "Falhou",
          },
        },
        option: {
          analysis_type: {
            fastqc: "Qualidade",
            genome: "Genômica",
            complete: "Completa",
          },
        },
      },
    },
  }),
}));

vi.mock("../CreateAnalysisModal", () => ({
  default: (props: { lang: string }) => (
    <div data-testid="create-modal">{props.lang}</div>
  ),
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
    page?: number;
  }>,
  enumOptions: { data: undefined as unknown },
  downloadTsv: vi.fn(),
  deleteAnalysis: vi.fn(),
  toast: vi.fn(),
  saveBlob: vi.fn(),
}));

vi.mock("@/redux/services/analyses/analysesService", () => ({
  useGetAnalysesQuery: (args: {
    originCode?: string;
    type?: string;
    status?: string;
    page?: number;
  }) => {
    mocks.queryArgs.push(args);
    return mocks.analyses;
  },
  useDownloadBatchAnalysisTSVsMutation: () => [
    mocks.downloadTsv,
    { isLoading: false },
  ],
  useDeleteAnalysisMutation: () => [
    mocks.deleteAnalysis,
    { isLoading: false, error: null },
  ],
}));

vi.mock("@/redux/services/select_options/selectOptionsService", () => ({
  useGetEnumSelectOptionsQuery: () => mocks.enumOptions,
}));

vi.mock("@/hooks/use-toast", () => ({ toast: mocks.toast }));

vi.mock("@/utils/downloadFile", () => ({ saveBlob: mocks.saveBlob }));

const makeAnalysis = (over: Record<string, unknown> = {}) =>
  ({
    id: "analysis-1",
    sample: "ORIGIN-42",
    user: "ana",
    type: "complete",
    status: "done",
    step: "upload",
    started_at: "2026-01-15T10:00:00Z",
    finished_at: "2026-01-15T10:30:00Z",
    metrics: { primary_species: "Klebsiella pneumoniae" },
    ...over,
  }) as unknown as AnalysisResponse;

const loadedState = () => {
  mocks.analyses.data = {
    data: [
      makeAnalysis(),
      makeAnalysis({
        id: "analysis-2",
        sample: "ORIGIN-43",
        status: "running",
        finished_at: null,
      }),
    ],
    total_pages: 1,
  };
  mocks.analyses.isLoading = false;
  mocks.analyses.error = null;
  mocks.enumOptions.data = {
    analysis_types: [
      { value: "complete", label: "Completa" },
      { value: "genome", label: "Genômica" },
    ],
    analysis_statuses: [
      { value: "pending", label: "Pendente" },
      { value: "running", label: "Em execução" },
      { value: "done", label: "Concluída" },
      { value: "failed", label: "Falhou" },
    ],
  };
};

const lastQueryArgs = () => mocks.queryArgs[mocks.queryArgs.length - 1];

// Radix Tooltip (IconButton) requires a provider
const renderPage = () =>
  render(
    <TooltipProvider>
      <AccountAnalyses />
    </TooltipProvider>,
  );

describe("AccountAnalyses", () => {
  beforeEach(() => {
    mocks.search = "";
    mocks.queryArgs.length = 0;
    loadedState();
    mocks.push.mockReset();
    mocks.replace.mockReset();
    mocks.downloadTsv.mockReset();
    mocks.deleteAnalysis.mockReset();
    mocks.toast.mockReset();
    mocks.saveBlob.mockReset();
    mocks.analyses.refetch.mockReset();
    mocks.deleteAnalysis.mockReturnValue({
      unwrap: () => Promise.resolve("deleted"),
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders header, table data and status badges", () => {
    renderPage();
    expect(screen.getByRole("heading", { name: "Análises" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Nova Análise" })).toBeTruthy();
    expect(screen.getByText("ORIGIN-42")).toBeTruthy();
    expect(screen.getByText("ORIGIN-43")).toBeTruthy();
    expect(screen.getByText("Concluída")).toBeTruthy();
    expect(screen.getByText("Em execução")).toBeTruthy();
    expect(screen.getByText("2 análises")).toBeTruthy();
  });

  it("shows the step column only when some analysis is running", () => {
    renderPage();
    expect(screen.getByText("Etapa")).toBeTruthy();
    expect(screen.getByText("upload")).toBeTruthy();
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

  it("renders detail links with returnTo when filters are active", () => {
    mocks.search = "q=ORIGIN&page=2";
    renderPage();
    expect(screen.getAllByRole("link", { name: "Ver" })[0]).toHaveAttribute(
      "href",
      `/account/analysis/analysis-1?returnTo=${encodeURIComponent("/account/analysis?q=ORIGIN&page=2")}`,
    );
    expect(mocks.queryArgs[0]).toEqual({
      originCode: "ORIGIN",
      type: "",
      status: "",
      page: 2,
    });
  });

  it("renders view link pointing to detail page", () => {
    renderPage();
    expect(screen.getAllByRole("link", { name: "Ver" })[0]).toHaveAttribute(
      "href",
      "/account/analysis/analysis-1",
    );
  });

  it("opens create modal from header action", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole("button", { name: "Nova Análise" }));
    expect(screen.getByTestId("create-modal").textContent).toBe("pt");
  });

  it("deletes an analysis after confirmation", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getAllByRole("button", { name: "Excluir" })[0]);

    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByText(
        "Tem certeza de que deseja excluir esta análise?",
      ),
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

  it("downloads batch TSV for selected done rows", async () => {
    const user = userEvent.setup();
    const blob = new Blob(["tsv"]);
    mocks.downloadTsv.mockReturnValue({
      unwrap: () => Promise.resolve(blob),
    });
    renderPage();

    // only the done, non-fastqc row is selectable (first checkbox of row 1)
    await user.click(screen.getAllByLabelText("Selecionar linha")[0]);

    const downloadButton = screen.getByRole("button", { name: /Baixar TSV/ });
    expect(downloadButton.textContent).toContain("(1)");
    await user.click(downloadButton);

    await waitFor(() =>
      expect(mocks.downloadTsv).toHaveBeenCalledWith({ ids: ["analysis-1"] }),
    );
    await waitFor(() =>
      expect(mocks.saveBlob).toHaveBeenCalledWith(
        blob,
        expect.stringMatching(/^analyses-\d{4}-\d{2}-\d{2}\.tsv$/),
      ),
    );
    expect(mocks.toast).not.toHaveBeenCalled();
  });

  it("toasts download error when batch TSV download fails", async () => {
    const user = userEvent.setup();
    mocks.downloadTsv.mockReturnValue({
      unwrap: () => Promise.reject(new Error("boom")),
    });
    renderPage();

    await user.click(screen.getAllByLabelText("Selecionar linha")[0]);
    await user.click(screen.getByRole("button", { name: /Baixar TSV/ }));

    await waitFor(() =>
      expect(mocks.toast).toHaveBeenCalledWith({
        description: "Erro ao baixar arquivo. Tente novamente.",
        variant: "destructive",
      }),
    );
    expect(mocks.saveBlob).not.toHaveBeenCalled();
  });

  it("debounces search filter and resets page", async () => {
    const user = userEvent.setup();
    renderPage();

    // renders with empty filter before the debounce elapses
    expect(lastQueryArgs()?.originCode).toBe("");

    await user.type(screen.getByPlaceholderText("Buscar..."), "ORIGIN-42");
    await waitFor(
      () => expect(lastQueryArgs()?.originCode).toBe("ORIGIN-42"),
      { timeout: 2000 },
    );
    expect(lastQueryArgs()?.page).toBe(1);
  });

  it("clears active filters and resets URL on clear filters click", async () => {
    const user = userEvent.setup();
    mocks.search = "q=ORIGIN-42&type=fastqc&page=2";
    renderPage();

    const input = screen.getByPlaceholderText("Buscar...");
    expect(input).toHaveValue("ORIGIN-42");

    const sampleLink = screen.getByRole("link", { name: "ORIGIN-42" });
    expect(sampleLink).toHaveAttribute(
      "href",
      `/account/analysis/analysis-1?returnTo=${encodeURIComponent("/account/analysis?q=ORIGIN-42&type=fastqc&page=2")}`,
    );

    const clearBtn = screen.getByRole("button", { name: "Limpar filtros (2)" });
    expect(clearBtn).not.toBeDisabled();
    await user.click(clearBtn);

    expect(input).toHaveValue("");
    expect(mocks.replace).toHaveBeenCalledWith("/account/analysis", {
      scroll: false,
    });
    expect(lastQueryArgs()).toEqual({
      originCode: "",
      type: "",
      status: "",
      page: 1,
    });
    expect(screen.getByRole("button", { name: "Limpar filtros" })).toBeDisabled();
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

  it("clears search text immediately via inline clear button", async () => {
    const user = userEvent.setup();
    mocks.search = "q=ORIGIN-42";
    renderPage();

    await user.click(screen.getByRole("button", { name: "Clear Buscar..." }));
    expect(screen.getByPlaceholderText("Buscar...")).toHaveValue("");
    expect(mocks.replace).toHaveBeenCalledWith("/account/analysis", {
      scroll: false,
    });
  });
});
