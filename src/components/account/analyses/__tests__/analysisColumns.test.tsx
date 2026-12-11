import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { createAnalysisColumns } from "../analysisColumns";
import type { AnalysisResponse } from "@/redux/services/analyses/analysesService";

const analysisDict = {
  sample: "Amostra",
  type: "Tipo",
  status: "Estado",
  step: "Etapa",
  startedAt: "Início",
  totalTime: "Tempo Total",
  identifiedSpecies: "Espécie Identificada",
  statusValues: {
    pending: "Pendente",
    running: "Em Execução",
    done: "Concluído",
    failed: "Falhou",
  },
};

const analysisTypeDict = {
  fastqc: "Qualidade",
  genome: "Genômica",
  complete: "Completa",
};

const renderActions = vi.fn(() => <button>row-actions</button>);

const analysis = {
  id: "analysis-1",
  sample: "ORIGIN-42",
  user: "ana",
  type: "complete",
  status: "done",
  step: "upload",
  started_at: "2026-01-15T10:00:00Z",
  finished_at: "2026-01-15T10:30:00Z",
  metrics: { primary_species: "Klebsiella pneumoniae" },
} as unknown as AnalysisResponse;

interface ColumnLike {
  id?: string;
  accessorKey?: string;
  header?: string;
  cell?: (info: {
    getValue: () => unknown;
    row: { original: AnalysisResponse };
  }) => ReactNode;
}

const buildColumns = (userHeader?: string, hasRunning = false) =>
  createAnalysisColumns({
    analysisDict,
    analysisTypeDict,
    lang: "pt",
    hasRunning,
    actionsHeader: "Ações",
    userHeader,
    renderActions,
  }) as unknown as ColumnLike[];

const getCol = (cols: ColumnLike[], key: string) => {
  const col =
    cols.find((c) => c.accessorKey === key) ?? cols.find((c) => c.id === key);
  if (!col) throw new Error(`missing column: ${key}`);
  return col;
};

const renderCell = (col: ColumnLike, value: unknown, row: AnalysisResponse = analysis) =>
  render(
    <>
      {col.cell?.({ getValue: () => value, row: { original: row } })}
    </>,
  );

describe("createAnalysisColumns", () => {
  it("sets headers from dictionaries", () => {
    const cols = buildColumns();
    expect(getCol(cols, "sample").header).toBe("Amostra");
    expect(getCol(cols, "type").header).toBe("Tipo");
    expect(getCol(cols, "status").header).toBe("Estado");
    expect(getCol(cols, "started_at").header).toBe("Início");
    expect(getCol(cols, "totalTime").header).toBe("Tempo Total");
    expect(getCol(cols, "identifiedSpecies").header).toBe("Espécie Identificada");
    expect(getCol(cols, "actions").header).toBe("Ações");
  });

  it("includes user and step columns only when provided", () => {
    expect(buildColumns().some((c) => c.accessorKey === "user")).toBe(false);
    expect(buildColumns().some((c) => c.accessorKey === "step")).toBe(false);

    const withUser = buildColumns("Usuário");
    expect(getCol(withUser, "user").header).toBe("Usuário");

    const withStep = buildColumns(undefined, true);
    expect(getCol(withStep, "step").header).toBe("Etapa");
  });

  it("renders dash for empty sample", () => {
    renderCell(getCol(buildColumns(), "sample"), "");
    expect(screen.getByText("-")).toBeTruthy();
  });

  it("translates type label via analysisTypeDict", () => {
    renderCell(getCol(buildColumns(), "type"), "complete");
    expect(screen.getByText("Completa")).toBeTruthy();
  });

  it("falls back to raw type when unknown", () => {
    renderCell(getCol(buildColumns(), "type"), "custom");
    expect(screen.getByText("custom")).toBeTruthy();
  });

  it("renders status badge with translated label", () => {
    renderCell(getCol(buildColumns(), "status"), "done");
    expect(screen.getByText("Concluído")).toBeTruthy();
  });

  it("shows step only for running rows and dash otherwise", () => {
    const stepCol = getCol(buildColumns(undefined, true), "step");

    const { unmount } = renderCell(stepCol, "upload", {
      ...analysis,
      status: "running",
    } as AnalysisResponse);
    expect(screen.getByText("upload")).toBeTruthy();
    unmount();

    renderCell(stepCol, "upload");
    expect(screen.getByText("-")).toBeTruthy();
  });

  it("formats started_at date in local timezone", () => {
    const iso = "2026-01-15T10:00:00Z";
    renderCell(getCol(buildColumns(), "started_at"), iso);
    expect(
      screen.getByText(new Date(iso).toLocaleDateString("pt")),
    ).toBeTruthy();
  });

  it("formats total time from started_at and finished_at", () => {
    renderCell(getCol(buildColumns(), "totalTime"), 30);
    expect(screen.getByText("30 min")).toBeTruthy();
  });

  it("shows dash for total time without started_at", () => {
    renderCell(
      getCol(buildColumns(), "totalTime"),
      -1,
      { ...analysis, started_at: undefined } as unknown as AnalysisResponse,
    );
    expect(screen.getByText("-")).toBeTruthy();
  });

  it("renders identified species from metrics", () => {
    renderCell(
      getCol(buildColumns(), "identifiedSpecies"),
      "Klebsiella pneumoniae",
    );
    expect(screen.getByText("Klebsiella pneumoniae")).toBeTruthy();
  });

  it("renders dash when metrics missing", () => {
    renderCell(getCol(buildColumns(), "identifiedSpecies"), undefined);
    expect(screen.getByText("-")).toBeTruthy();
  });

  it("renders actions for the row original", () => {
    renderActions.mockClear();
    renderCell(getCol(buildColumns(), "actions"), undefined);

    expect(screen.getByText("row-actions")).toBeTruthy();
    expect(renderActions).toHaveBeenCalledWith(analysis);
  });
});
