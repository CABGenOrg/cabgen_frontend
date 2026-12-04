import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminOverview from "../AdminOverview";
import type { AdminMetricsResponse } from "@/redux/services/admin/adminMetricsService";

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  refetchMetrics: vi.fn(),
  metrics: {
    data: undefined as unknown,
    isLoading: false,
    error: null as unknown,
  },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push }),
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
          users: "Usuários",
          origins: "Origens",
          sequencers: "Sequenciadores",
          sampleSources: "Fontes de amostra",
          healthServices: "Serviços de saúde",
          microorganisms: "Microrganismos",
          laboratories: "Laboratórios",
          tickets: "Tickets",
          allSamples: "Todas as amostras",
          allAnalyses: "Todas as análises",
          audit: { title: "Auditoria" },
          activeValues: { yes: "Sim", no: "Não" },
          overview: {
            title: "Visão geral do admin",
            minute: "minuto",
            minutes: "minutos",
            others: "Outros",
            avgWait: "Espera média",
            statistics: "Estatísticas",
            totalSamples: "Amostras totais",
            totalAnalyses: "Análises realizadas",
            totalUsers: "Usuários totais",
            totalCountries: "Países totais",
            totalSpecies: "Espécies totais",
            totalResistanceGenes: "Genes de resistência totais",
            analysesByStatus: "Análises por status",
            count: "Contagem",
            analysesByType: "Análises por tipo",
            duration: "Duração das análises",
            avgDuration: "Média",
            p95Duration: "P95",
            queueWait: "Espera na fila",
            topCountries: "Principais países",
            speciesBreakdown: "Espécies",
            topResistanceGenes: "Genes de resistência",
            samplesByMonth: "Amostras por mês",
            samplesInNetwork: "Amostras na rede",
            usersInNetwork: "Usuários na rede",
          },
        },
      },
    },
  }),
}));

vi.mock("@/redux/services/admin/adminMetricsService", () => ({
  useGetAdminMetricsQuery: () => ({
    ...mocks.metrics,
    refetch: mocks.refetchMetrics,
  }),
}));

vi.mock("../AdminOverviewCharts", () => ({
  default: (props: {
    titles: Record<string, string>;
    statusData: { name: string }[];
    typeData: { name: string }[];
    durationData: { name: string }[];
    queueData: { name: string }[];
    countryData: { name: string }[];
    speciesData: { name: string }[];
    geneData: { name: string }[];
    monthData: { name: string }[];
    samplesNetworkData: { name: string }[];
    usersNetworkData: { name: string }[];
  }) => (
    <div data-testid="admin-overview-charts">
      {Object.values(props.titles).map((t) => (
        <span key={t}>{t}</span>
      ))}
      <div data-testid="status-data">
        {props.statusData.map((d) => (
          <span key={d.name}>{d.name}</span>
        ))}
      </div>
      <div data-testid="type-data">
        {props.typeData.map((d) => (
          <span key={d.name}>{d.name}</span>
        ))}
      </div>
      <div data-testid="duration-data">
        {props.durationData.map((d) => (
          <span key={d.name}>{d.name}</span>
        ))}
      </div>
      <div data-testid="queue-data">
        {props.queueData.map((d) => (
          <span key={d.name}>{d.name}</span>
        ))}
      </div>
      <div data-testid="country-data">
        {props.countryData.map((d) => (
          <span key={d.name}>{d.name}</span>
        ))}
      </div>
      <div data-testid="species-data">
        {props.speciesData.map((d) => (
          <span key={d.name}>{d.name}</span>
        ))}
      </div>
      <div data-testid="gene-data">
        {props.geneData.map((d) => (
          <span key={d.name}>{d.name}</span>
        ))}
      </div>
      <div data-testid="samples-network-data">
        {props.samplesNetworkData.map((d) => (
          <span key={d.name}>{d.name}</span>
        ))}
      </div>
      <div data-testid="users-network-data">
        {props.usersNetworkData.map((d) => (
          <span key={d.name}>{d.name}</span>
        ))}
      </div>
    </div>
  ),
}));

const loadedState = () => {
  mocks.metrics.data = {
    total_samples: 120,
    total_countries: 4,
    total_species: 12,
    total_resistance_genes: 9,
    total_users: 30,
    total_analyses: 45,
    users_by_network: { in_network: 5, out_network: 25 },
    samples_by_network: { in_network: 100, out_network: 20 },
    analyses_by_status: { done: 2, running: 1, pending: 0, failed: 1 },
    analyses_by_type: [
      { type: "ariba", count: 3, avg_duration_seconds: 120, p95_duration_seconds: 240 },
      { type: "mydb", count: 0, avg_duration_seconds: 0, p95_duration_seconds: 0 },
    ],
    top_resistance_genes: [{ gene: "blaNDM-7 variant", count: 4 }],
    samples_by_month: [{ month: "2026-11", count: 9 }],
    queue_wait: { avg_seconds: 90, p95_seconds: 300 },
    top_countries: [{ country: "Brasil", count: 7 }],
    species_breakdown: [{ species: "Escherichia coli", count: 7 }],
  } as AdminMetricsResponse;
  mocks.metrics.isLoading = false;
  mocks.metrics.error = null;
};

describe("AdminOverview", () => {
  beforeEach(() => {
    loadedState();
    mocks.push.mockReset();
    mocks.refetchMetrics.mockReset();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("shows skeleton while the metrics query is loading", () => {
    mocks.metrics.isLoading = true;
    render(<AdminOverview />);
    expect(screen.queryByText("Visão geral do admin")).toBeNull();
    expect(screen.queryByTestId("admin-overview-charts")).toBeNull();
  });

  it("shows error state and retries the query on retry", async () => {
    const user = userEvent.setup();
    mocks.metrics.error = new Error("boom");
    render(<AdminOverview />);
    expect(screen.getByText("Erro ao carregar")).toBeTruthy();
    await user.click(screen.getByText("Tentar novamente"));
    expect(mocks.refetchMetrics).toHaveBeenCalledTimes(1);
  });

  it("renders title, nav cards and stat values", async () => {
    render(<AdminOverview />);
    expect(
      screen.getByRole("heading", { name: "Visão geral do admin" }),
    ).toBeTruthy();
    expect(screen.getByText("Usuários")).toBeTruthy();
    expect(screen.getByText("Auditoria")).toBeTruthy();
    expect(screen.getByText("Estatísticas")).toBeTruthy();
    expect(screen.getByText("Amostras totais")).toBeTruthy();
    expect(screen.getByText("120")).toBeTruthy();
    expect(screen.getByText("Análises realizadas")).toBeTruthy();
    expect(screen.getByText("45")).toBeTruthy();
    expect(screen.getByText("Usuários totais")).toBeTruthy();
    expect(screen.getByText("30")).toBeTruthy();
    expect(screen.getByText("Países totais")).toBeTruthy();
    expect(screen.getByText("4")).toBeTruthy();
    expect(screen.getByText("Espécies totais")).toBeTruthy();
    expect(screen.getByText("12")).toBeTruthy();
    expect(screen.getByText("Genes de resistência totais")).toBeTruthy();
    expect(screen.getByText("9")).toBeTruthy();
  });

  it("navigates when a nav card is clicked", async () => {
    const user = userEvent.setup();
    render(<AdminOverview />);
    await user.click(screen.getByText("Usuários"));
    expect(mocks.push).toHaveBeenCalledWith("/account/admin/users");
    await user.click(screen.getByText("Todas as análises"));
    expect(mocks.push).toHaveBeenCalledWith("/account/admin/analyses");
  });

  it("renders charts with mapped data", async () => {
    render(<AdminOverview />);
    await screen.findByTestId("admin-overview-charts");
    // chart titles
    expect(screen.getByText("Análises por status")).toBeTruthy();
    expect(screen.getByText("Análises por tipo")).toBeTruthy();
    expect(screen.getByText("Duração das análises")).toBeTruthy();
    expect(screen.getByText("Espera na fila")).toBeTruthy();
    expect(screen.getByText("Principais países")).toBeTruthy();
    // statuses: zero count filtered, labels from dict
    const status = within(screen.getByTestId("status-data"));
    expect(status.getByText("Concluídas")).toBeTruthy();
    expect(status.getByText("Em andamento")).toBeTruthy();
    expect(status.getByText("Falhas")).toBeTruthy();
    expect(status.queryByText("Pendentes")).toBeNull();
    // type label from dict, zero-count type filtered
    const type = within(screen.getByTestId("type-data"));
    expect(type.getByText("ARIBA")).toBeTruthy();
    expect(type.queryByText("MyDB")).toBeNull();
    // duration shares the type label
    expect(
      within(screen.getByTestId("duration-data")).getByText("ARIBA"),
    ).toBeTruthy();
    // queue wait names
    const queue = within(screen.getByTestId("queue-data"));
    expect(queue.getByText("Espera média")).toBeTruthy();
    expect(queue.getByText("P95")).toBeTruthy();
    // country, species and gene names mapped
    expect(
      within(screen.getByTestId("country-data")).getByText("Brasil"),
    ).toBeTruthy();
    expect(
      within(screen.getByTestId("species-data")).getByText("Escherichia coli"),
    ).toBeTruthy();
    expect(
      within(screen.getByTestId("gene-data")).getByText("blaNDM-7"),
    ).toBeTruthy();
    // network labels from activeValues
    const samplesNetwork = within(
      screen.getByTestId("samples-network-data"),
    );
    expect(samplesNetwork.getByText("Sim")).toBeTruthy();
    expect(samplesNetwork.getByText("Não")).toBeTruthy();
  });
});
