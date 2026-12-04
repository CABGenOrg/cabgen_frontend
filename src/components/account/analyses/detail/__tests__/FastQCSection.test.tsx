import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FastQCSection } from "../FastQCSection";

const mocks = vi.hoisted(() => ({
  fetchFastQC: vi.fn(),
  openBlob: vi.fn(),
  toast: vi.fn(),
}));

vi.mock("@/utils/downloadFile", () => ({ openBlob: mocks.openBlob }));
vi.mock("@/hooks/use-toast", () => ({ toast: mocks.toast }));

const labels = {
  title: "FastQC",
  fastqc1: "FastQC 1",
  fastqc2: "FastQC 2",
  viewError: "Erro ao acessar o arquivo. Tente novamente.",
};

const renderSection = (over: Partial<Parameters<typeof FastQCSection>[0]> = {}) =>
  render(
    <FastQCSection
      analysisId="analysis-1"
      fastqcReady
      fastqc1="runs/fastqc1.html"
      fastqc2="runs/fastqc2.html"
      fetchFastQC={mocks.fetchFastQC}
      labels={labels}
      {...over}
    />,
  );

describe("FastQCSection", () => {
  beforeEach(() => {
    mocks.fetchFastQC.mockReset();
    mocks.openBlob.mockReset();
    mocks.toast.mockReset();
    mocks.fetchFastQC.mockResolvedValue(new Blob(["report"]));
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders title", () => {
    renderSection();
    expect(screen.getByText("FastQC")).toBeTruthy();
  });

  it("shows plain labels with dash when analysis is not done", () => {
    renderSection({ fastqcReady: false });
    expect(screen.getByText("FastQC 1 —")).toBeTruthy();
    expect(screen.getByText("FastQC 2 —")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("shows plain label when file is missing", () => {
    renderSection({ fastqc2: null });
    expect(screen.getByRole("button", { name: "FastQC 1" })).toBeTruthy();
    expect(screen.getByText("FastQC 2 —")).toBeTruthy();
  });

  it("opens report via openBlob on click", async () => {
    const user = userEvent.setup();
    renderSection();

    await user.click(screen.getByRole("button", { name: "FastQC 1" }));
    expect(mocks.fetchFastQC).toHaveBeenCalledWith([
      "analysis-1",
      "fastqc1",
    ]);
    await waitFor(() => expect(mocks.openBlob).toHaveBeenCalled());
    expect(mocks.toast).not.toHaveBeenCalled();
  });

  it("toasts view error when fetch fails", async () => {
    const user = userEvent.setup();
    mocks.fetchFastQC.mockRejectedValue(new Error("boom"));
    renderSection();

    await user.click(screen.getByRole("button", { name: "FastQC 2" }));
    await waitFor(() =>
      expect(mocks.toast).toHaveBeenCalledWith({
        description: labels.viewError,
        variant: "destructive",
      }),
    );
    expect(mocks.openBlob).not.toHaveBeenCalled();
  });
});
