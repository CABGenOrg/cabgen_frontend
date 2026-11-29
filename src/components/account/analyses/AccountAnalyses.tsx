"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { Eye, Trash2, Search, Download } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/layout/PageHeader";
import DataTable from "@/components/common/DataTable";
import DeleteConfirmModal from "@/components/common/DeleteConfirmModal";
import IconButton from "@/components/common/IconButton";
import { SmartSelect } from "@/components/forms/SmartSelect";
import { input_class } from "@/styles/tailwind_classes";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import { saveBlob } from "@/utils/downloadFile";
import { formatApiError } from "@/utils/formatApiError";
import { toast } from "@/hooks/use-toast";
import {
  useGetAnalysesQuery,
  useDownloadBatchAnalysisTSVsMutation,
  useDeleteAnalysisMutation,
  type AnalysisResponse,
} from "@/redux/services/analyses/analysesService";
import { useGetEnumSelectOptionsQuery } from "@/redux/services/select_options/selectOptionsService";
import { createAnalysisColumns } from "./analysisColumns";
import CreateAnalysisModal from "./CreateAnalysisModal";

const AccountAnalyses = () => {
  const router = useRouter();
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict, Errors },
  } = getTranslateClient(lang);
  const dict = AccountDict.analyses;
  const analysisTypeDict = AccountDict.option
    .analysis_type as Record<string, string>;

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

  const { data: enumOptions } = useGetEnumSelectOptionsQuery(lang);
  const analysisTypeOptions = enumOptions?.analysis_types ?? [];

  const handleDelete = async () => {
    try {
      await deleteAnalysis(modal.analysis?.id ?? "").unwrap();
      closeModal();
    } catch {}
  };

  const hasRunning = data.some((a) => a.status.toLowerCase() === "running");

  const columns = useMemo(
    () =>
      createAnalysisColumns({
        analysisDict: dict,
        analysisTypeDict,
        lang,
        hasRunning,
        actionsHeader: dict.actions,
        renderActions: (analysis) => (
          <div className="flex items-center gap-1.5">
            <IconButton
              variant="primary"
              label={dict.view}
              icon={<Eye size={18} />}
              onClick={() => router.push(`/account/analysis/${analysis.id}`)}
            />
            <IconButton
              variant="danger"
              label={dict.delete}
              icon={<Trash2 size={18} />}
              onClick={() => setModal({ type: "delete", analysis })}
            />
          </div>
        ),
      }),
    [dict, lang, router, analysisTypeDict, hasRunning],
  );

  const [downloadBatchAnalysisTSVs, { isLoading: downloading }] =
    useDownloadBatchAnalysisTSVsMutation();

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
      const blob = await downloadBatchAnalysisTSVs({
        ids: selectedIds,
      }).unwrap();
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
        <CreateAnalysisModal
          open
          onClose={closeModal}
          lang={lang}
          dict={dict}
          errorsDict={Errors}
        />
      )}

      <DeleteConfirmModal
        open={modal.type === "delete"}
        onClose={closeModal}
        entityName={modal.analysis?.sample ?? ""}
        onDelete={handleDelete}
        deleting={deleting}
        error={formatApiError(deleteError, Errors)}
        dict={{
          delete: dict.delete,
          cancel: dict.cancel,
          deleteConfirm: dict.deleteConfirm,
        }}
      />
    </div>
  );
};

export default AccountAnalyses;
