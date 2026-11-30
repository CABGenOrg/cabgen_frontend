"use client";

import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { section_btn, label_class } from "@/styles/tailwind_classes";
import Message from "@/components/common/Message";
import Modal from "@/components/common/Modal";
import { useApiUrl } from "@/providers/StoreProvider";
import handleError from "@/utils/handleError";
import { formatApiError } from "@/utils/formatApiError";
import { ensureGzipped, uploadWithProgress } from "@/utils/uploadFile";
import { apiSlice } from "@/redux/api/apiSlice";
import { SAMPLES_ENDPOINTS } from "@/redux/services/samples/samplesEndpoints";
import { ADMIN_ENDPOINTS } from "@/redux/services/admin/adminEndpoints";
import type { SampleResponse } from "@/redux/services/samples/samplesService";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";

interface SampleUploadModalProps {
  open: boolean;
  onClose: () => void;
  scope: "user" | "admin";
  sample: SampleResponse | null;
  errorsDict: Record<string, string>;
}

const SampleUploadModal: React.FC<SampleUploadModalProps> = ({
  open,
  onClose,
  scope,
  sample,
  errorsDict,
}) => {
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict },
  } = getTranslateClient(lang);
  const dict = AccountDict.sequences;
  const dispatch = useDispatch();
  const apiUrl = useApiUrl();

  const [files, setFiles] = useState<{
    fastq1: File | null;
    fastq2: File | null;
    fasta: File | null;
  }>({
    fastq1: null,
    fastq2: null,
    fasta: null,
  });

  const [phase, setPhase] = useState<"idle" | "compressing" | "uploading">(
    "idle",
  );
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = (files.fastq1 && files.fastq2) || files.fasta;
  const isBusy = phase !== "idle";

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sample || !canSubmit || isBusy) return;
    setError(null);

    try {
      const formData = new FormData();

      if (files.fastq1 && files.fastq2) {
        setPhase("compressing");
        const [fq1, fq2] = await Promise.all([
          ensureGzipped(files.fastq1),
          ensureGzipped(files.fastq2),
        ]);
        formData.append("fastq1", fq1);
        formData.append("fastq2", fq2);
      }

      if (files.fasta) {
        formData.append("fasta", files.fasta);
      }

      setPhase("uploading");
      setProgress(0);
      const endpoint =
        scope === "admin" ? ADMIN_ENDPOINTS.SAMPLES : SAMPLES_ENDPOINTS.DEFAULT;
      await uploadWithProgress(
        `${apiUrl}${endpoint}/${sample.id}/upload`,
        lang,
        formData,
        setProgress,
      );

      dispatch(
        apiSlice.util.invalidateTags([
          { type: "Samples", id: sample.id },
          "Samples",
        ]),
      );
      setFiles({ fastq1: null, fastq2: null, fasta: null });
      onClose();
    } catch (err) {
      setError(handleError(err));
    } finally {
      setPhase("idle");
    }
  };

  const fileInput = (key: keyof typeof files, label: string) => (
    <div className="flex flex-col gap-2">
      <span className={label_class}>{label}</span>
      <label
        className={`
          flex items-center justify-between gap-3 px-4 py-3 rounded-md border-2 border-dashed cursor-pointer
          transition-colors
          ${isBusy ? "opacity-50 pointer-events-none" : ""}
          ${
            files[key]
              ? "border-cabgen-200 bg-cabgen-200/5"
              : "border-border hover:border-cabgen-300 bg-muted/50"
          }
        `}
      >
        <span
          className={`text-sm truncate ${files[key] ? "text-foreground font-medium" : "text-muted-foreground"}`}
        >
          {files[key]?.name ??
            (key === "fasta" ? ".fasta" : ".fastq|.fastq.gz")}
        </span>
        <span className="text-xs shrink-0 px-2 py-1 rounded bg-card border border-border text-muted-foreground">
          {files[key]
            ? `${(files[key]!.size / 1024).toFixed(0)} KB`
            : dict.selectPlaceholder}
        </span>
        <input
          type="file"
          disabled={isBusy}
          onChange={(e) =>
            setFiles((p) => ({ ...p, [key]: e.target.files?.[0] ?? null }))
          }
          className="hidden"
        />
      </label>
    </div>
  );

  const errorMessage = error ? formatApiError(error, errorsDict) : undefined;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`${dict.uploadSequences} - ${sample?.origin_code ?? ""}`}
    >
      <form onSubmit={onSubmit}>
        <div className="flex flex-col gap-5">
          {fileInput("fastq1", dict.fastq1)}
          {fileInput("fastq2", dict.fastq2)}
          {fileInput("fasta", dict.fasta)}
        </div>

        {phase === "compressing" && (
          <p className="mt-4 text-sm text-muted-foreground">
            {dict.compressing}
          </p>
        )}

        {phase === "uploading" && (
          <div className="mt-4">
            <div className="flex justify-between text-sm text-muted-foreground mb-1">
              <span>{dict.uploading}</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-cabgen-200 transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex justify-end gap-3 mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isBusy}
            className="px-6 py-2 text-base"
          >
            {dict.cancel}
          </Button>
          <button
            type="submit"
            className={`${section_btn} flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed`}
            disabled={!canSubmit || isBusy}
          >
            {isBusy && <Loader2 size={16} className="animate-spin" />}
            {dict.upload}
          </button>
        </div>

        {errorMessage && (
          <div className="mt-4">
            <Message msg={errorMessage} type="error" />
          </div>
        )}
      </form>
    </Modal>
  );
};

export default SampleUploadModal;
