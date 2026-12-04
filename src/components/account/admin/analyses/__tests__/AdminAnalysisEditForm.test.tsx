import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AdminAnalysisEditForm } from "../AdminAnalysisEditForm";
import type { AdminAnalysisResponse } from "@/redux/services/admin/adminAnalysesService";

// jsdom polyfills for Radix Select
window.HTMLElement.prototype.hasPointerCapture = vi.fn();
window.HTMLElement.prototype.releasePointerCapture = vi.fn();
window.HTMLElement.prototype.scrollIntoView = vi.fn();

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

const mocks = vi.hoisted(() => ({
  update: vi.fn(),
}));

vi.mock("@/redux/services/admin/adminAnalysesService", () => ({
  useUpdateAdminAnalysisMutation: () => [
    mocks.update,
    { isLoading: false, error: null },
  ],
}));

const statusOptions = [
  { value: "pending", label: "Pendente" },
  { value: "running", label: "Executando" },
  { value: "done", label: "Concluída" },
  { value: "failed", label: "Falhou" },
];

const adminDict = {
  selectPlaceholder: "Selecione",
  message: "Mensagem",
  metrics: "Métricas",
  resultsZipPath: "Caminho do ZIP de resultados",
  cancel: "Cancelar",
  save: "Salvar",
};

const analysisDict = {
  status: "Status",
  validation: { required: "Campo obrigatório" },
  detail: {
    fastqc1: "FastQC1",
    fastqc2: "FastQC2",
    metrics: {
      coverage: "Cobertura",
      completeness: "Completude",
      contamination: "Contaminação",
      genomeSize: "Tamanho do genoma",
      n50: "N50",
      contigs: "Contigs",
      identifiedSpecies: "Espécie identificada",
      secondarySpecies: "Espécie secundária",
      mlst: "MLST",
      poliMutations: "Mutações Poli",
      otherMutations: "Outras mutações",
      acquiredResistance: "Resistência adquirida",
      vfdb: "VFDB",
      plasmid: "Plasmídeo",
    },
  },
};

const initial = {
  id: "analysis-7",
  type: "pangolin",
  status: "Done",
  step: "",
  error_message: "",
  sample: "ORIGIN-42",
  sample_id: "sample-1",
  user: "ana",
  user_id: "user-1",
  metrics: {
    coverage: 52.4,
    completeness: "98.2",
    contamination: "1.1",
    genome_size: "5.2 Mb",
    contigs: "120",
    n50: "350000",
    primary_species: "Klebsiella pneumoniae",
    secondary_species: "",
    mlst: "ST11",
    poli_mutations: ["A1"],
    other_mutations: [],
    acquired_resistance: ["bla", "omp"],
    vfdb: [],
    plasmid: [],
    versions: [],
  },
  results_zip_path: "zips/a.zip",
  fastqc1: "reports/f1.html",
  fastqc2: "reports/f2.html",
  started_at: "2026-01-02T10:00:00.000Z",
  finished_at: "2026-01-02T10:30:00.000Z",
};

const renderForm = (
  over: Record<string, unknown> = {},
  onClose = vi.fn(),
) =>
  render(
    <AdminAnalysisEditForm
      initial={{ ...initial, ...over } as unknown as AdminAnalysisResponse}
      onClose={onClose}
      errorsDict={{}}
      statusOptions={statusOptions}
      adminDict={adminDict}
      analysisDict={analysisDict}
    />,
  );

describe("AdminAnalysisEditForm", () => {
  beforeEach(() => {
    mocks.update.mockReset();
    mocks.update.mockReturnValue({ unwrap: () => Promise.resolve() });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("prefills fields from initial data", () => {
    renderForm();
    expect(
      (screen.getByLabelText(/^mensagem/i) as HTMLInputElement).value,
    ).toBe("");
    expect(
      (screen.getByLabelText(/^completude/i) as HTMLInputElement).value,
    ).toBe("98.2");
    expect(
      (screen.getByLabelText(/^espécie identificada/i) as HTMLInputElement)
        .value,
    ).toBe("Klebsiella pneumoniae");
    expect((screen.getByLabelText(/^mlst/i) as HTMLInputElement).value).toBe(
      "ST11",
    );
    expect(
      (screen.getByLabelText(/^resistência adquirida/i) as HTMLInputElement)
        .value,
    ).toBe("bla, omp");
    expect(
      (screen.getByLabelText(/^fastqc1/i) as HTMLInputElement).value,
    ).toBe("reports/f1.html");
    expect(
      (screen.getByLabelText(/^caminho do zip/i) as HTMLInputElement).value,
    ).toBe("zips/a.zip");
    expect(screen.getByText("Métricas")).toBeTruthy();
  });

  it("offers only pending and failed statuses for a done analysis", async () => {
    const user = userEvent.setup();
    renderForm();
    await user.click(screen.getByRole("combobox"));
    expect(
      await screen.findByRole("option", { name: "Pendente" }),
    ).toBeTruthy();
    expect(screen.getByRole("option", { name: "Falhou" })).toBeTruthy();
    expect(screen.queryByRole("option", { name: "Executando" })).toBeNull();
    expect(screen.queryByRole("option", { name: "Concluída" })).toBeNull();
  });

  it("updates only changed fields with normalized metrics", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderForm({}, onClose);

    const coverage = screen.getByLabelText(/^cobertura/i) as HTMLInputElement;
    await user.clear(coverage);
    await user.type(coverage, "80");

    await user.click(screen.getByRole("combobox"));
    await user.click(await screen.findByRole("option", { name: "Falhou" }));

    await user.click(screen.getByText("Salvar"));

    await waitFor(() => expect(mocks.update).toHaveBeenCalled());
    const [args] = mocks.update.mock.calls[0];
    expect(args.id).toBe("analysis-7");
    expect(Object.keys(args.data).sort()).toEqual([
      "error_message",
      "metrics",
      "status",
    ]);
    expect(args.data.status).toBe("FAILED");
    // emptyToNull turns the untouched "" into null, so it always counts as changed
    expect(args.data.error_message).toBeNull();
    expect(args.data.metrics).toEqual({
      coverage: 80,
      completeness: "98.2",
      contamination: "1.1",
      genome_size: "5.2 Mb",
      contigs: "120",
      n50: "350000",
      primary_species: "Klebsiella pneumoniae",
      secondary_species: null,
      mlst: "ST11",
      poli_mutations: ["A1"],
      other_mutations: null,
      acquired_resistance: ["bla", "omp"],
      vfdb: null,
      plasmid: null,
    });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("still sends metrics and null error_message on untouched submit", async () => {
    const user = userEvent.setup();
    renderForm();
    await user.click(screen.getByText("Salvar"));
    await waitFor(() => expect(mocks.update).toHaveBeenCalled());
    const [args] = mocks.update.mock.calls[0];
    expect(Object.keys(args.data).sort()).toEqual(["error_message", "metrics"]);
    expect(args.data.metrics).toEqual({
      coverage: 52.4,
      completeness: "98.2",
      contamination: "1.1",
      genome_size: "5.2 Mb",
      contigs: "120",
      n50: "350000",
      primary_species: "Klebsiella pneumoniae",
      secondary_species: null,
      mlst: "ST11",
      poli_mutations: ["A1"],
      other_mutations: null,
      acquired_resistance: ["bla", "omp"],
      vfdb: null,
      plasmid: null,
    });
  });

  it("shows required error when status is missing", async () => {
    const user = userEvent.setup();
    renderForm({ status: "" });
    await user.click(screen.getByText("Salvar"));
    expect(await screen.findByText("Campo obrigatório")).toBeTruthy();
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it("calls onClose on cancel without updating", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderForm({}, onClose);
    await user.click(screen.getByText("Cancelar"));
    expect(onClose).toHaveBeenCalled();
    expect(mocks.update).not.toHaveBeenCalled();
  });
});
