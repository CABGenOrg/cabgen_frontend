import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Overview from "../Overview";

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  refetchAnalyses: vi.fn(),
  refetchSamples: vi.fn(),
  refetchMetrics: vi.fn(),
  auth: {
    user: { username: "ana", user_role: "Admin" },
    isLoading: false,
  },
  analyses: {
    data: undefined as unknown,
    isLoading: false,
    error: null as unknown,
  },
  samples: {
    data: undefined as unknown,
    isLoading: false,
    error: null as unknown,
  },
  metrics: {
    data: undefined as unknown,
    isLoading: false,
    error: null as unknown,
  },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push }),
}));

vi.mock("@/providers/AuthContext", () => ({
  useAuth: () => mocks.auth,
}));

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      Errors: {
        loadErrorTitle: "Erro ao carregar",
        loadErrorDescription: "Tente novamente mais tarde",
        retry: "Tentar novamente",
      },
      Account: {
        overview: {
          title: "Painel",
          welcome: "Bem-vinda",
          totalSamples: "Amostras totais",
          totalAnalyses: "Análises realizadas",
          analysesDone: "Análises concluídas",
          minute: "minuto",
          minutes: "minutos",
          others: "Outros",
          byStatus: "Análises por status",
          byType: "Análises por tipo",
          topSpecies: "Principais espécies",
          count: "Contagem",
          topResistanceGenes: "Genes de resistência",
          duration: "Duração das análises",
          avgDuration: "Média",
          p95Duration: "P95",
          samplesByMonth: "Amostras por mês",
        },
        analyses: {
          statusValues: {
            done: "Concluídas",
            running: "Em andamento",
            pending: "Pendentes",
            failed: "Falhas",
          },
        },
        option: {
          analysis_type: { ariba: "ARIBA", mydb: "MyDB" },
        },
        admin: {
          roleValues: { Admin: "Administrador" },
        },
      },
    },
  }),
}));

vi.mock("@/redux/services/analyses/analysesService", () => ({
  useGetAnalysesQuery: () => ({ ...mocks.analyses, refetch: mocks.refetchAnalyses }),
}));

vi.mock("@/redux/services/samples/samplesService", () => ({
  useGetSamplesQuery: () => ({ ...mocks.samples, refetch: mocks.refetchSamples }),
}));

vi.mock("@/redux/services/metrics/metricsService", () => ({
  useGetUserMetricsQuery: () => ({ ...mocks.metrics, refetch: mocks.refetchMetrics }),
}));

vi.mock("../OverviewCharts", () => ({
  default: ({
    titles,
    statusData,
    typeData,
    speciesData,
    geneData,
    monthData,
  }: {
    titles: Record<string, string>;
    statusData: { name: string }[];
    typeData: { name: string }[];
    speciesData: { name: string }[];
    geneData: { name: string }[];
    monthData: { name: string }[];
  }) => (
    <div data-testid="overview-charts">
      {Object.values(titles).map((t) => (
        <span key={t}>{t}</span>
      ))}
      {[...statusData, ...typeData, ...speciesData, ...geneData, ...monthData].map(
        (d) => (
          <span key={d.name}>{d.name}</span>
        ),
      )}
    </div>
  ),
}));

const loadedState = () => {
  mocks.analyses.data = {
    data: [
      { id: "a1", status: "DONE" },
      { id: "a2", status: "RUNNING" },
      { id: "a3", status: "FAILED" },
    ],
  };
  mocks.analyses.isLoading = false;
  mocks.analyses.error = null;
  mocks.samples.data = { data: [{ id: "s1" }, { id: "s2" }] };
  mocks.samples.isLoading = false;
  mocks.samples.error = null;
  mocks.metrics.data = {
    analyses_by_status: { done: 2, running: 1, pending: 0, failed: 1 },
    analyses_by_type: [
      { type: "ariba", count: 3, avg_duration_seconds: 120, p95_duration_seconds: 240 },
      { type: "mydb", count: 0, avg_duration_seconds: 0, p95_duration_seconds: 0 },
    ],
    top_species: [{ species: "Escherichia coli", count: 7 }],
    top_resistance_genes: [{ gene: "blaNDM-7 variant", count: 4 }],
    samples_by_month: [{ month: "2026-11", count: 9 }],
  };
  mocks.metrics.isLoading = false;
  mocks.metrics.error = null;
};

describe("Overview", () => {
  beforeEach(() => {
    loadedState();
    mocks.push.mockReset();
    mocks.refetchAnalyses.mockReset();
    mocks.refetchSamples.mockReset();
    mocks.refetchMetrics.mockReset();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("shows skeleton while queries are loading", () => {
    mocks.metrics.isLoading = true;
    render(<Overview />);
    expect(screen.queryByText("Painel")).toBeNull();
  });

  it("shows error state and retries all queries on retry", async () => {
    const user = userEvent.setup();
    mocks.analyses.error = new Error("fail");
    render(<Overview />);
    expect(screen.getByText("Erro ao carregar")).toBeTruthy();
    await user.click(screen.getByText("Tentar novamente"));
    expect(mocks.refetchAnalyses).toHaveBeenCalledTimes(1);
    expect(mocks.refetchSamples).toHaveBeenCalledTimes(1);
    expect(mocks.refetchMetrics).toHaveBeenCalledTimes(1);
  });

  it("renders title, welcome card and stat counts", async () => {
    render(<Overview />);
    await screen.findByTestId("overview-charts");
    expect(screen.getByText("Painel")).toBeTruthy();
    expect(screen.getByText("Bem-vinda, ana")).toBeTruthy();
    expect(screen.getByText("Administrador")).toBeTruthy();
    expect(screen.getByText("Amostras totais")).toBeTruthy();
    expect(screen.getByText("Análises realizadas")).toBeTruthy();
    expect(screen.getByText("Análises concluídas")).toBeTruthy();
    expect(screen.getByText("2")).toBeTruthy(); // samples
    expect(screen.getByText("3")).toBeTruthy(); // analyses
    expect(screen.getByText("1")).toBeTruthy(); // done analyses
  });

  it("renders stat cards as links with expected hrefs", async () => {
    render(<Overview />);
    await screen.findByTestId("overview-charts");
    expect(
      screen.getByRole("link", { name: /Amostras totais/ }),
    ).toHaveAttribute("href", "/account/sequences");
    expect(
      screen.getByRole("link", { name: /Análises realizadas/ }),
    ).toHaveAttribute("href", "/account/analysis");
    expect(
      screen.getByRole("link", { name: /Análises concluídas/ }),
    ).toHaveAttribute("href", "/account/analysis");
  });

  it("renders charts with mapped data", async () => {
    render(<Overview />);
    await screen.findByTestId("overview-charts");
    expect(screen.getByText("Análises por status")).toBeTruthy();
    expect(screen.getByText("Análises por tipo")).toBeTruthy();
    expect(screen.getByText("Amostras por mês")).toBeTruthy();
    // zero-count status filtered out
    expect(screen.getByText("Concluídas")).toBeTruthy();
    expect(screen.getByText("Em andamento")).toBeTruthy();
    expect(screen.getByText("Falhas")).toBeTruthy();
    expect(screen.queryByText("Pendentes")).toBeNull();
    // zero-count type filtered out
    expect(screen.getByText("ARIBA")).toBeTruthy();
    expect(screen.queryByText("MyDB")).toBeNull();
    expect(screen.getByText("Escherichia coli")).toBeTruthy();
    expect(screen.getByText("blaNDM-7")).toBeTruthy();
  });
});
