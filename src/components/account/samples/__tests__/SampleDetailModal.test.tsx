import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import SampleDetailModal from "../SampleDetailModal";
import type { SampleResponse } from "@/redux/services/samples/samplesService";

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/redux/services/countries/countriesService", () => ({
  useGetCountriesQuery: () => ({
    data: [{ value: "BRA", label: "Brasil" }],
  }),
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      close: "Fechar",
      Account: {
        sequences: {
          originCode: "Código de Origem",
          collectionDate: "Data de Coleta",
          runNumber: "Número da Corrida",
          runDate: "Data da Corrida",
          network: "Rede Genômica",
          origin: "Origem",
          sampleSource: "Fonte da Amostra",
          microorganism: "Microrganismo",
          sequencer: "Sequenciador",
          laboratory: "Laboratório",
          healthService: "Serviço de Saúde",
          gender: "Gênero (Paciente)",
          dateOfBirth: "Data de Nascimento (Paciente)",
          country: "País",
          city: "Cidade",
          fastq1: "FastQ1",
          fastq2: "FastQ2",
          fasta: "Fasta",
          detail: {
            title: "Detalhes da Amostra",
            user: "Usuário",
            identity: "Identidade",
            classification: "Classificação",
            personalInfo: "Informações Pessoais",
            files: "Arquivos",
          },
        },
        admin: { activeValues: { yes: "Sim", no: "Não" } },
        option: {
          microorganism: { other: "Outro (microrganismo)" },
          sequencer: { other: "Outro (sequenciador)" },
          laboratory: { other: "Outro (laboratório)" },
          healthService: { other: "Outro (serviço de saúde)" },
          city: { other: "Outra cidade" },
        },
      },
    },
  }),
}));

const baseSample = {
  id: "sample-1",
  origin_code: "ORIGIN-42",
  collection_date: "2026-01-15T00:00:00Z",
  run_number: "RUN-1",
  run_date: "2026-01-16T00:00:00Z",
  city: "Rio de Janeiro",
  country_code: "BRA",
  user: "ana",
  in_network: true,
  origin: "LACEN",
  sample_source: "Cultura",
  microorganism: "Klebsiella pneumoniae",
  sequencer: "option.sequencer.other",
  laboratory: "Lab A",
  health_service: "option.healthService.other",
  gender: "Feminino",
  date_of_birth: null,
  fastq1: "runs/2026/R1.fastq.gz",
  fastq2: null,
  fasta: undefined,
} as unknown as SampleResponse;

const renderModal = (sample: SampleResponse = baseSample) =>
  render(
    <SampleDetailModal open onClose={() => {}} sample={sample} />,
  );

describe("SampleDetailModal", () => {
  it("renders title from origin_code, single originCode row, and translated country name", () => {
    renderModal();
    expect(
      screen.getByRole("heading", { name: "ORIGIN-42" }),
    ).toBeTruthy();
    expect(screen.getAllByText("Código de Origem")).toHaveLength(1);
    expect(screen.getByText("Brasil")).toBeTruthy();
    expect(screen.queryByText("BRA")).toBeNull();
    expect(screen.getByText("Usuário")).toBeTruthy();
    expect(screen.getByText("ana")).toBeTruthy();
  });

  it("falls back to country_code when country list lacks a match", () => {
    renderModal({ ...baseSample, country_code: "XYZ" } as SampleResponse);
    expect(screen.getByText("XYZ")).toBeTruthy();
  });

  it("renders all section titles", () => {
    renderModal();
    expect(screen.getByText("Identidade")).toBeTruthy();
    expect(screen.getByText("Classificação")).toBeTruthy();
    expect(screen.getByText("Informações Pessoais")).toBeTruthy();
    expect(screen.getByText("Arquivos")).toBeTruthy();
  });

  it("formats collection and run dates", () => {
    renderModal();
    expect(screen.getByText("15/01/2026")).toBeTruthy();
    expect(screen.getByText("16/01/2026")).toBeTruthy();
  });

  it("renders network value with green pill when in network", () => {
    renderModal();
    const badge = screen.getByText("Sim");
    expect(badge.className).toContain("bg-green-100");
  });

  it("renders network value with red pill when not in network", () => {
    renderModal({ ...baseSample, in_network: false } as SampleResponse);
    const badge = screen.getByText("Não");
    expect(badge.className).toContain("bg-red-100");
  });

  it("translates sentinel values to option labels", () => {
    renderModal();
    expect(screen.getByText("Outro (sequenciador)")).toBeTruthy();
    expect(screen.getByText("Outro (serviço de saúde)")).toBeTruthy();
  });

  it("keeps plain classification values untouched", () => {
    renderModal();
    expect(screen.getByText("Klebsiella pneumoniae")).toBeTruthy();
    expect(screen.getByText("Lab A")).toBeTruthy();
    expect(screen.getByText("LACEN")).toBeTruthy();
    expect(screen.getByText("Cultura")).toBeTruthy();
  });

  it("renders em dash for missing values", () => {
    renderModal();
    const dashes = screen.getAllByText("—");
    // date_of_birth null, fastq2 null, fasta undefined
    expect(dashes.length).toBe(3);
  });

  it("translates city sentinel to option label", () => {
    renderModal({ ...baseSample, city: "Other" } as SampleResponse);
    expect(screen.getByText("Outra cidade")).toBeTruthy();
  });
});
