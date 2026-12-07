import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TooltipProvider } from "@/components/ui/tooltip";
import AccountSamples from "../AccountSamples";
import type { SampleResponse } from "@/redux/services/samples/samplesService";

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
  usePathname: () => "/account/sequences",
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
        sequences: {
          title: "Amostras",
          search: "Buscar...",
          newSample: "Nova Amostra",
          uploadSequences: "Enviar Sequências",
          downloadTemplate: "Baixar template",
          uploadTable: "Enviar tabela",
          uploadTableTitle: "Enviar tabela de metadados",
          uploadTableHint: "Arquivo .xlsx",
          uploadTableFile: "Planilha (.xlsx)",
          deleteConfirm:
            "Tem certeza de que deseja excluir {name}? Esta ação não pode ser desfeita.",
          cancel: "Cancelar",
          save: "Salvar",
          upload: "Enviar",
          delete: "Excluir",
          view: "Ver",
          edit: "Editar",
          originCode: "Código de Origem",
          network: "Rede Genômica",
          microorganism: "Microrganismo",
          origin: "Origem",
          sampleSource: "Fonte da Amostra",
          fastq1: "FastQ1",
          fastq2: "FastQ2",
          fasta: "Fasta",
          actions: "Ações",
          noResults: "Nenhuma amostra encontrada",
          showing: "{count} resultados",
          selectPlaceholder: "Selecionar...",
          validation: { required: "Este campo é obrigatório" },
        },
        admin: { activeValues: { yes: "Sim", no: "Não" } },
      },
    },
  }),
}));

vi.mock("../SampleFormModal", () => ({
  default: (props: {
    scope: string;
    initial?: { origin_code?: string } | undefined;
  }) => (
    <div data-testid="form-modal">
      {props.scope}:{props.initial?.origin_code ?? "new"}
    </div>
  ),
}));

vi.mock("../SampleUploadModal", () => ({
  default: (props: {
    scope: string;
    sample: { origin_code?: string } | null;
  }) => (
    <div data-testid="upload-modal">
      {props.scope}:{props.sample?.origin_code ?? "none"}
    </div>
  ),
}));

vi.mock("../SampleDetailModal", () => ({
  default: (props: { sample: { origin_code?: string } }) => (
    <div data-testid="detail-modal">{props.sample.origin_code}</div>
  ),
}));

vi.mock("@/components/common/UploadTableModal", () => ({
  default: (props: {
    onSubmit: (fd: FormData) => Promise<string>;
    dict: { submit: string };
  }) => (
    <div data-testid="table-modal">
      <button type="button" onClick={() => props.onSubmit(new FormData())}>
        {props.dict.submit}
      </button>
    </div>
  ),
}));

const mocks = vi.hoisted(() => ({
  samples: {
    data: undefined as { data: unknown[]; total_pages: number } | undefined,
    isLoading: false,
    error: null as unknown,
    refetch: vi.fn(),
  },
  queryArgs: [] as Array<{ input?: string; lang: string; page?: number }>,
  downloadTemplate: vi.fn(),
  deleteSample: vi.fn(),
  createFromTable: vi.fn(),
  toast: vi.fn(),
  saveBlob: vi.fn(),
}));

vi.mock("@/redux/services/samples/samplesService", () => ({
  useGetSamplesQuery: (args: {
    input?: string;
    lang: string;
    page?: number;
  }) => {
    mocks.queryArgs.push(args);
    return mocks.samples;
  },
  useDownloadTemplateMutation: () => [mocks.downloadTemplate, {
    isLoading: false,
  }],
  useDeleteSampleMutation: () => [
    mocks.deleteSample,
    { isLoading: false, error: null },
  ],
  useCreateSamplesFromTableMutation: () => [mocks.createFromTable],
}));

vi.mock("@/hooks/use-toast", () => ({ toast: mocks.toast }));

vi.mock("@/utils/downloadFile", () => ({ saveBlob: mocks.saveBlob }));

const makeSample = (over: Record<string, unknown> = {}) =>
  ({
    id: "sample-1",
    origin_code: "ORIGIN-42",
    in_network: true,
    microorganism: "Klebsiella pneumoniae",
    origin: "LACEN",
    sample_source: "Cultura",
    fastq1: "runs/R1.fastq.gz",
    fastq2: "runs/R2.fastq.gz",
    fasta: "runs/sample.fasta",
    user: "ana",
    ...over,
  }) as unknown as SampleResponse;

const loadedState = () => {
  mocks.samples.data = {
    data: [
      makeSample(),
      makeSample({
        id: "sample-2",
        origin_code: "ORIGIN-43",
        in_network: false,
      }),
    ],
    total_pages: 1,
  };
  mocks.samples.isLoading = false;
  mocks.samples.error = null;
};

const lastQueryArgs = () => mocks.queryArgs[mocks.queryArgs.length - 1];

// Radix Tooltip (IconButton) requires a provider
const renderPage = () =>
  render(
    <TooltipProvider>
      <AccountSamples />
    </TooltipProvider>,
  );

describe("AccountSamples", () => {
  beforeEach(() => {
    mocks.queryArgs.length = 0;
    loadedState();
    mocks.downloadTemplate.mockReset();
    mocks.deleteSample.mockReset();
    mocks.createFromTable.mockReset();
    mocks.toast.mockReset();
    mocks.saveBlob.mockReset();
    mocks.samples.refetch.mockReset();
    mocks.deleteSample.mockReturnValue({
      unwrap: () => Promise.resolve("deleted"),
    });
    mocks.createFromTable.mockReturnValue({
      unwrap: () => Promise.resolve("5 amostras criadas"),
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders header, table data and network badges", () => {
    renderPage();
    expect(screen.getByRole("heading", { name: "Amostras" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Nova Amostra" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Baixar template" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Enviar tabela" })).toBeTruthy();
    expect(screen.getByText("ORIGIN-42")).toBeTruthy();
    expect(screen.getByText("ORIGIN-43")).toBeTruthy();
    expect(screen.getByText("Sim")).toBeTruthy();
    expect(screen.getByText("Não")).toBeTruthy();
    expect(screen.getByText("2 resultados")).toBeTruthy();
  });

  it("shows empty state when no samples", () => {
    mocks.samples.data = { data: [], total_pages: 1 };
    renderPage();
    expect(screen.getByText("Nenhuma amostra encontrada")).toBeTruthy();
  });

  it("shows error state and retries", async () => {
    const user = userEvent.setup();
    mocks.samples.data = { data: [], total_pages: 1 };
    mocks.samples.error = new Error("boom");
    renderPage();
    expect(screen.getByText("Erro ao carregar dados")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(mocks.samples.refetch).toHaveBeenCalled();
  });

  it("opens create form modal from header action", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole("button", { name: "Nova Amostra" }));
    expect(screen.getByTestId("form-modal").textContent).toBe("user:new");
  });

  it("opens upload modal for a row", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(
      screen.getAllByRole("button", { name: "Enviar Sequências" })[0],
    );
    expect(screen.getByTestId("upload-modal").textContent).toBe(
      "user:ORIGIN-42",
    );
  });

  it("opens detail modal for a row", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getAllByRole("button", { name: "Ver" })[0]);
    expect(screen.getByTestId("detail-modal").textContent).toBe("ORIGIN-42");
  });

  it("opens edit form modal with the row sample", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getAllByRole("button", { name: "Editar" })[0]);
    expect(screen.getByTestId("form-modal").textContent).toBe("user:ORIGIN-42");
  });

  it("deletes a sample after confirmation", async () => {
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
      expect(mocks.deleteSample).toHaveBeenCalledWith("sample-1"),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("decrements page when deleting the last row of a page", async () => {
    const user = userEvent.setup();
    mocks.samples.data = { data: [makeSample()], total_pages: 2 };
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
      expect(mocks.deleteSample).toHaveBeenCalledWith("sample-1"),
    );
    await waitFor(() => expect(lastQueryArgs()?.page).toBe(1));
  });

  it("downloads template via saveBlob", async () => {
    const user = userEvent.setup();
    const blob = new Blob(["xlsx"]);
    mocks.downloadTemplate.mockReturnValue({
      unwrap: () => Promise.resolve(blob),
    });
    renderPage();

    await user.click(screen.getByRole("button", { name: "Baixar template" }));
    await waitFor(() =>
      expect(mocks.saveBlob).toHaveBeenCalledWith(
        blob,
        "cabgen_samples_template.xlsx",
      ),
    );
    expect(mocks.toast).not.toHaveBeenCalled();
  });

  it("toasts download error when template download fails", async () => {
    const user = userEvent.setup();
    mocks.downloadTemplate.mockReturnValue({
      unwrap: () => Promise.reject(new Error("boom")),
    });
    renderPage();

    await user.click(screen.getByRole("button", { name: "Baixar template" }));
    await waitFor(() =>
      expect(mocks.toast).toHaveBeenCalledWith({
        description: "Erro ao baixar arquivo. Tente novamente.",
        variant: "destructive",
      }),
    );
    expect(mocks.saveBlob).not.toHaveBeenCalled();
  });

  it("creates samples from uploaded table and toasts message", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole("button", { name: "Enviar tabela" }));
    const tableModal = screen.getByTestId("table-modal");
    await user.click(
      within(tableModal).getByRole("button", { name: "Enviar" }),
    );

    await waitFor(() => expect(mocks.createFromTable).toHaveBeenCalled());
    expect(mocks.createFromTable.mock.calls[0][0]).toBeInstanceOf(FormData);
    await waitFor(() =>
      expect(mocks.toast).toHaveBeenCalledWith({
        description: "5 amostras criadas",
      }),
    );
  });
});
