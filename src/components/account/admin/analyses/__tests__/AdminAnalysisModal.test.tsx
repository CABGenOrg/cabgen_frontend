import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminAnalysisModal from "../AdminAnalysisModal";
import type { AdminAnalysisResponse } from "@/redux/services/admin/adminAnalysesService";

const mocks = vi.hoisted(() => ({
  samples: {
    data: {
      data: [
        { id: "sample-2", origin_code: "ORIGIN-42" },
        { id: "sample-1", origin_code: "ORIGIN-10" },
      ],
    } as { data: { id: string; origin_code: string }[] } | undefined,
    error: null as unknown,
  },
  users: {
    data: {
      data: [
        { id: "user-2", username: "bruno" },
        { id: "user-1", username: "ana" },
      ],
    },
    error: null as unknown,
  },
}));

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      close: "Fechar",
      Errors: { optionsLoadError: "Erro ao carregar opções." },
      Account: {
        analyses: {
          type: "Tipo",
          selectType: "Selecione o tipo",
          sample: "Amostras",
          selectSample: "Selecione as amostras",
          validation: { required: "Campo obrigatório" },
          statusValues: {
            pending: "Pendente",
            running: "Executando",
            done: "Concluída",
            failed: "Falhou",
          },
        },
        admin: {
          edit: "Editar",
          createAnalysis: "Criar análise",
          user: "Usuário",
          selectPlaceholder: "Selecione",
          cancel: "Cancelar",
        },
      },
    },
  }),
}));

vi.mock("@/redux/services/select_options/selectOptionsService", () => ({
  useGetEnumSelectOptionsQuery: () => ({
    data: {
      analysis_types: [
        { value: "fastqc", label: "FastQC" },
        { value: "pangolin", label: "Pangolin" },
      ],
    },
    error: null,
  }),
}));

vi.mock("@/redux/services/admin/adminSamplesService", () => ({
  useGetAdminSamplesQuery: () => mocks.samples,
}));

vi.mock("@/redux/services/admin/adminUsersService", () => ({
  useGetUsersQuery: () => mocks.users,
}));

vi.mock("../AdminAnalysisCreateForm", () => ({
  AdminAnalysisCreateForm: (props: {
    typeOptions: { value: string }[];
    sampleOptions: { label: string }[];
    userOptions: { label: string }[];
    labels: { createAnalysis: string; selectPlaceholder: string };
  }) => (
    <div data-testid="create-form">
      {props.labels.createAnalysis}|{props.typeOptions
        .map((o) => o.value)
        .join(",")}|{props.sampleOptions
        .map((o) => o.label)
        .join(",")}|{props.userOptions.map((o) => o.label).join(",")}|{
        props.labels.selectPlaceholder
      }
    </div>
  ),
}));

vi.mock("../AdminAnalysisEditForm", () => ({
  AdminAnalysisEditForm: (props: {
    initial: { id: string };
    statusOptions: { value: string }[];
  }) => (
    <div data-testid="edit-form">
      {props.initial.id}|{props.statusOptions.map((o) => o.value).join(",")}
    </div>
  ),
}));

const initial = {
  id: "analysis-7",
  type: "pangolin",
  status: "done",
  step: "",
  error_message: "",
  sample: "ORIGIN-42",
  sample_id: "sample-1",
  user: "ana",
  user_id: "user-1",
  metrics: { primary_species: "Klebsiella pneumoniae" },
  results_zip_path: "zips/a.zip",
  fastqc1: "reports/f1.html",
  fastqc2: "reports/f2.html",
  started_at: "2026-01-02T10:00:00.000Z",
  finished_at: "2026-01-02T10:30:00.000Z",
} as unknown as AdminAnalysisResponse;

const loadedState = () => {
  mocks.samples.data = {
    data: [
      { id: "sample-2", origin_code: "ORIGIN-42" },
      { id: "sample-1", origin_code: "ORIGIN-10" },
    ],
  };
  mocks.samples.error = null;
  mocks.users.data = {
    data: [
      { id: "user-2", username: "bruno" },
      { id: "user-1", username: "ana" },
    ],
  };
  mocks.users.error = null;
};

describe("AdminAnalysisModal", () => {
  beforeEach(() => {
    loadedState();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders create form with sorted options and labels", () => {
    render(<AdminAnalysisModal open onClose={() => {}} errorsDict={{}} />);
    expect(screen.getByText("Criar análise")).toBeTruthy();
    expect(screen.getByTestId("create-form").textContent).toBe(
      "Criar análise|fastqc,pangolin|ORIGIN-10,ORIGIN-42|ana,bruno|Selecione",
    );
    expect(screen.queryByTestId("edit-form")).toBeNull();
  });

  it("renders edit form with initial data and status options in edit mode", () => {
    render(
      <AdminAnalysisModal
        open
        onClose={() => {}}
        errorsDict={{}}
        initial={initial}
      />,
    );
    expect(screen.getByText("Editar")).toBeTruthy();
    expect(screen.getByTestId("edit-form").textContent).toBe(
      "analysis-7|pending,running,done,failed",
    );
    expect(screen.queryByTestId("create-form")).toBeNull();
  });

  it("shows loading state while options load", () => {
    mocks.samples.data = undefined;
    render(<AdminAnalysisModal open onClose={() => {}} errorsDict={{}} />);
    expect(screen.getByRole("status")).toBeTruthy();
    expect(screen.queryByTestId("create-form")).toBeNull();
    expect(screen.queryByTestId("edit-form")).toBeNull();
  });

  it("shows options load error when a service fails", () => {
    mocks.samples.error = new Error("boom");
    render(<AdminAnalysisModal open onClose={() => {}} errorsDict={{}} />);
    expect(screen.getByText("Erro ao carregar opções.")).toBeTruthy();
    expect(screen.queryByTestId("create-form")).toBeNull();
    expect(screen.queryByTestId("edit-form")).toBeNull();
  });

  it("calls onClose from the close button", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <AdminAnalysisModal open onClose={onClose} errorsDict={{}} />,
    );
    await user.click(screen.getByRole("button", { name: "Fechar" }));
    expect(onClose).toHaveBeenCalled();
  });
});
