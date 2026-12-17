import "@testing-library/jest-dom";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import PublicDashboard from "../PublicDashboard";
import { buildScopedDashboardData } from "@/lib/dashboard/dashboardMappers";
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
    const emptyScoped = buildScopedDashboardData([], "Outras");
    render(<PublicDashboard scopedData={emptyScoped} />);

    expect(screen.getByText("Sem dados disponíveis")).toBeInTheDocument();
  });

  it("renders KPI cards, scope switcher, Brazil map, heatmap and catalog table", () => {
    const scopedData = buildScopedDashboardData(dashboardFixture, "Outras");
    render(<PublicDashboard scopedData={scopedData} />);

    expect(screen.getAllByText("Amostras").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Abrangência das amostras exibidas")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Todas/i })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    expect(
      screen.getByRole("img", {
        name: "Mapa do Brasil com bolhas proporcionais de amostras por estado",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Consulta Completa por Categoria" }),
    ).toBeInTheDocument();
  });

  it("switches between All, Brazil-only and Outside-Brazil contexts cleanly", () => {
    const scopedData = buildScopedDashboardData(dashboardFixture, "Outras");
    render(<PublicDashboard scopedData={scopedData} />);

    fireEvent.click(screen.getByRole("button", { name: /^Brasil \(16\)$/i }));
    expect(
      screen.getByRole("img", {
        name: "Mapa do Brasil com bolhas proporcionais de amostras por estado",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /^Brasil \(16\)$/i }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(/Somente Brasil no mapa:/)).toBeInTheDocument();
    expect(screen.queryByText(/Outros \(fora do Brasil\):/)).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /Fora do Brasil \(Outro\) \(2\)/i }),
    );
    expect(
      screen.queryByRole("img", {
        name: "Mapa do Brasil com bolhas proporcionais de amostras por estado",
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Consulta Completa por Categoria" }),
    ).toBeInTheDocument();
  });

  it("filters dashboard by individual Brazilian state and resets to all states", () => {
    const scopedData = buildScopedDashboardData(dashboardFixture, "Outras");
    render(<PublicDashboard scopedData={scopedData} />);

    const goCount = scopedData.byState["52"].totals.samples;
    fireEvent.click(screen.getByRole("button", { name: new RegExp(`^GO \\(${goCount}\\)$`) }));

    expect(
      screen.getByRole("button", { name: new RegExp(`^GO \\(${goCount}\\)$`) }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByText(/Outros \(fora do Brasil\):/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Todos os estados" }));
    expect(screen.getByRole("button", { name: "Todos os estados" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});
