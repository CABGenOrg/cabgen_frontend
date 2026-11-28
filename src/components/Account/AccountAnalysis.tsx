"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { Eye, Trash2, Search, Download } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { createColumnHelper } from "@tanstack/react-table";
import PageHeader from "@/components/General/PageHeader";
import DataTable from "@/components/General/DataTable";
import DeleteConfirmModal from "@/components/General/DeleteConfirmModal";
import IconButton from "@/components/General/IconButton";
import { label_class, input_class } from "@/styles/tailwind_classes";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import Message from "@/components/General/Message";
import Loading from "@/components/General/Loading";
import LoadingButton from "@/components/General/LoadingButton";
import { SmartSelect } from "@/components/General/SmartSelect";
import { MultiSelect } from "@/components/General/MultiSelect";
import { saveBlob } from "@/utils/downloadFile";
import { toast } from "@/hooks/use-toast";
import {
  Form,
  FormItem,
  FormLabel,
  FormMessage,
  FormControl,
  FormField,
} from "@/components/ui/form";
import {
  useGetAnalysesQuery,
  useDownloadBatchAnalysisTSVsMutation,
  useDeleteAnalysisMutation,
  useCreateAnalysesBatchMutation,
} from "@/redux/services/analyses/analysesService";
import type { AnalysisResponse } from "@/redux/services/analyses/analysesService";
import { useGetEnumSelectOptionsQuery } from "@/redux/services/select_options/selectOptionsService";
import { useGetSamplesQuery } from "@/redux/services/samples/samplesService";
import type { SampleResponse } from "@/redux/services/samples/samplesService";
import Modal from "@/components/General/Modal";

const columnHelper = createColumnHelper<AnalysisResponse>();

const formatDate = (value: Date | string | undefined, lang: string) => {
  if (!value) return "-";
  const d = value instanceof Date ? value : new Date(value);
  return isNaN(d.getTime())
    ? "-"
    : d.toLocaleDateString(lang, { timeZone: "UTC" });
};

const formatDuration = (
  startedAt: Date | string | null | undefined,
  finishedAt: Date | string | null | undefined,
): string => {
  if (!startedAt) return "-";
  const start = new Date(startedAt);
  const end = finishedAt ? new Date(finishedAt) : new Date();
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return "-";
  const mins = Math.max(
    0,
    Math.round((end.getTime() - start.getTime()) / 60000),
  );
  if (mins === 0) return "< 1 min";
  return `${mins} min`;
};

type CreateFormData = {
  type: string;
  sample_ids: string[];
};

const AccountAnalysis = () => {
  const router = useRouter();
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict, Errors },
  } = getTranslateClient(lang);
  const dict = AccountDict.analyses;
  const analysisTypeDict = AccountDict.option.analysis_type;

  const [modal, setModal] = useState<{
    type: "add" | "delete" | null;
    analysis?: AnalysisResponse;
  }>({ type: null });
  const closeModal = () => setModal({ type: null });

  const [filters, setFilters] = useState<{ originCode: string; type: string }>({
    originCode: "",
    type: "",
  });
  const [page, setPage] = useState(1);
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const handleFilterChange = (key: string, value: string) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setFilters((f) => ({ ...f, [key]: value }));
      setPage(1);
      setRowSelection({});
    }, 300);
  };

  const {
    data: paged,
    isLoading: loadingAnalyses,
    error: analysesError,
    refetch: refetchAnalyses,
  } = useGetAnalysesQuery({ ...filters, page }, { pollingInterval: 15000 });
  const data = useMemo(() => paged?.data ?? [], [paged]);
  const totalPages = paged?.total_pages ?? 1;

  useEffect(() => {
    if (!loadingAnalyses && data.length === 0 && page > totalPages)
      setPage(Math.max(1, totalPages));
  }, [loadingAnalyses, data.length, page, totalPages]);

  const [deleteAnalysis, { isLoading: deleting, error: deleteError }] =
    useDeleteAnalysisMutation();
  const [createAnalysesBatch, { isLoading: creating, error: createError }] =
    useCreateAnalysesBatchMutation();

  const { data: enumOptions, isLoading: loadingEnums } =
    useGetEnumSelectOptionsQuery(lang);
  const { data: samplesPaged, isLoading: loadingSamples } =
    useGetSamplesQuery({
      input: "",
      lang,
    });
  const samples = samplesPaged?.data;

  const createSchema = useMemo(
    () =>
      z.object({
        type: z.string().min(1, dict.validation.required),
        sample_ids: z
          .array(z.string().min(1))
          .min(1, dict.validation.required),
      }),
    [dict.validation.required],
  );

  const form = useForm<CreateFormData>({
    resolver: zodResolver(createSchema),
    defaultValues: { type: "", sample_ids: [] },
  });

  const analysisTypeOptions = enumOptions?.analysis_types ?? [];
  const sampleOptions = useMemo(
    () =>
      (samples ?? [])
        .map((s: SampleResponse) => ({
          value: s.id,
          label: s.origin_code,
        }))
        .sort((a, b) =>
          a.label.localeCompare(b.label, undefined, { sensitivity: "base" }),
        ),
    [samples],
  );

  const onSubmit: SubmitHandler<CreateFormData> = async (data) => {
    try {
      await createAnalysesBatch(data).unwrap();
      form.reset();
      closeModal();
    } catch {}
  };

  const handleDelete = async () => {
    try {
      await deleteAnalysis(modal.analysis?.id ?? "").unwrap();
      closeModal();
    } catch {}
  };

  const hasRunning = data.some((a) => a.status.toLowerCase() === "running");

  const columns = useMemo(
    () => [
      columnHelper.accessor("sample", {
        header: dict.sample,
        size: 130,
        cell: (info) => (
          <span
            title={info.getValue()}
            className="line-clamp-2 sm:truncate sm:block"
          >
            {info.getValue() || "-"}
          </span>
        ),
      }),
      columnHelper.accessor("type", {
        header: dict.type,
        size: 100,
        meta: { responsive: "hidden sm:table-cell" },
        cell: (info) => {
          const v = info.getValue();
          const typeKey = v.toLowerCase();
          return (analysisTypeDict as Record<string, string>)[typeKey] ?? v;
        },
      }),
      columnHelper.accessor("status", {
        header: dict.status,
        size: 100,
        cell: (info) => {
          const v = info.getValue();
          const statusKey = v.toLowerCase();
          const label =
            (dict.statusValues as Record<string, string>)[statusKey] ?? v;
          return (
            <Badge
              variant={statusKey as "pending" | "running" | "done" | "failed"}
            >
              {label}
            </Badge>
          );
        },
      }),
      ...(hasRunning
        ? [
            columnHelper.accessor("step", {
              header: dict.step,
              size: 100,
              cell: (info) => {
                const status = info.row.original.status;
                return status.toLowerCase() === "running"
                  ? info.getValue() || "-"
                  : "-";
              },
            }),
          ]
        : []),
      columnHelper.accessor("started_at", {
        header: dict.startedAt,
        size: 90,
        meta: { responsive: "hidden sm:table-cell" },
        cell: (info) => formatDate(info.getValue(), lang),
      }),
      columnHelper.accessor(
        (row) => {
          if (!row.started_at) return -1;
          const start = new Date(row.started_at).getTime();
          if (isNaN(start)) return -1;
          const end = row.finished_at
            ? new Date(row.finished_at).getTime()
            : Date.now();
          return end - start;
        },
        {
          id: "totalTime",
          header: dict.totalTime,
          size: 90,
          meta: { responsive: "hidden sm:table-cell" },
          cell: (info) =>
            formatDuration(
              info.row.original.started_at,
              info.row.original.finished_at,
            ),
        },
      ),
      columnHelper.accessor((row) => row.metrics?.primary_species, {
        id: "identifiedSpecies",
        header: dict.identifiedSpecies,
        size: 130,
        meta: { responsive: "hidden 2xl:table-cell" },
        cell: (info) => (
          <span
            title={info.getValue() || ""}
            className="line-clamp-2 sm:truncate sm:block"
          >
            {info.getValue() || "-"}
          </span>
        ),
      }),
      columnHelper.display({
        id: "actions",
        header: dict.actions,
        size: 90,
        cell: (info) => (
          <div className="flex items-center gap-1.5">
            <IconButton
              variant="primary"
              label={dict.view}
              icon={<Eye size={18} />}
              onClick={() =>
                router.push(`/account/analysis/${info.row.original.id}`)
              }
            />
            <IconButton
              variant="danger"
              label={dict.delete}
              icon={<Trash2 size={18} />}
              onClick={() =>
                setModal({
                  type: "delete",
                  analysis: info.row.original,
                })
              }
            />
          </div>
        ),
      }),
    ],
    [dict, lang, router, analysisTypeDict, hasRunning],
  );

  const isBusy = deleting || creating || loadingEnums || loadingSamples;

  const [
    downloadBatchAnalysisTSVs,
    { isLoading: downloading },
  ] = useDownloadBatchAnalysisTSVsMutation();

  const selectedIds = useMemo(
    () =>
      Object.keys(rowSelection)
        .filter((k) => rowSelection[k])
        .map((idx) => data[Number(idx)]?.id)
        .filter(Boolean) as string[],
    [rowSelection, data],
  );

  const handleDownloadTsv = async () => {
    if (!selectedIds.length || downloading) return;
    try {
      const blob = await downloadBatchAnalysisTSVs({ ids: selectedIds }).unwrap();
      saveBlob(blob, `analyses-${new Date().toISOString().slice(0, 10)}.tsv`);
    } catch {
      toast({ description: Errors.downloadError, variant: "destructive" });
    }
  };

  return (
    <div className="w-full">
      <PageHeader
        icon={<Search size={24} />}
        title={dict.title}
        actionLabel={dict.newAnalysis}
        onAction={() => setModal({ type: "add" })}
      />

      <div className="flex flex-col sm:flex-row flex-wrap gap-3 mb-4">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            size={16}
          />
          <input
            type="text"
            placeholder={dict.search}
            className={`${input_class} pl-9`}
            onChange={(e) => handleFilterChange("originCode", e.target.value)}
          />
        </div>
        <div className="sm:w-48 sm:flex-none">
          <SmartSelect
            value={filters.type}
            onChange={(value) => {
              setFilters((f) => ({ ...f, type: value }));
              setPage(1);
              setRowSelection({});
            }}
            options={analysisTypeOptions}
            placeholder={dict.filterByType}
          />
        </div>
      </div>

      <div className="flex justify-start mb-4">
        <Button
          variant="outline"
          disabled={selectedIds.length === 0 || downloading}
          onClick={handleDownloadTsv}
          className="flex items-center gap-1.5"
        >
          <Download size={16} />
          {dict.downloadTsv}
          {selectedIds.length > 0 && ` (${selectedIds.length})`}
        </Button>
      </div>

      <DataTable
        data={data}
        columns={columns}
        loading={loadingAnalyses}
        error={analysesError}
        errorTitle={Errors.loadErrorTitle}
        errorDescription={Errors.loadErrorDescription}
        retryLabel={Errors.retry}
        onRetry={refetchAnalyses}
        emptyMessage={dict.noResults}
        emptyTitle={dict.title}
        countLabel={dict.showing}
        enableRowSelection={(row) =>
          row.original.status.toLowerCase() === "done" &&
          row.original.type.toLowerCase() !== "fastqc"
        }
        rowSelection={rowSelection}
        onRowSelectionChange={setRowSelection}
        maxSelection={50}
        page={page}
        totalPages={totalPages}
        onPageChange={(p) => {
          setPage(p);
          setRowSelection({});
        }}
      />

      {modal.type === "add" && (
        <Modal open onClose={closeModal} title={dict.createAnalysis}>
          {loadingEnums || loadingSamples ? (
            <div className="flex justify-center py-8">
              <Loading />
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <div className="grid grid-cols-1 gap-4">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={label_class}>
                          {dict.type} <span className="text-red-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <SmartSelect
                            value={field.value}
                            onChange={field.onChange}
                            options={analysisTypeOptions}
                            placeholder={dict.selectType}
                          />
                        </FormControl>
                        <FormMessage className="text-red-600" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="sample_ids"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={label_class}>
                          {dict.sample} <span className="text-red-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <MultiSelect
                            values={field.value}
                            onChange={field.onChange}
                            options={sampleOptions}
                            placeholder={dict.selectSample}
                            searchable
                          />
                        </FormControl>
                        <FormMessage className="text-red-600" />
                      </FormItem>
                    )}
                  />
                </div>

                {createError && (
                  <div className="mt-4">
                    <Message
                      msg={
                        typeof createError === "string" &&
                        createError === "internalServer"
                          ? Errors[createError]
                          : String(createError)
                      }
                      type="error"
                    />
                  </div>
                )}

                <div className="flex justify-end gap-3 mt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={closeModal}
                    disabled={isBusy}
                    className="px-6 py-2 text-base"
                  >
                    {dict.cancel}
                  </Button>
                  <LoadingButton
                    type="submit"
                    className="bg-green-600 hover:bg-green-700 rounded-lg px-6 py-2 text-base text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-2"
                    loading={creating}
                  >
                    {dict.createAnalysis}
                  </LoadingButton>
                </div>
              </form>
            </Form>
          )}
        </Modal>
      )}

      <DeleteConfirmModal
        open={modal.type === "delete"}
        onClose={closeModal}
        entityName={modal.analysis?.sample ?? ""}
        onDelete={handleDelete}
        deleting={deleting}
        error={
          typeof deleteError === "string" && deleteError === "internalServer"
            ? Errors[deleteError]
            : String(deleteError)
        }
        dict={{
          delete: dict.delete,
          cancel: dict.cancel,
          deleteConfirm: dict.deleteConfirm,
        }}
      />
    </div>
  );
};

export default AccountAnalysis;
