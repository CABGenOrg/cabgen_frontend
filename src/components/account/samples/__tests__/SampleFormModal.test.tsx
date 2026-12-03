import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SampleFormModal from "../SampleFormModal";
import type { SampleResponse } from "@/redux/services/samples/samplesService";

// jsdom polyfills for Radix Select
window.HTMLElement.prototype.hasPointerCapture = vi.fn();
window.HTMLElement.prototype.releasePointerCapture = vi.fn();
window.HTMLElement.prototype.scrollIntoView = vi.fn();

vi.mock("@/providers/LanguageContext", () => ({ useLanguage: () => "pt" }));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      close: "Fechar",
      Account: {
        sequences: {
          validation: { required: "Campo obrigatório" },
          networkValidation: "Informe se faz parte da rede",
          selectPlaceholder: "Selecione",
          originCode: "Código de origem",
          country: "País",
          collectionDate: "Data de coleta",
          runNumber: "Número do run",
          runDate: "Data do run",
          gender: "Sexo",
          dateOfBirth: "Data de nascimento",
          origin: "Origem",
          sampleSource: "Fonte da amostra",
          microorganism: "Microrganismo",
          sequencer: "Sequenciador",
          laboratory: "Laboratório",
          healthService: "Serviço de saúde",
          city: "Cidade",
          isPartOfNetwork: "Faz parte da rede",
          networkYes: "Sim",
          networkNo: "Não",
          networkHint: "Rede genômica",
          cancel: "Cancelar",
          save: "Salvar",
          edit: "Editar amostra",
          newSample: "Nova amostra",
          optionsLoadError: "Erro ao carregar opções",
        },
        admin: {
          validation: { required: "Campo obrigatório" },
          selectPlaceholder: "Selecione",
          edit: "Editar amostra",
          newSample: "Nova amostra",
          cancel: "Cancelar",
          save: "Salvar",
          createSample: "Criar amostra",
        },
        option: {
          sequencer: { other: "Outro" },
          laboratory: { other: "Outro" },
          healthService: { other: "Outro" },
        },
      },
    },
  }),
}));

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  update: vi.fn(),
  adminCreate: vi.fn(),
  adminUpdate: vi.fn(),
  countries: { data: undefined as unknown, error: null as unknown },
  cities: { data: undefined as unknown, error: null as unknown },
  formOptions: { data: undefined as unknown, error: null as unknown },
}));

vi.mock("@/redux/services/countries/countriesService", () => ({
  useGetCountriesQuery: () => mocks.countries,
}));
vi.mock("@/redux/services/cities/citiesService", () => ({
  useGetCitiesQuery: () => mocks.cities,
}));
vi.mock("@/redux/services/select_options/selectOptionsService", () => ({
  useGetFormSelectOptionsQuery: () => mocks.formOptions,
}));
vi.mock("@/redux/services/samples/samplesService", () => ({
  useCreateSampleMutation: () => [mocks.create, { isLoading: false, error: null }],
  useUpdateSampleMutation: () => [mocks.update, { isLoading: false, error: null }],
}));
vi.mock("@/redux/services/admin/adminSamplesService", () => ({
  useCreateAdminSampleMutation: () => [mocks.adminCreate, { isLoading: false, error: null }],
  useUpdateAdminSampleMutation: () => [mocks.adminUpdate, { isLoading: false, error: null }],
}));

const loadedState = () => {
  mocks.countries.data = [{ value: "BRA", label: "Brasil" }];
  mocks.countries.error = null;
  mocks.cities.data = [{ value: "city-1", label: "Rio de Janeiro" }];
  mocks.cities.error = null;
  mocks.formOptions.data = {
    laboratories: [],
    origins: [{ value: "origin-1", label: "LACEN" }],
    microorganisms: [],
    sample_sources: [],
    sequencers: [],
    health_services: [],
    genders: [],
  };
  mocks.formOptions.error = null;
};

const pendingState = () => {
  mocks.countries.data = undefined;
  mocks.countries.error = null;
  mocks.cities.data = undefined;
  mocks.cities.error = null;
  mocks.formOptions.data = undefined;
  mocks.formOptions.error = null;
};

const initial = {
  id: "sample-1",
  origin_code: "ORIGIN-42",
  collection_date: "2026-01-15T00:00:00Z",
  run_number: "RUN-1",
  run_date: "2026-01-16T00:00:00Z",
  city: "Rio de Janeiro",
  country_code: "BRA",
  in_network: true,
} as unknown as SampleResponse;

describe("SampleFormModal", () => {
  beforeEach(() => {
    loadedState();
    mocks.create.mockReset();
    mocks.update.mockReset();
    mocks.adminCreate.mockReset();
    mocks.adminUpdate.mockReset();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("shows loading while select queries are pending", () => {
    pendingState();
    render(
      <SampleFormModal
        open
        onClose={() => {}}
        scope="user"
        errorsDict={{}}
      />,
    );
    expect(screen.queryByLabelText(/código de origem/i)).toBeNull();
  });

  it("shows error message when a query fails", () => {
    pendingState();
    mocks.countries.error = new Error("fail");
    render(
      <SampleFormModal
        open
        onClose={() => {}}
        scope="user"
        errorsDict={{}}
      />,
    );
    expect(screen.getByText("Erro ao carregar opções")).toBeTruthy();
  });

  it("renders create form fields when loaded", () => {
    render(
      <SampleFormModal
        open
        onClose={() => {}}
        scope="user"
        errorsDict={{}}
      />,
    );
    expect(screen.getByText("Nova amostra")).toBeTruthy();
    expect(screen.getByLabelText(/código de origem/i)).toBeTruthy();
    expect(screen.getByLabelText(/^data de coleta/i)).toBeTruthy();
    expect(screen.getByText("Sim")).toBeTruthy();
    expect(screen.getByText("Não")).toBeTruthy();
  });

  it("shows required validation errors on empty submit", async () => {
    const user = userEvent.setup();
    render(
      <SampleFormModal
        open
        onClose={() => {}}
        scope="user"
        errorsDict={{}}
      />,
    );
    await user.click(screen.getByText("Salvar"));
    expect(
      (await screen.findAllByText("Campo obrigatório")).length,
    ).toBeGreaterThan(0);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("prefills origin_code and network toggle in edit mode", () => {
    render(
      <SampleFormModal
        open
        onClose={() => {}}
        scope="user"
        initial={initial}
        errorsDict={{}}
      />,
    );
    expect(
      (screen.getByLabelText(/código de origem/i) as HTMLInputElement).value,
    ).toBe("ORIGIN-42");
    expect(screen.getByText("Editar amostra")).toBeTruthy();
    // in_network true → "Sim" pressed
    const yesButton = screen.getByRole("button", { name: "Sim" });
    expect(yesButton.getAttribute("aria-pressed")).toBe("true");
  });

  it("toggles network pill to No", async () => {
    const user = userEvent.setup();
    render(
      <SampleFormModal
        open
        onClose={() => {}}
        scope="user"
        initial={initial}
        errorsDict={{}}
      />,
    );
    const noButton = screen.getByRole("button", { name: "Não" });
    await user.click(noButton);
    expect(noButton.getAttribute("aria-pressed")).toBe("true");
  });

  it("renders admin scope with create sample label", () => {
    render(
      <SampleFormModal
        open
        onClose={() => {}}
        scope="admin"
        errorsDict={{}}
      />,
    );
    expect(screen.getByText("Nova amostra")).toBeTruthy();
    expect(screen.getByText("Criar amostra")).toBeTruthy();
  });
});
