import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import AdminOverviewCharts from "../AdminOverviewCharts";

vi.mock("@/components/account/overview/ChartPrimitives", () => ({
  DonutChartCard: ({
    title,
    data,
  }: {
    title: string;
    data: { name: string; value: number }[];
  }) => (
    <div data-testid="donut-card">
      <h2>{title}</h2>
      <ul>
        {data.map((d) => (
          <li key={d.name}>{`${d.name}=${d.value}`}</li>
        ))}
      </ul>
    </div>
  ),
  HorizontalBarChartCard: ({
    title,
    data,
    countLabel,
    tickFormatter,
    tooltipFormatter,
  }: {
    title: string;
    data: { name: string; value: number }[];
    yAxisWidth?: number;
    countLabel?: string;
    tickFormatter?: (v: number) => string;
    tooltipFormatter?: (
      val: number,
    ) => [string | number] | [string | number, string];
    allowDecimals?: boolean;
  }) => (
    <div data-testid="bar-card">
      <h2>{title}</h2>
      <ul>
        {data.map((d) => (
          <li key={d.name}>{`${d.name}=${d.value}`}</li>
        ))}
      </ul>
      {countLabel ? <span>{countLabel}</span> : null}
      {tickFormatter ? (
        <span data-testid="tick-formatter">{tickFormatter(3)}</span>
      ) : null}
      {tooltipFormatter ? (
        <span data-testid="tooltip-formatter">
          {tooltipFormatter(90)[0]}
        </span>
      ) : null}
    </div>
  ),
  DurationBarChartCard: ({
    title,
    data,
    avgLabel,
    p95Label,
    fmtMin,
    fmtDur,
  }: {
    title: string;
    data: { name: string; avg: number; p95: number }[];
    avgLabel: string;
    p95Label: string;
    fmtMin: (v: number) => string;
    fmtDur: (v: number) => string;
  }) => (
    <div data-testid="duration-card">
      <h2>{title}</h2>
      <span>{avgLabel}</span>
      <span>{p95Label}</span>
      <ul>
        {data.map((d) => (
          <li key={d.name}>{`${d.name}:avg=${fmtMin(d.avg)}:p95=${fmtDur(d.p95)}`}</li>
        ))}
      </ul>
    </div>
  ),
  MonthlyLineChartCard: ({
    title,
    data,
    countLabel,
  }: {
    title: string;
    data: { name: string; value: number }[];
    countLabel: string;
  }) => (
    <div data-testid="monthly-card">
      <h2>{title}</h2>
      <span>{countLabel}</span>
      <ul>
        {data.map((d) => (
          <li key={d.name}>{`${d.name}=${d.value}`}</li>
        ))}
      </ul>
    </div>
  ),
  GroupedBarChartCard: ({
    title,
    data,
    series,
    valueFormatter,
  }: {
    title: string;
    data: Record<string, string | number>[];
    series: { key: string; label: string; color: string }[];
    valueFormatter: (v: number) => string;
  }) => (
    <div data-testid="grouped-bar-card">
      <h2>{title}</h2>
      <div>
        {series.map((s) => (
          <span key={s.key}>{s.label}</span>
        ))}
      </div>
      <ul>
        {data.map((d) => (
          <li key={String(d.name)}>
            {`${d.name}:${series
              .map((s) => `${s.key}=${valueFormatter(Number(d[s.key]))}`)
              .join(":")}`}
          </li>
        ))}
      </ul>
    </div>
  ),
}));

const titles = {
  analysesByStatus: "Análises por status",
  count: "Contagem",
  analysesByType: "Análises por tipo",
  duration: "Duração das análises",
  avgDuration: "Média",
  p95Duration: "P95",
  queueWait: "Espera na fila",
  avgWait: "Espera média",
  stepDurationSummary: "Duração por Etapa — Média, Mín e Máx (min)",
  stepDurationPercentiles: "Duração por Etapa — Percentis (min)",
  minDuration: "Mínimo",
  maxDuration: "Máximo",
  topCountries: "Principais países",
  speciesBreakdown: "Espécies",
  topResistanceGenes: "Genes de resistência",
  samplesByMonth: "Amostras por mês",
  samplesInNetwork: "Amostras na rede",
  usersInNetwork: "Usuários na rede",
};

const props = {
  statusData: [
    { name: "Concluídas", value: 2, fill: "#34D399" },
    { name: "Falhas", value: 1, fill: "#F87171" },
  ],
  typeData: [{ name: "ARIBA", value: 3, fill: "#0A6354" }],
  durationData: [{ name: "ARIBA", avg: 2, p95: 4 }],
  queueData: [
    { name: "Espera média", value: 1.5, fill: "#0A6354" },
    { name: "P95", value: 5, fill: "#F59E0B" },
  ],
  stepSummaryData: [{ name: "fastqc", min: 0.5, avg: 2, max: 5 }],
  stepPercentileData: [{ name: "fastqc", p50: 1.5, p95: 4, p99: 4.5 }],
  countryData: [{ name: "Brasil", value: 7, fill: "#0A6354" }],
  speciesData: [{ name: "Escherichia coli", value: 7, fill: "#0A6354" }],
  geneData: [{ name: "blaNDM-7", value: 4, fill: "#0A6354" }],
  monthData: [{ name: "nov 2026", value: 9 }],
  samplesNetworkData: [
    { name: "Sim", value: 100, fill: "#16a34a" },
    { name: "Não", value: 20, fill: "#dc2626" },
  ],
  usersNetworkData: [
    { name: "Sim", value: 5, fill: "#16a34a" },
    { name: "Não", value: 2, fill: "#dc2626" },
  ],
  fmtMin: (v: number) => `~${v}`,
  fmtDur: (v: number) => `${v} min`,
  fmtStepMin: (v: number) => `${v} min`,
  titles,
};

describe("AdminOverviewCharts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders one card per chart with its title", () => {
    render(<AdminOverviewCharts {...props} />);
    expect(screen.getAllByTestId("donut-card")).toHaveLength(3);
    expect(screen.getAllByTestId("bar-card")).toHaveLength(5);
    expect(screen.getAllByTestId("duration-card")).toHaveLength(1);
    expect(screen.getAllByTestId("grouped-bar-card")).toHaveLength(2);
    expect(screen.getAllByTestId("monthly-card")).toHaveLength(1);
    for (const title of [
      "Análises por status",
      "Análises por tipo",
      "Duração das análises",
      "Espera na fila",
      "Duração por Etapa — Média, Mín e Máx (min)",
      "Duração por Etapa — Percentis (min)",
      "Principais países",
      "Espécies",
      "Genes de resistência",
      "Amostras por mês",
      "Amostras na rede",
      "Usuários na rede",
    ]) {
      expect(screen.getByText(title)).toBeTruthy();
    }
  });

  it("passes each data array through to its card", () => {
    render(<AdminOverviewCharts {...props} />);
    const status = within(screen.getAllByTestId("donut-card")[0]);
    expect(status.getByText("Concluídas=2")).toBeTruthy();
    expect(status.getByText("Falhas=1")).toBeTruthy();

    const [typeCard, , countryCard, speciesCard, geneCard] =
      screen.getAllByTestId("bar-card");
    expect(within(typeCard).getByText("ARIBA=3")).toBeTruthy();
    expect(within(countryCard).getByText("Brasil=7")).toBeTruthy();
    expect(
      within(speciesCard).getByText("Escherichia coli=7"),
    ).toBeTruthy();
    expect(within(geneCard).getByText("blaNDM-7=4")).toBeTruthy();

    const monthly = screen.getByTestId("monthly-card");
    expect(within(monthly).getByText("nov 2026=9")).toBeTruthy();

    const [, samplesNetworkCard, usersNetworkCard] =
      screen.getAllByTestId("donut-card");
    expect(within(samplesNetworkCard).getByText("Sim=100")).toBeTruthy();
    expect(within(samplesNetworkCard).getByText("Não=20")).toBeTruthy();
    expect(within(usersNetworkCard).getByText("Sim=5")).toBeTruthy();
    expect(within(usersNetworkCard).getByText("Não=2")).toBeTruthy();
  });

  it("passes count, avg and p95 labels to the cards", () => {
    render(<AdminOverviewCharts {...props} />);
    // count label on 4 bar cards + the monthly card
    expect(screen.getAllByText("Contagem")).toHaveLength(5);
    const duration = screen.getByTestId("duration-card");
    expect(within(duration).getByText("Média")).toBeTruthy();
    expect(within(duration).getByText("P95")).toBeTruthy();
  });

  it("passes the formatting functions through", () => {
    render(<AdminOverviewCharts {...props} />);
    const duration = screen.getByTestId("duration-card");
    expect(within(duration).getByText("ARIBA:avg=~2:p95=4 min")).toBeTruthy();
    const queueCard = screen.getAllByTestId("bar-card")[1];
    expect(within(queueCard).getByTestId("tick-formatter")).toHaveTextContent(
      "~3",
    );
    expect(
      within(queueCard).getByTestId("tooltip-formatter"),
    ).toHaveTextContent("90 min");
    const [stepSummaryCard, stepPercentileCard] =
      screen.getAllByTestId("grouped-bar-card");
    expect(
      within(stepSummaryCard).getByText("fastqc:min=0.5 min:avg=2 min:max=5 min"),
    ).toBeTruthy();
    expect(
      within(stepPercentileCard).getByText("fastqc:p50=1.5 min:p95=4 min:p99=4.5 min"),
    ).toBeTruthy();
  });
});
