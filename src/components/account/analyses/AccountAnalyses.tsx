"use client";

import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { Eye, Trash2, Search, Download, X } from "lucide-react";
import {
  useUrlQueryState,
  parsePositiveInt,
  buildReturnToHref,
} from "@/hooks/useUrlQueryState";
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

const ALL_TYPE = "__all__";
const ALL_STATUS = "__all__";

const AccountAnalyses = () => {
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

  const {
    values: params,
    setParams,
    resetParams,
    queryString,
  } = useUrlQueryState({
    q: "",
    type: "",
    status: "",
    page: "1",
  });
  const page = parsePositiveInt(params.page);
  const [prevQ, setPrevQ] = useState(params.q);
  const [searchInput, setSearchInput] = useState(params.q);
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (params.q !== prevQ) {
    setPrevQ(params.q);
    setSearchInput(params.q);
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleFilterChange = (value: string) => {
    setSearchInput(value);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setParams({ q: value, page: "1" });
      setRowSelection({});
    }, 300);
  };

  const {
    data: paged,
    isLoading: loadingAnalyses,
    isFetching: fetchingAnalyses,
    error: analysesError,
    refetch: refetchAnalyses,
  } = useGetAnalysesQuery(
    { originCode: params.q, type: params.type, status: params.status, page },
    { pollingInterval: 15000 },
  );
  const data = useMemo(() => paged?.data ?? [], [paged]);
  const totalPages = paged?.total_pages ?? 1;

  const [deleteAnalysis, { isLoading: deleting, error: deleteError }] =
    useDeleteAnalysisMutation();

  const { data: enumOptions } = useGetEnumSelectOptionsQuery(lang);
  const analysisTypeOptions = [
    { label: dict.filterAll, value: ALL_TYPE },
    ...(enumOptions?.analysis_types ?? []),
  ];
  const analysisStatusOptions = [
    { label: dict.filterAll, value: ALL_STATUS },
    ...(enumOptions?.analysis_statuses ?? []),
  ];

  const activeFilterCount = [
    Boolean(searchInput || params.q),
    Boolean(params.type),
    Boolean(params.status),
  ].filter(Boolean).length;
  const hasActiveFilters = activeFilterCount > 0;

  const handleClearSearch = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setSearchInput("");
    setParams({ q: "", page: "1" });
    setRowSelection({});
  };

  const handleClearFilters = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setSearchInput("");
    resetParams();
    setRowSelection({});
  };

  const handleDelete = async () => {
    try {
      await deleteAnalysis(modal.analysis?.id ?? "").unwrap();
      if (data.length === 1 && page > 1) {
        setParams({ page: String(page - 1) });
      }
      closeModal();
    } catch {}
  };

  const hasRunning = data.some((a) => a.status.toLowerCase() === "running");

  const returnToHref = queryString
    ? buildReturnToHref("/account/analysis", queryString)
    : "";

  const getDetailHref = useCallback(
    (analysis: AnalysisResponse) =>
      returnToHref
        ? `/account/analysis/${analysis.id}?returnTo=${encodeURIComponent(returnToHref)}`
        : `/account/analysis/${analysis.id}`,
    [returnToHref],
  );

  const columns = useMemo(
    () =>
      createAnalysisColumns({
        analysisDict: dict,
        analysisTypeDict,
        lang,
        hasRunning,
        actionsHeader: dict.actions,
        getDetailHref,
        renderActions: (analysis) => (
          <div className="flex items-center gap-1.5">
            <IconButton
              variant="primary"
              label={dict.view}
              icon={<Eye size={18} />}
              href={getDetailHref(analysis)}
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
    [dict, lang, getDetailHref, analysisTypeDict, hasRunning],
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
            value={searchInput}
            placeholder={dict.search}
            className={`${input_class} pl-9 ${searchInput ? "pr-9" : ""}`}
            onChange={(e) => handleFilterChange(e.target.value)}
          />
          {searchInput && (
            <button
              type="button"
              onClick={handleClearSearch}
              aria-label={`Clear ${dict.search}`}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cabgen-200"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <div className="sm:w-48 sm:flex-none">
          <SmartSelect
            value={params.type}
            onChange={(value) => {
              setParams({
                type: value === ALL_TYPE ? "" : value,
                page: "1",
              });
              setRowSelection({});
            }}
            options={analysisTypeOptions}
            placeholder={dict.filterByType}
          />
        </div>
        <div className="sm:w-48 sm:flex-none">
          <SmartSelect
            value={params.status}
            onChange={(value) => {
              setParams({
                status: value === ALL_STATUS ? "" : value,
                page: "1",
              });
              setRowSelection({});
            }}
            options={analysisStatusOptions}
            placeholder={dict.filterByStatus}
          />
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={!hasActiveFilters}
          onClick={handleClearFilters}
          className="sm:flex-none flex items-center gap-1.5"
        >
          <X size={16} />
          {dict.clearFilters}
          {activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
        </Button>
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
        fetching={Boolean(fetchingAnalyses && !loadingAnalyses)}
        error={analysesError}
        errorTitle={Errors.loadErrorTitle}
        errorDescription={Errors.loadErrorDescription}
        retryLabel={Errors.retry}
        onRetry={refetchAnalyses}
        emptyMessage={dict.noResults}
        emptyTitle={dict.title}
        countLabel={dict.showing}
        countLabelSingular={dict.showingSg}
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
          setParams({ page: String(p) });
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
