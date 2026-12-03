import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { createSampleColumns } from "../sampleColumns";
import type { SampleResponse } from "@/redux/services/samples/samplesService";

const seqDict = {
  originCode: "Código de Origem",
  microorganism: "Microrganismo",
  origin: "Origem",
  sampleSource: "Fonte da Amostra",
  fastq1: "FastQ1",
  fastq2: "FastQ2",
  fasta: "Fasta",
};

const activeValues = { yes: "Sim", no: "Não" };

const renderActions = vi.fn(() => <button>row-actions</button>);

const sample = {
  id: "sample-1",
  origin_code: "ORIGIN-42",
  in_network: true,
  user: "ana",
  microorganism: "Klebsiella pneumoniae",
  origin: "LACEN",
  sample_source: "Cultura",
  fastq1: "runs/2026/R1.fastq.gz",
  fastq2: "runs/2026/R2.fastq.gz",
  fasta: "runs/2026/sample.fasta",
} as unknown as SampleResponse;

interface ColumnLike {
  id?: string;
  accessorKey?: string;
  header?: string;
  cell?: (info: {
    getValue: () => unknown;
    row: { original: SampleResponse };
  }) => ReactNode;
}

const buildColumns = (userHeader?: string) =>
  createSampleColumns({
    seqDict,
    activeValues,
    networkHeader: "Rede Genômica",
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

const renderCell = (col: ColumnLike, value: unknown) =>
  render(
    <>
      {col.cell?.({ getValue: () => value, row: { original: sample } })}
    </>,
  );

describe("createSampleColumns", () => {
  it("sets headers from dictionaries", () => {
    const cols = buildColumns();
    expect(getCol(cols, "origin_code").header).toBe("Código de Origem");
    expect(getCol(cols, "in_network").header).toBe("Rede Genômica");
    expect(getCol(cols, "microorganism").header).toBe("Microrganismo");
    expect(getCol(cols, "origin").header).toBe("Origem");
    expect(getCol(cols, "sample_source").header).toBe("Fonte da Amostra");
    expect(getCol(cols, "fastq1").header).toBe("FastQ1");
    expect(getCol(cols, "fastq2").header).toBe("FastQ2");
    expect(getCol(cols, "fasta").header).toBe("Fasta");
    expect(getCol(cols, "actions").header).toBe("Ações");
  });

  it("includes user column only when header provided", () => {
    expect(
      buildColumns().some((c) => c.accessorKey === "user"),
    ).toBe(false);
    const withUser = buildColumns("Usuário");
    expect(withUser.some((c) => c.accessorKey === "user")).toBe(true);
    expect(getCol(withUser, "user").header).toBe("Usuário");
  });

  it("renders in_network badge with active values", () => {
    const networkCol = getCol(buildColumns(), "in_network");

    const { unmount } = renderCell(networkCol, true);
    expect(screen.getByText("Sim").className).toContain("bg-green-100");
    unmount();

    renderCell(networkCol, false);
    expect(screen.getByText("Não").className).toContain("bg-red-100");
  });

  it("renders dash for empty value", () => {
    renderCell(getCol(buildColumns(), "origin_code"), undefined);
    expect(screen.getByText("-")).toBeTruthy();
  });

  it("shows only file name for fastq and fasta paths", () => {
    const fastq1Col = getCol(buildColumns(), "fastq1");
    renderCell(fastq1Col, "runs/2026/R1.fastq.gz");

    const cell = screen.getByTitle("runs/2026/R1.fastq.gz");
    expect(cell.textContent).toBe("R1.fastq.gz");
  });

  it("shows dash for file name when path empty", () => {
    const fastaCol = getCol(buildColumns(), "fasta");
    renderCell(fastaCol, undefined);

    expect(screen.getByTitle("")).toBeTruthy();
    expect(screen.getByText("-")).toBeTruthy();
  });

  it("renders actions for the row original", () => {
    renderActions.mockClear();
    const actionsCol = getCol(buildColumns(), "actions");
    renderCell(actionsCol, undefined);

    expect(screen.getByText("row-actions")).toBeTruthy();
    expect(renderActions).toHaveBeenCalledWith(sample);
  });
});
