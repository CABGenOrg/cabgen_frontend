import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SampleUploadModal from "../SampleUploadModal";
import type { SampleResponse } from "@/redux/services/samples/samplesService";

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      close: "Fechar",
      Account: {
        sequences: {
          uploadSequences: "Enviar Sequências",
          fastq1: "FastQ1",
          fastq2: "FastQ2",
          fasta: "Fasta",
          cancel: "Cancelar",
          upload: "Enviar",
          selectPlaceholder: "Selecionar...",
          compressing: "Comprimindo arquivos...",
          uploading: "Enviando...",
        },
      },
    },
  }),
}));

const mocks = vi.hoisted(() => ({
  ensureGzipped: vi.fn(),
  uploadWithProgress: vi.fn(),
  dispatch: vi.fn(),
  invalidateTags: vi.fn(),
}));

vi.mock("react-redux", () => ({
  useDispatch: () => mocks.dispatch,
}));

vi.mock("@/providers/StoreProvider", () => ({
  useApiUrl: () => "https://api.test",
}));

vi.mock("@/redux/api/apiSlice", () => ({
  apiSlice: { util: { invalidateTags: mocks.invalidateTags } },
}));

vi.mock("@/utils/uploadFile", () => ({
  ensureGzipped: mocks.ensureGzipped,
  uploadWithProgress: mocks.uploadWithProgress,
}));

const sample = {
  id: "sample-1",
  origin_code: "ORIGIN-42",
} as unknown as SampleResponse;

const makeFile = (name: string) => new File(["content"], name);

// file inputs render in order: fastq1, fastq2, fasta
const pickFile = (index: number, file: File) => {
  const input = document.querySelectorAll<HTMLInputElement>(
    'input[type="file"]',
  )[index];
  Object.defineProperty(input, "files", { value: [file], configurable: true });
  fireEvent.change(input);
};

const renderModal = (
  props: Partial<Parameters<typeof SampleUploadModal>[0]> = {},
) => {
  const onClose = vi.fn();
  render(
    <SampleUploadModal
      open
      onClose={onClose}
      scope="user"
      sample={sample}
      errorsDict={{ internalServer: "Serviço indisponível" }}
      {...props}
    />,
  );
  return { onClose };
};

const submitButton = () => screen.getByRole("button", { name: "Enviar" });

describe("SampleUploadModal", () => {
  beforeEach(() => {
    mocks.ensureGzipped.mockReset();
    mocks.uploadWithProgress.mockReset();
    mocks.dispatch.mockReset();
    mocks.invalidateTags.mockReset();
    mocks.ensureGzipped.mockImplementation(async (file: File) => file);
    mocks.uploadWithProgress.mockResolvedValue({});
    mocks.invalidateTags.mockReturnValue({ type: "invalidate" });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders title, file fields and disabled submit", () => {
    renderModal();
    expect(
      screen.getByRole("heading", { name: "Enviar Sequências - ORIGIN-42" }),
    ).toBeTruthy();
    expect(screen.getByText("FastQ1")).toBeTruthy();
    expect(screen.getByText("FastQ2")).toBeTruthy();
    expect(screen.getByText("Fasta")).toBeTruthy();
    expect(submitButton()).toBeDisabled();
  });

  it("stays disabled with only one fastq file", () => {
    renderModal();
    pickFile(0, makeFile("R1.fastq"));
    expect(submitButton()).toBeDisabled();
  });

  it("uploads fasta-only payload to user endpoint", async () => {
    const user = userEvent.setup();
    renderModal();
    const fasta = makeFile("sample.fasta");
    pickFile(2, fasta);
    expect(submitButton()).toBeEnabled();

    await user.click(submitButton());
    await waitFor(() =>
      expect(mocks.uploadWithProgress).toHaveBeenCalledTimes(1),
    );
    const [url, lang, formData] = mocks.uploadWithProgress.mock.calls[0];
    expect(url).toBe("https://api.test/samples/sample-1/upload");
    expect(lang).toBe("pt");
    expect(formData.get("fasta")).toBe(fasta);
    expect(formData.get("fastq1")).toBeNull();
    expect(mocks.ensureGzipped).not.toHaveBeenCalled();
  });

  it("gzips both fastq files before upload", async () => {
    const user = userEvent.setup();
    renderModal();
    const fq1 = makeFile("R1.fastq");
    const fq2 = makeFile("R2.fastq");
    pickFile(0, fq1);
    pickFile(1, fq2);

    await user.click(submitButton());
    await waitFor(() =>
      expect(mocks.ensureGzipped).toHaveBeenCalledTimes(2),
    );
    expect(mocks.ensureGzipped).toHaveBeenCalledWith(fq1);
    expect(mocks.ensureGzipped).toHaveBeenCalledWith(fq2);
    await waitFor(() =>
      expect(mocks.uploadWithProgress).toHaveBeenCalledTimes(1),
    );
    const formData = mocks.uploadWithProgress.mock.calls[0][2];
    expect(formData.get("fastq1")).toBe(fq1);
    expect(formData.get("fastq2")).toBe(fq2);
    expect(formData.get("fasta")).toBeNull();
  });

  it("shows compressing phase while gzipping", async () => {
    const user = userEvent.setup();
    const resolvers: Array<() => void> = [];
    mocks.ensureGzipped.mockImplementation(
      (file: File) =>
        new Promise<File>((resolve) => {
          resolvers.push(() => resolve(file));
        }),
    );
    renderModal();
    pickFile(0, makeFile("R1.fastq"));
    pickFile(1, makeFile("R2.fastq"));

    await user.click(submitButton());
    expect(await screen.findByText("Comprimindo arquivos...")).toBeTruthy();
    expect(mocks.uploadWithProgress).not.toHaveBeenCalled();

    resolvers.forEach((resolve) => resolve());
    await waitFor(() => expect(mocks.uploadWithProgress).toHaveBeenCalled());
  });

  it("closes and invalidates samples cache on success", async () => {
    const user = userEvent.setup();
    const { onClose } = renderModal();
    pickFile(2, makeFile("sample.fasta"));

    await user.click(submitButton());
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(mocks.invalidateTags).toHaveBeenCalledWith([
      { type: "Samples", id: "sample-1" },
      "Samples",
    ]);
    expect(mocks.dispatch).toHaveBeenCalledWith({ type: "invalidate" });
  });

  it("shows server error and stays open on failure", async () => {
    const user = userEvent.setup();
    mocks.uploadWithProgress.mockRejectedValue({
      data: { error: "Arquivo inválido" },
    });
    const { onClose } = renderModal();
    pickFile(2, makeFile("sample.fasta"));

    await user.click(submitButton());
    expect(await screen.findByText("Arquivo inválido")).toBeTruthy();
    expect(onClose).not.toHaveBeenCalled();
    expect(submitButton()).toBeEnabled();
  });

  it("maps internalServer to errorsDict message", async () => {
    const user = userEvent.setup();
    mocks.uploadWithProgress.mockRejectedValue({});
    renderModal();
    pickFile(2, makeFile("sample.fasta"));

    await user.click(submitButton());
    expect(await screen.findByText("Serviço indisponível")).toBeTruthy();
  });

  it("uploads to admin endpoint in admin scope", async () => {
    const user = userEvent.setup();
    renderModal({ scope: "admin" });
    pickFile(2, makeFile("sample.fasta"));

    await user.click(submitButton());
    await waitFor(() =>
      expect(mocks.uploadWithProgress).toHaveBeenCalledTimes(1),
    );
    expect(mocks.uploadWithProgress.mock.calls[0][0]).toBe(
      "https://api.test/admin/samples/sample-1/upload",
    );
  });
});
