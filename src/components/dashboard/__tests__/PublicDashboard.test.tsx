import "@testing-library/jest-dom";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import PublicDashboard from "../PublicDashboard";
import { buildDashboardData } from "@/lib/dashboard/dashboardMappers";
import { dashboardFixture } from "@/lib/dashboard/mocks/dashboardFixture";

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("recharts", async () => {
  const actual = await vi.importActual<typeof import("recharts")>("recharts");
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: ReactNode }) => (
      <div style={{ width: 600, height: 300 }}>{children}</div>
    ),
  };
});

describe("PublicDashboard", () => {
  it("renders empty state when there are no samples", () => {
    const emptyData = buildDashboardData([], "Outras");
    render(<PublicDashboard data={emptyData} />);

    expect(screen.getByText("Sem dados disponíveis")).toBeInTheDocument();
  });

  it("renders KPI cards, AMR alert strip, Brazil map, heatmap and epidemiological sections", () => {
    const data = buildDashboardData(dashboardFixture, "Outras");
    render(<PublicDashboard data={data} />);

    expect(screen.getAllByText("Amostras").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Estados")).toBeInTheDocument();
    expect(screen.getByText("Genes de resistência")).toBeInTheDocument();
    expect(screen.getByText("Positivas para carbapenemase")).toBeInTheDocument();
    expect(screen.getByText("Multirresistência (≥ 3 classes)")).toBeInTheDocument();
    expect(screen.getByText("Coprodutoras de carbapenemases")).toBeInTheDocument();

    expect(
      screen.getByRole("img", {
        name: "Mapa do Brasil com bolhas proporcionais de amostras por estado",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Espécies" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Amostras por ano" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Prevalência por Classe de Resistência",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Matriz Espécie × Classe de Resistência",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Famílias de Carbapenemases por Ano" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Clones de Alto Risco (Espécie × ST)",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Replicons de Plasmídeos" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Distribuição por Material Biológico",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Catálogo Completo dos Dados",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Consulta Completa por Categoria",
      }),
    ).toBeInTheDocument();
  });
});
