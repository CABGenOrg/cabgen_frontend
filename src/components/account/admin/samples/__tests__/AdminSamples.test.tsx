import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TooltipProvider } from "@/components/ui/tooltip";
import AdminSamples from "../AdminSamples";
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
  usePathname: () => "/account/admin/samples",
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
        downloadError: "Erro ao baixar arquivo. Tente novamente.",
        loadErrorTitle: "Erro ao carregar dados",
        loadErrorDescription: "Não foi possível carregar as informações.",
        retry: "Tentar novamente",
      },
      Account: {
        sequences: {
          originCode: "Código de Origem",
          microorganism: "Microrganismo",
          origin: "Origem",
          sampleSource: "Fonte da Amostra",
          fastq1: "FastQ1",
          fastq2: "FastQ2",
          fasta: "Fasta",
          uploadSequences: "Enviar Sequências",
          view: "Ver",
          downloadTemplate: "Baixar template",
          uploadTable: "Enviar tabela",
          uploadTableTitle: "Enviar tabela de metadados",
          uploadTableHint: "Arquivo .xlsx",
          uploadTableFile: "Planilha (.xlsx)",
          upload: "Enviar",
          cancel: "Cancelar",
          selectPlaceholder: "Selecionar...",
          validation: { required: "Este campo é obrigatório" },
        },
        admin: {
          allSamples: "Amostras",
          newSample: "Nova Amostra",
          search: "Buscar...",
          network: "Rede Genômica",
          actions: "Ações",
          user: "Usuário",
          edit: "Editar",
          delete: "Excluir",
          cancel: "Cancelar",
          deleteConfirm: "Tem certeza de que deseja excluir {name}?",
          noSamples: "Nenhuma amostra encontrada",
          showingSamples: "{count} amostras",
          activeValues: { yes: "Sim", no: "Não" },
        },
      },
    },
  }),
}));

vi.mock("@/components/account/samples/SampleFormModal", () => ({
  default: (props: {
    scope: string;
    initial?: { origin_code?: string } | undefined;
  }) => (
    <div data-testid="form-modal">
      {props.scope}:{props.initial?.origin_code ?? "new"}
    </div>
  ),
}));

vi.mock("@/components/account/samples/SampleUploadModal", () => ({
  default: (props: {
    scope: string;
    sample: { origin_code?: string } | null;
  }) => (
    <div data-testid="upload-modal">
      {props.scope}:{props.sample?.origin_code ?? "none"}
    </div>
  ),
}));

vi.mock("@/components/account/samples/SampleDetailModal", () => ({
  default: (props: { sample: { origin_code?: string } }) => (
    <div data-testid="detail-modal">{props.sample.origin_code}</div>
  ),
}));

vi.mock("@/components/common/UploadTableModal", () => ({
  default: (props: {
    onSubmit: (fd: FormData) => Promise<string>;
    dict: {
      submit: string;
      userLabel: string;
      userOptions: Array<{ label: string }>;
    };
  }) => (
    <div data-testid="table-modal">
      {props.dict.userLabel}:
      {props.dict.userOptions.map((o) => o.label).join("|")}
      <button type="button" onClick={() => props.onSubmit(new FormData())}>
        {props.dict.submit}
      </button>
    </div>
  ),
}));

const mocks = vi.hoisted(() => ({
  adminSamples: {
    data: undefined as { data: unknown[]; total_pages: number } | undefined,
    isLoading: false,
    error: null as unknown,
    refetch: vi.fn(),
  },
  searchSamples: {
    data: undefined as { data: unknown[]; total_pages: number } | undefined,
    isLoading: false,
    error: null as unknown,
    refetch: vi.fn(),
  },
  users: {
    data: undefined as
      | { data: Array<{ id: string; name: string }>; total_pages: number }
      | undefined,
  },
  adminQueryArgs: [] as Array<{ lang: string; page?: number }>,
  searchQueryArgs: [] as Array<{ input?: string; lang: string; page?: number }>,
  downloadTemplate: vi.fn(),
  deleteSample: vi.fn(),
  createFromTable: vi.fn(),
  toast: vi.fn(),
  saveBlob: vi.fn(),
}));

vi.mock("@/redux/services/admin/adminSamplesService", () => ({
  useGetAdminSamplesQuery: (args: { lang: string; page?: number }) => {
    mocks.adminQueryArgs.push(args);
    return mocks.adminSamples;
  },
  useDownloadAdminTemplateMutation: () => [
    mocks.downloadTemplate,
    { isLoading: false },
  ],
  useDeleteAdminSampleMutation: () => [
    mocks.deleteSample,
    { isLoading: false, error: null },
  ],
  useCreateAdminSamplesFromTableMutation: () => [mocks.createFromTable],
}));

vi.mock("@/redux/services/samples/samplesService", () => ({
  useGetSamplesQuery: (args: {
    input?: string;
    lang: string;
    page?: number;
  }) => {
    mocks.searchQueryArgs.push(args);
    return mocks.searchSamples;
  },
}));

vi.mock("@/redux/services/admin/adminUsersService", () => ({
  useGetUsersQuery: () => mocks.users,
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
  mocks.adminSamples.data = {
    data: [
      makeSample(),
      makeSample({
        id: "sample-2",
        origin_code: "ORIGIN-43",
        in_network: false,
        user: "carlos",
      }),
    ],
    total_pages: 1,
  };
  mocks.adminSamples.isLoading = false;
  mocks.adminSamples.error = null;
  mocks.searchSamples.data = undefined;
  mocks.searchSamples.error = null;
  mocks.users.data = {
    data: [
      { id: "u-2", name: "Bruno Costa" },
      { id: "u-1", name: "Ana Paula" },
    ],
    total_pages: 1,
  };
};

const lastAdminQueryArgs = () =>
  mocks.adminQueryArgs[mocks.adminQueryArgs.length - 1];

const lastSearchQueryArgs = () =>
  mocks.searchQueryArgs[mocks.searchQueryArgs.length - 1];

// Radix Tooltip (IconButton) requires a provider
const renderPage = () =>
  render(
    <TooltipProvider>
      <AdminSamples />
    </TooltipProvider>,
  );

describe("AdminSamples", () => {
  beforeEach(() => {
    mocks.adminQueryArgs.length = 0;
    mocks.searchQueryArgs.length = 0;
    loadedState();
    mocks.downloadTemplate.mockReset();
    mocks.deleteSample.mockReset();
    mocks.createFromTable.mockReset();
    mocks.toast.mockReset();
    mocks.saveBlob.mockReset();
    mocks.adminSamples.refetch.mockReset();
    mocks.searchSamples.refetch.mockReset();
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

  it("renders header, table rows, user column and network badges", () => {
    renderPage();
    expect(screen.getByRole("heading", { name: "Amostras" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Nova Amostra" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Baixar template" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Enviar tabela" })).toBeTruthy();
    expect(screen.getByText("ORIGIN-42")).toBeTruthy();
    expect(screen.getByText("ORIGIN-43")).toBeTruthy();
    expect(screen.getByText("ana")).toBeTruthy();
    expect(screen.getByText("carlos")).toBeTruthy();
    expect(screen.getAllByText("Sim").length).toBe(1);
    expect(screen.getAllByText("Não").length).toBe(1);
    expect(screen.getByText("2 amostras")).toBeTruthy();
  });

  it("shows empty state when no samples", () => {
    mocks.adminSamples.data = { data: [], total_pages: 1 };
    renderPage();
    expect(screen.getByText("Nenhuma amostra encontrada")).toBeTruthy();
  });

  it("shows error state and retries with the admin-samples refetch", async () => {
    const user = userEvent.setup();
    mocks.adminSamples.data = { data: [], total_pages: 1 };
    mocks.adminSamples.error = new Error("boom");
    renderPage();
    expect(screen.getByText("Erro ao carregar dados")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(mocks.adminSamples.refetch).toHaveBeenCalled();
    expect(mocks.searchSamples.refetch).not.toHaveBeenCalled();
  });

  it("retries with the search refetch while searching", async () => {
    const user = userEvent.setup();
    mocks.searchSamples.data = { data: [], total_pages: 1 };
    mocks.searchSamples.error = new Error("boom");
    renderPage();

    await user.type(screen.getByPlaceholderText("Buscar..."), "ORIG");
    const retry = await screen.findByRole("button", {
      name: "Tentar novamente",
    });
    await user.click(retry);
    expect(mocks.searchSamples.refetch).toHaveBeenCalled();
    expect(mocks.adminSamples.refetch).not.toHaveBeenCalled();
  });

  it("uses the by-name search query data when searching", async () => {
    const user = userEvent.setup();
    mocks.searchSamples.data = {
      data: [makeSample({ id: "sample-9", origin_code: "ORIGIN-99" })],
      total_pages: 1,
    };
    renderPage();

    await user.type(screen.getByPlaceholderText("Buscar..."), "ORIGIN-99");
    await waitFor(() =>
      expect(lastSearchQueryArgs()?.input).toBe("ORIGIN-99"),
    );
    expect(lastSearchQueryArgs()?.lang).toBe("pt");
    expect(screen.getByText("ORIGIN-99")).toBeTruthy();
    expect(screen.queryByText("ORIGIN-42")).toBeNull();
  });

  it("opens create form modal from header action", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole("button", { name: "Nova Amostra" }));
    expect(screen.getByTestId("form-modal").textContent).toBe("admin:new");
  });

  it("opens upload modal for a row", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(
      screen.getAllByRole("button", { name: "Enviar Sequências" })[0],
    );
    expect(screen.getByTestId("upload-modal").textContent).toBe(
      "admin:ORIGIN-42",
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
    expect(screen.getByTestId("form-modal").textContent).toBe(
      "admin:ORIGIN-42",
    );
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

  it("next page changes the admin samples query args", async () => {
    const user = userEvent.setup();
    mocks.adminSamples.data = {
      data: [
        makeSample(),
        makeSample({
          id: "sample-2",
          origin_code: "ORIGIN-43",
          in_network: false,
        }),
      ],
      total_pages: 2,
    };
    renderPage();
    await user.click(screen.getByRole("button", { name: "Próxima página" }));
    expect(lastAdminQueryArgs()?.page).toBe(2);
  });

  it("decrements page when deleting the last row of a page", async () => {
    const user = userEvent.setup();
    mocks.adminSamples.data = { data: [makeSample()], total_pages: 2 };
    renderPage();

    await user.click(screen.getByRole("button", { name: "Próxima página" }));
    expect(lastAdminQueryArgs()?.page).toBe(2);

    await user.click(screen.getAllByRole("button", { name: "Excluir" })[0]);
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: "Excluir",
      }),
    );

    await waitFor(() =>
      expect(mocks.deleteSample).toHaveBeenCalledWith("sample-1"),
    );
    await waitFor(() => expect(lastAdminQueryArgs()?.page).toBe(1));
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

  it("creates samples from uploaded table with sorted user options", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole("button", { name: "Enviar tabela" }));
    const tableModal = screen.getByTestId("table-modal");
    expect(tableModal.textContent).toContain("Usuário:Ana Paula|Bruno Costa");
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
