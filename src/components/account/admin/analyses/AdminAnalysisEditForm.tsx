"use client";

import React, { useMemo } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import TextField from "@/components/forms/TextField";
import SelectField from "@/components/forms/SelectField";
import Message from "@/components/common/Message";
import LoadingButton from "@/components/forms/LoadingButton";
import { emptyToNull } from "@/utils/zodHelpers";
import { getChangedFields } from "@/utils/getChangedFields";
import { formatApiError } from "@/utils/formatApiError";
import {
  useUpdateAdminAnalysisMutation,
  type AdminAnalysisResponse,
  type AdminAnalysisUpdateData,
} from "@/redux/services/admin/adminAnalysesService";

const LIST_KEYS = [
  "poli_mutations",
  "other_mutations",
  "acquired_resistance",
  "vfdb",
  "plasmid",
] as const;

const STRING_KEYS = [
  "completeness",
  "contamination",
  "genome_size",
  "contigs",
  "n50",
  "primary_species",
  "secondary_species",
  "mlst",
] as const;

const listToStr = (value: string[] | undefined): string =>
  (value ?? []).join(", ");

const strToList = (
  value: string | null | undefined,
): string[] | undefined => {
  if (!value) return undefined;
  const list = value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return list.length ? list : undefined;
};

interface AdminAnalysisEditFormProps {
  initial: AdminAnalysisResponse;
  onClose: () => void;
  errorsDict: Record<string, string>;
  statusOptions: { value: string; label: string }[];
  adminDict: {
    selectPlaceholder: string;
    message: string;
    metrics: string;
    resultsZipPath: string;
    cancel: string;
    save: string;
  };
  analysisDict: {
    status: string;
    validation: { required: string };
    detail: {
      fastqc1: string;
      fastqc2: string;
      metrics: {
        coverage: string;
        completeness: string;
        contamination: string;
        genomeSize: string;
        n50: string;
        contigs: string;
        identifiedSpecies: string;
        secondarySpecies: string;
        mlst: string;
        poliMutations: string;
        otherMutations: string;
        acquiredResistance: string;
        vfdb: string;
        plasmid: string;
      };
    };
  };
}

export const AdminAnalysisEditForm: React.FC<AdminAnalysisEditFormProps> = ({
  initial,
  onClose,
  errorsDict,
  statusOptions,
  adminDict,
  analysisDict,
}) => {
  const editSchema = z.object({
    status: z.string().min(1, analysisDict.validation.required),
    error_message: emptyToNull.optional(),
    metrics: z
      .object({
        coverage: emptyToNull.optional(),
        completeness: emptyToNull.optional(),
        contamination: emptyToNull.optional(),
        genome_size: emptyToNull.optional(),
        contigs: emptyToNull.optional(),
        n50: emptyToNull.optional(),
        primary_species: emptyToNull.optional(),
        secondary_species: emptyToNull.optional(),
        mlst: emptyToNull.optional(),
        poli_mutations: emptyToNull.optional(),
        other_mutations: emptyToNull.optional(),
        acquired_resistance: emptyToNull.optional(),
        vfdb: emptyToNull.optional(),
        plasmid: emptyToNull.optional(),
      })
      .partial()
      .optional(),
    fastqc1: emptyToNull.optional(),
    fastqc2: emptyToNull.optional(),
    results_zip_path: emptyToNull.optional(),
  });

  type EditFormData = z.infer<typeof editSchema>;

  const editInitialValues = useMemo<EditFormData>(() => {
    const m = initial.metrics ?? {};
    return {
      status: initial.status?.toLowerCase() ?? "",
      error_message: initial.error_message ?? "",
      metrics: {
        coverage: m.coverage?.toString() ?? "",
        completeness: m.completeness ?? "",
        contamination: m.contamination ?? "",
        genome_size: m.genome_size ?? "",
        contigs: m.contigs ?? "",
        n50: m.n50 ?? "",
        primary_species: m.primary_species ?? "",
        secondary_species: m.secondary_species ?? "",
        mlst: m.mlst ?? "",
        poli_mutations: listToStr(m.poli_mutations),
        other_mutations: listToStr(m.other_mutations),
        acquired_resistance: listToStr(m.acquired_resistance),
        vfdb: listToStr(m.vfdb),
        plasmid: listToStr(m.plasmid),
      },
      fastqc1: initial.fastqc1 ?? "",
      fastqc2: initial.fastqc2 ?? "",
      results_zip_path: initial.results_zip_path ?? "",
    };
  }, [initial]);

  const form = useForm<EditFormData>({
    resolver: zodResolver(editSchema),
    values: editInitialValues,
  });

  const filteredStatusOptions = useMemo(() => {
    const current = initial.status?.toLowerCase() ?? "";
    if (current === "done" || current === "failed") {
      return statusOptions.filter(
        (o) => o.value === "pending" || o.value === "failed",
      );
    }
    return statusOptions.filter((o) => o.value === "failed");
  }, [initial, statusOptions]);

  const [updateAnalysis, { isLoading, error }] =
    useUpdateAdminAnalysisMutation();

  const onUpdate: SubmitHandler<EditFormData> = async (data) => {
    try {
      const changed = getChangedFields(editInitialValues, data);
      if (Object.keys(changed).length === 0) return;
      if (changed.status) {
        changed.status = changed.status.toUpperCase();
      }
      const metrics = changed.metrics as EditFormData["metrics"] | undefined;
      if (metrics) {
        const fullMetrics: Record<string, unknown> = {};
        fullMetrics.coverage = metrics.coverage
          ? Number(metrics.coverage)
          : null;
        for (const key of STRING_KEYS) {
          fullMetrics[key] = metrics[key] ?? null;
        }
        for (const key of LIST_KEYS) {
          fullMetrics[key] = strToList(metrics[key]) ?? null;
        }
        changed.metrics = Object.values(fullMetrics).some((v) => v !== null)
          ? (fullMetrics as unknown as EditFormData["metrics"])
          : (null as never);
      }
      await updateAnalysis({
        id: initial.id,
        data: changed as Partial<AdminAnalysisUpdateData>,
      }).unwrap();
      form.reset();
      onClose();
    } catch {}
  };

  const errorMessage = formatApiError(error, errorsDict);
  const mDict = analysisDict.detail.metrics;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onUpdate)}>
        <div className="grid sm:grid-cols-2 grid-cols-1 gap-x-6 gap-y-4">
          <SelectField
            name="status"
            label={analysisDict.status}
            form={form}
            options={filteredStatusOptions}
            placeholder={adminDict.selectPlaceholder}
            required
          />
          <TextField
            name="error_message"
            label={adminDict.message}
            form={form}
          />
          <p className="sm:col-span-2 text-sm font-semibold text-cabgen-600 dark:text-cabgen-300 uppercase tracking-wide border-b border-border pb-1 mt-2">
            {adminDict.metrics}
          </p>
          <TextField
            name="metrics.coverage"
            label={mDict.coverage}
            form={form}
            type="number"
          />
          <TextField
            name="metrics.completeness"
            label={mDict.completeness}
            form={form}
          />
          <TextField
            name="metrics.contamination"
            label={mDict.contamination}
            form={form}
          />
          <TextField
            name="metrics.genome_size"
            label={mDict.genomeSize}
            form={form}
          />
          <TextField name="metrics.n50" label={mDict.n50} form={form} />
          <TextField name="metrics.contigs" label={mDict.contigs} form={form} />
          <TextField
            name="metrics.primary_species"
            label={mDict.identifiedSpecies}
            form={form}
          />
          <TextField
            name="metrics.secondary_species"
            label={mDict.secondarySpecies}
            form={form}
          />
          <TextField name="metrics.mlst" label={mDict.mlst} form={form} />
          <TextField
            name="metrics.poli_mutations"
            label={mDict.poliMutations}
            form={form}
          />
          <TextField
            name="metrics.other_mutations"
            label={mDict.otherMutations}
            form={form}
          />
          <TextField
            name="metrics.acquired_resistance"
            label={mDict.acquiredResistance}
            form={form}
          />
          <TextField name="metrics.vfdb" label={mDict.vfdb} form={form} />
          <TextField name="metrics.plasmid" label={mDict.plasmid} form={form} />
          <TextField
            name="fastqc1"
            label={analysisDict.detail.fastqc1}
            form={form}
          />
          <TextField
            name="fastqc2"
            label={analysisDict.detail.fastqc2}
            form={form}
          />
          <TextField
            name="results_zip_path"
            label={adminDict.resultsZipPath}
            form={form}
          />
        </div>

        {errorMessage && (
          <div className="mt-4">
            <Message msg={errorMessage} type="error" />
          </div>
        )}

        <div className="flex justify-end gap-3 mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isLoading}
            className="px-6 py-2 text-base"
          >
            {adminDict.cancel}
          </Button>
          <LoadingButton
            type="submit"
            className="bg-green-600 hover:bg-green-700 rounded-lg px-6 py-2 text-base text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-2"
            loading={isLoading}
          >
            {adminDict.save}
          </LoadingButton>
        </div>
      </form>
    </Form>
  );
};
