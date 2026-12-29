import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AccountAnalysisDetail from "../AccountAnalysisDetail";
import type { AnalysisResponse } from "@/redux/services/analyses/analysesService";

const mocks = vi.hoisted(() => ({
  user: null as { user_role?: string } | null,
  authLoading: false,
  adminQuery: {
    data: undefined as unknown,
    isLoading: false,
    error: null as unknown,
  },
  userQuery: {
    data: undefined as unknown,
    isLoading: false,
    error: null as unknown,
  },
  adminSampleQuery: {
    data: undefined as unknown,
    isLoading: false,
    isFetching: false,
    error: null as unknown,
  },
  userSampleQuery: {
    data: undefined as unknown,
    isLoading: false,
    isFetching: false,
    error: null as unknown,
  },
  useGetAdminSampleByIDQuery: vi.fn(),
  useGetSampleByIDQuery: vi.fn(),
  getAdminZip: vi.fn(),
  getUserZip: vi.fn(),
  getAdminFastQC: vi.fn(),
  getUserFastQC: vi.fn(),
  toast: vi.fn(),
  saveBlob: vi.fn(),
  openBlob: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useParams: () => ({ id: "analysis-1" }),
}));

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/providers/AuthContext", () => ({
  useAuth: () => ({
    user: mocks.user,
    isLoading: mocks.authLoading,
  }),
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      close: "Fechar",
      Errors: {
        downloadError: "Erro ao baixar arquivo. Tente novamente.",
        viewError: "Erro ao acessar o arquivo. Tente novamente.",
        loadErrorDescription: "Não foi possível carregar as informações.",
      },
      Account: {
        sequences: {
          viewSample: "Ver Amostra",
          detail: {
            title: "Detalhes da Amostra",
          },
        },
        analyses: {
          statusValues: {
            pending: "Pendente",
            running: "Em execução",
            done: "Concluída",
            failed: "Falhou",
          },
          detail: {
            title: "Resultados da Análise",
            fastqc: "FastQC",
            genomic: "Genômica",
            species: "Espécies",
            virulence: "Patogenicidade, Resistência e Mobilidade",
            fastqc1: "FastQC 1",
            fastqc2: "FastQC 2",
            downloadResults: "Descarregar Resultados",
            downloading: "Baixando…",
            versions: "Versões das Ferramentas",
            databaseVersions: "Versões dos Bancos de Dados",
            metrics: {
            coverage: "Cobertura",
            completeness: "Completude",
            contamination: "Contaminação",
            genomeSize: "Tamanho do Genoma",
            contigs: "Contigs",
            n50: "N50",
            identifiedSpecies: "Espécie Identificada",
            secondarySpecies: "Espécie Secundária",
            mlst: "MLST",
            mlstNewST: "(Novo ST)",
            mlstNotAvailable: "Não disponível para esta espécie",
            poliMutations: "Mutações Polimixina",
            otherMutations: "Outras Mutações",
            acquiredResistance: "Resistência Adquirida",
            vfdb: "VFDB",
            plasmid: "Plasmídeo",
            desc: {
              completeness: "Porcentagem de completude do genoma montado",
              n50: "Maior contig da montagem",
              genomeSize: "Tamanho total do genoma",
              contigs: "Número de contigs",
              coverage: "Profundidade média de cobertura",
              contamination: "Nível de contaminação estimado",
              identifiedSpecies: "Espécie identificada pelo pipeline",
              secondarySpecies: "Espécie secundária",
              mlst: "Perfil MLST",
              acquiredResistance: "Genes de resistência adquirida",
              poliMutations: "Mutações associadas a polimixinas",
              otherMutations: "Outras mutações de interesse clínico",
              plasmid: "Plasmídeos identificados",
              vfdb: "Fatores de virulência",
            },
            virulenceUi: {
              expandAll: "Expandir tudo",
              collapseAll: "Recolher tudo",
              totalGenes: "Total de genes",
              affectedClasses: "Classes afetadas",
              avgConfidence: "Confiança média",
              exactAlleles: "Alelos 100%",
              viewByClass: "Por Classe",
              viewTable: "Tabela",
              searchPlaceholder: "Buscar gene ou antimicrobiano...",
              confidenceAll: "Todas",
              confidence100: "100%",
              confidenceBelow100: "< 100%",
              allClasses: "Todas as classes",
              gene: "Gene",
              class: "Classe",
              allele: "Alelo",
              change: "Alteração",
              drugs: "Substâncias",
              alerts: "Alertas",
              noResults: "Nenhum resultado",
              carbapenemaseAlert: "Carbapenemase detectada",
              esblAlert: "ESBL detectado",
              identity: "Identidade",
              coverage: "Cobertura",
              database: "Base de dados",
              locus: "Locus",
              organism: "Organismo",
              description: "Descrição",
              uncategorized: "Sem classificação",
              vfdbSearchPlaceholder: "Buscar gene...",
            },
            amrAlerts: {
              carbapenemase: "Carbapenemase",
              esbl: "ESBL",
            },
            amrClasses: {
              beta_lactam: "Beta-lactâmicos",
              aminoglycoside: "Aminoglicosídeos",
              quinolone_phenicol: "Quinolonas e Fenicóis",
              mls: "MLS",
              folate_pathway: "Via do Folato",
              fosfomycin: "Fosfomicina",
              tetracycline: "Tetraciclinas",
              polymyxin: "Polimixinas",
              glycopeptide: "Glicopeptídeos",
              oxazolidinone: "Oxazolidinonas",
              other: "Outros",
            },
            noneDetected: "Nenhum detectado",
            alleleConfidence: "Confiança do alelo",
            },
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

vi.mock("@/redux/services/admin/adminAnalysesService", () => ({
  useGetAdminAnalysisByIDQuery: () => mocks.adminQuery,
  useLazyGetAdminAnalysisZipQuery: () => [mocks.getAdminZip, { isLoading: false }],
  useLazyGetAdminAnalysisFastQCQuery: () => [mocks.getAdminFastQC],
}));

vi.mock("@/redux/services/analyses/analysesService", () => ({
  useGetAnalysisByIDQuery: () => mocks.userQuery,
  useLazyGetAnalysisZipQuery: () => [mocks.getUserZip, { isLoading: false }],
  useLazyGetAnalysisFastQCQuery: () => [mocks.getUserFastQC],
}));

vi.mock("@/redux/services/admin/adminSamplesService", () => ({
  useGetAdminSampleByIDQuery: (id: string, opts: { skip?: boolean }) => {
    mocks.useGetAdminSampleByIDQuery(id, opts);
    return mocks.adminSampleQuery;
  },
}));

vi.mock("@/redux/services/samples/samplesService", () => ({
  useGetSampleByIDQuery: (id: string, opts: { skip?: boolean }) => {
    mocks.useGetSampleByIDQuery(id, opts);
    return mocks.userSampleQuery;
  },
}));

vi.mock("@/components/account/samples/SampleDetailModal", () => ({
  default: ({
    open,
    onClose,
    sample,
  }: {
    open: boolean;
    onClose: () => void;
    sample: { origin_code: string };
  }) =>
    open ? (
      <div data-testid="sample-detail-modal">
        <span>{sample.origin_code}</span>
        <button type="button" onClick={onClose}>
          Fechar modal
        </button>
      </div>
    ) : null,
}));

vi.mock("@/hooks/use-toast", () => ({ toast: mocks.toast }));

vi.mock("@/utils/downloadFile", () => ({
  saveBlob: mocks.saveBlob,
  openBlob: mocks.openBlob,
}));

const makeAnalysis = (over: Record<string, unknown> = {}) =>
  ({
    id: "analysis-1",
    sample: "ORIGIN-42",
    sample_id: "sample-42",
    type: "complete",
    status: "done",
    results_zip_path: "results/ORIGIN-42.zip",
    fastqc1: "results/fastqc1.html",
    fastqc2: null,
    error_message: "",
    metrics: {
      completeness: "98.5",
      n50: 1234567,
      genome_size: "5400000",
      contigs: 87,
      coverage: 30.5,
      contamination: "1.2",
      primary_species: "Klebsiella pneumoniae",
      secondary_species: "",
      mlst: "ST11 (New ST)",
      poli_mutations: ["pmrB: L14Q"],
      other_mutations: [],
      acquired_resistance: [
        "blaNDM-7_1 (resistance to carbapenem) (allele confidence 100.00)",
      ],
      vfdb: [
        "fimA Locus: contig_83 type 1 major fimbrial subunit precursor [fimA (VF0566) - Adherence (VFC0001)] [Klebsiella pneumoniae]",
      ],
      plasmid: [
        "rep11a_1_repA(pB82) (IDENTITY: 100.00 COVERAGE: 100.00 DATABASE: plasmidfinder)",
      ],
      versions: [{ name: "Abricate", version: "1.0.1" }],
      database_versions: [
        { name: "Bakta DB", version: "6.0-full (2025-02-24)" },
      ],
    },
    ...over,
  }) as unknown as AnalysisResponse;

const loadedUserState = (over: Record<string, unknown> = {}) => {
  mocks.user = { user_role: "Collaborator" };
  mocks.authLoading = false;
  mocks.userQuery.data = makeAnalysis(over);
  mocks.userQuery.isLoading = false;
  mocks.userQuery.error = null;
};

const renderPage = () => render(<AccountAnalysisDetail />);

describe("AccountAnalysisDetail", () => {
  beforeEach(() => {
    loadedUserState();
    mocks.adminQuery.data = undefined;
    mocks.adminQuery.error = null;
    mocks.adminSampleQuery.data = undefined;
    mocks.adminSampleQuery.isLoading = false;
    mocks.adminSampleQuery.isFetching = false;
    mocks.adminSampleQuery.error = null;
    mocks.userSampleQuery.data = undefined;
    mocks.userSampleQuery.isLoading = false;
    mocks.userSampleQuery.isFetching = false;
    mocks.userSampleQuery.error = null;
    mocks.useGetAdminSampleByIDQuery.mockReset();
    mocks.useGetSampleByIDQuery.mockReset();
    mocks.getAdminZip.mockReset();
    mocks.getUserZip.mockReset();
    mocks.getAdminFastQC.mockReset();
    mocks.getUserFastQC.mockReset();
    mocks.toast.mockReset();
    mocks.saveBlob.mockReset();
    mocks.openBlob.mockReset();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders header, status badge and type label", () => {
    renderPage();
    expect(
      screen.getByRole("heading", { name: "ORIGIN-42" }),
    ).toBeTruthy();
    expect(screen.getByText("Completa")).toBeTruthy();
    expect(screen.getByText("Concluída")).toBeTruthy();
  });

  it("shows error message when analysis fails to load", () => {
    mocks.userQuery.data = undefined;
    mocks.userQuery.error = new Error("boom");
    renderPage();
    expect(screen.getByRole("alert").textContent).toContain("boom");
  });

  it("shows analysis error message from the pipeline", () => {
    loadedUserState({ error_message: "Pipeline falhou na etapa de montagem" });
    renderPage();
    expect(screen.getByText("Pipeline falhou na etapa de montagem")).toBeTruthy();
  });

  it("renders genomic and species metric rows with formatting", () => {
    renderPage();

    // section title lives in the card header; the table is its sibling
    const getSection = (title: string) => {
      const heading = screen.getByText(title);
      return within(heading.parentElement!.parentElement! as HTMLElement);
    };

    const genomic = getSection("Genômica");
    expect(genomic.getByText("98.50%")).toBeTruthy();
    expect(genomic.getByText("1.234.567 bp")).toBeTruthy();
    expect(genomic.getByText("5.400.000 bp")).toBeTruthy();
    expect(genomic.getByText("87")).toBeTruthy();
    expect(genomic.getByText("30.50x")).toBeTruthy();
    expect(genomic.getByText("1.20%")).toBeTruthy();

    const species = getSection("Espécies");
    expect(species.getByText("Klebsiella pneumoniae")).toBeTruthy();
    expect(species.getByText("ST11 (Novo ST)")).toBeTruthy();
    expect(species.getAllByText("—").length).toBeGreaterThan(0);
  });

  it("translates mlst not available message", () => {
    loadedUserState({
      metrics: {
        ...makeAnalysis().metrics,
        mlst: "Not available for this species",
      },
    });
    renderPage();
    expect(
      screen.getByText("Não disponível para esta espécie"),
    ).toBeTruthy();
  });

  it("hides virulence and versions sections when metrics missing", () => {
    loadedUserState({ metrics: undefined });
    renderPage();
    expect(
      screen.queryByText("Patogenicidade, Resistência e Mobilidade"),
    ).toBeNull();
    expect(screen.queryByText("Versões das Ferramentas")).toBeNull();
    expect(screen.queryByText("Versões dos Bancos de Dados")).toBeNull();
  });

  it("renders virulence cards, counts and tool versions", () => {
    renderPage();
    expect(
      screen.getByText("Patogenicidade, Resistência e Mobilidade"),
    ).toBeTruthy();
    expect(screen.getByText("blaNDM-7")).toBeTruthy();
    expect(screen.getByText("pmrB")).toBeTruthy();
    expect(screen.getByText("rep11a_1_repA(pB82)")).toBeTruthy();
    expect(screen.getByText("fimA")).toBeTruthy();
    expect(screen.getByText("Versões das Ferramentas")).toBeTruthy();
    expect(screen.getByText("1.0.1")).toBeTruthy();
    expect(screen.getByText("Versões dos Bancos de Dados")).toBeTruthy();
    expect(screen.getByText("Bakta DB")).toBeTruthy();
    expect(screen.getByText("6.0-full (2025-02-24)")).toBeTruthy();
  });

  it("hides database versions section when missing or empty", () => {
    loadedUserState({
      metrics: {
        ...makeAnalysis().metrics,
        database_versions: [],
      },
    });
    renderPage();
    expect(screen.getByText("Versões das Ferramentas")).toBeTruthy();
    expect(screen.queryByText("Versões dos Bancos de Dados")).toBeNull();
  });

  it("collapses and expands all virulence cards", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole("button", { name: "Recolher tudo" }));
    expect(screen.queryByText("blaNDM-7")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Expandir tudo" }));
    expect(screen.getByText("blaNDM-7")).toBeTruthy();
  });

  it("shows download button only when results zip is ready", () => {
    loadedUserState({ results_zip_path: "" });
    renderPage();
    expect(
      screen.queryByRole("button", { name: "Descarregar Resultados" }),
    ).toBeNull();
  });

  it("downloads results zip via saveBlob", async () => {
    const user = userEvent.setup();
    const blob = new Blob(["zip"]);
    mocks.getUserZip.mockReturnValue({
      unwrap: () => Promise.resolve(blob),
    });
    renderPage();

    await user.click(
      screen.getByRole("button", { name: "Descarregar Resultados" }),
    );
    expect(mocks.getUserZip).toHaveBeenCalledWith("analysis-1");
    await waitFor(() =>
      expect(mocks.saveBlob).toHaveBeenCalledWith(blob, "ORIGIN-42.zip"),
    );
    expect(mocks.toast).not.toHaveBeenCalled();
  });

  it("toasts when zip download fails", async () => {
    const user = userEvent.setup();
    mocks.getUserZip.mockReturnValue({
      unwrap: () => Promise.reject(new Error("boom")),
    });
    renderPage();

    await user.click(
      screen.getByRole("button", { name: "Descarregar Resultados" }),
    );
    await waitFor(() =>
      expect(mocks.toast).toHaveBeenCalledWith({
        description: "Erro ao baixar arquivo. Tente novamente.",
        variant: "destructive",
      }),
    );
    expect(mocks.saveBlob).not.toHaveBeenCalled();
  });

  it("renders fastqc links only when ready and file present", () => {
    renderPage();
    expect(
      screen.getByRole("button", { name: "FastQC 1" }),
    ).toBeTruthy();
    expect(screen.getByText("FastQC 2 —")).toBeTruthy();
  });

  it("opens fastqc report via openBlob", async () => {
    const user = userEvent.setup();
    const blob = new Blob(["report"]);
    mocks.getUserFastQC.mockReturnValue({
      unwrap: () => Promise.resolve(blob),
    });
    renderPage();

    await user.click(screen.getByRole("button", { name: "FastQC 1" }));
    expect(mocks.getUserFastQC).toHaveBeenCalledWith([
      "analysis-1",
      "fastqc1",
    ]);
    await waitFor(() => expect(mocks.openBlob).toHaveBeenCalled());
  });

  it("uses admin endpoints for admin users", async () => {
    const user = userEvent.setup();
    mocks.user = { user_role: "Admin" };
    mocks.adminQuery.data = makeAnalysis();
    const blob = new Blob(["zip"]);
    mocks.getAdminZip.mockReturnValue({
      unwrap: () => Promise.resolve(blob),
    });
    renderPage();

    await user.click(
      screen.getByRole("button", { name: "Descarregar Resultados" }),
    );
    expect(mocks.getAdminZip).toHaveBeenCalledWith("analysis-1");
    expect(mocks.getUserZip).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(mocks.saveBlob).toHaveBeenCalledWith(blob, "ORIGIN-42.zip"),
    );
  });

  it("opens SampleDetailModal using user sample query when collaborator clicks sample title", async () => {
    const user = userEvent.setup();
    mocks.userSampleQuery.data = {
      id: "sample-42",
      origin_code: "ORIGIN-42",
    };
    renderPage();

    expect(mocks.useGetSampleByIDQuery).toHaveBeenLastCalledWith("sample-42", {
      skip: true,
    });
    expect(screen.queryByTestId("sample-detail-modal")).toBeNull();

    await user.click(screen.getByRole("button", { name: "ORIGIN-42" }));

    expect(mocks.useGetSampleByIDQuery).toHaveBeenLastCalledWith("sample-42", {
      skip: false,
    });
    expect(mocks.useGetAdminSampleByIDQuery).toHaveBeenLastCalledWith(
      "sample-42",
      { skip: true },
    );
    expect(screen.getByTestId("sample-detail-modal")).toBeTruthy();
    expect(
      within(screen.getByTestId("sample-detail-modal")).getByText("ORIGIN-42"),
    ).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Fechar modal" }));
    expect(screen.queryByTestId("sample-detail-modal")).toBeNull();
  });

  it("opens SampleDetailModal using admin sample query when admin clicks sample title", async () => {
    const user = userEvent.setup();
    mocks.user = { user_role: "Admin" };
    mocks.adminQuery.data = makeAnalysis();
    mocks.adminSampleQuery.data = {
      id: "sample-42",
      origin_code: "ORIGIN-42",
    };
    renderPage();

    await user.click(screen.getByRole("button", { name: "ORIGIN-42" }));

    expect(mocks.useGetAdminSampleByIDQuery).toHaveBeenLastCalledWith(
      "sample-42",
      { skip: false },
    );
    expect(mocks.useGetSampleByIDQuery).toHaveBeenLastCalledWith("sample-42", {
      skip: true,
    });
    expect(screen.getByTestId("sample-detail-modal")).toBeTruthy();
  });

  it("shows loading and error states inside modal when sample query has not resolved", async () => {
    const user = userEvent.setup();
    mocks.userSampleQuery.isLoading = true;
    const { rerender } = renderPage();

    await user.click(screen.getByRole("button", { name: "ORIGIN-42" }));
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.queryByTestId("sample-detail-modal")).toBeNull();

    mocks.userSampleQuery.isLoading = false;
    mocks.userSampleQuery.error = "Falha ao buscar amostra";
    rerender(<AccountAnalysisDetail />);

    expect(
      within(screen.getByRole("dialog")).getByText("Falha ao buscar amostra"),
    ).toBeTruthy();
  });

  it("renders title as plain text when sample_id is missing", () => {
    loadedUserState({ sample_id: "" });
    renderPage();

    expect(
      screen.getByRole("heading", { name: "ORIGIN-42" }),
    ).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "ORIGIN-42" }),
    ).toBeNull();
  });
});
