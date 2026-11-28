"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { Search, Eye, Pencil, Trash2, Download } from "lucide-react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createColumnHelper } from "@tanstack/react-table";
import PageHeader from "@/components/General/PageHeader";
import DataTable from "@/components/General/DataTable";
import DeleteConfirmModal from "@/components/General/DeleteConfirmModal";
import IconButton from "@/components/General/IconButton";
import { SmartSelect } from "@/components/General/SmartSelect";
import { saveBlob } from "@/utils/downloadFile";
import { toast } from "@/hooks/use-toast";
import { ADMIN_ENDPOINTS } from "@/redux/services/admin/adminEndpoints";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import {
  useGetAdminAnalysesQuery,
  useGetUsernamesQuery,
  useDownloadAdminBatchAnalysisTSVsMutation,
  useDownloadAdminDashboardTSVsMutation,
  useDeleteAdminAnalysisMutation,
} from "@/redux/services/admin/adminAnalysesService";
import type { AnalysisResponse } from "@/redux/services/analyses/analysesService";
import { useGetEnumSelectOptionsQuery } from "@/redux/services/select_options/selectOptionsService";
import { input_class } from "@/styles/tailwind_classes";
import AdminAnalysisModal from "./AdminAnalysisModal";

const columnHelper = createColumnHelper<AnalysisResponse>();

const ALL_USERNAME = "__all__";

const formatDate = (value: Date | string | null | undefined, lang: string) => {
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

const AdminAnalyses = () => {
  const router = useRouter();
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict, Errors },
  } = getTranslateClient(lang);
  const adminDict = AccountDict.admin;
  const analysisDict = AccountDict.analyses;
  const analysisTypeDict = AccountDict.option.analysis_type;

  const [modal, setModal] = useState<{
    type: "add" | "edit" | "delete" | null;
    analysis?: AnalysisResponse;
  }>({ type: null });
  const closeModal = () => setModal({ type: null });

  const [filters, setFilters] = useState<{
    originCode: string;
    type: string;
    username: string;
  }>({ originCode: "", type: "", username: "" });
  const [page, setPage] = useState(1);
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  const resetPaging = () => {
    setPage(1);
    setRowSelection({});
  };
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const handleFilterChange = (key: string, value: string) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setFilters((f) => ({ ...f, [key]: value }));
      resetPaging();
    }, 300);
  };

  const { data: enumOptions, isLoading: loadingEnums } =
    useGetEnumSelectOptionsQuery(lang);
  const analysisTypeOptions = enumOptions?.analysis_types ?? [];

  const {
    data: paged,
    isLoading: loadingAnalyses,
    error: analysesError,
    refetch: refetchAnalyses,
  } = useGetAdminAnalysesQuery({ ...filters, page }, { pollingInterval: 15000 });
  const data = useMemo(() => paged?.data ?? [], [paged]);
  const totalPages = paged?.total_pages ?? 1;

  useEffect(() => {
    if (!loadingAnalyses && data.length === 0 && page > totalPages)
      setPage(Math.max(1, totalPages));
  }, [loadingAnalyses, data.length, page, totalPages]);

  const { data: userSelectOptions } = useGetUsernamesQuery();
  const usernameOptions = [
    { label: analysisDict.filterAll, value: ALL_USERNAME },
    ...(userSelectOptions ?? []),
  ];
  const [deleteAnalysis, { isLoading: deleting, error: deleteError }] =
    useDeleteAdminAnalysisMutation();

  const handleDelete = async () => {
    try {
      await deleteAnalysis(modal.analysis?.id ?? "").unwrap();
      closeModal();
    } catch {}
  };

  const hasRunning = data.some((a) => a.status.toLowerCase() === "running");

  const [
    downloadAdminBatchAnalysisTSVs,
    { isLoading: downloading },
  ] = useDownloadAdminBatchAnalysisTSVsMutation();
  const [
    downloadAdminDashboardTSVs,
    { isLoading: downloadingDashboard },
  ] = useDownloadAdminDashboardTSVsMutation();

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
      const blob = await downloadAdminBatchAnalysisTSVs({
        ids: selectedIds,
      }).unwrap();
      saveBlob(blob, `analyses-${new Date().toISOString().slice(0, 10)}.tsv`);
    } catch {
      toast({ description: Errors.downloadError, variant: "destructive" });
    }
  };

  const handleDownloadDashboardTsv = async () => {
    if (downloadingDashboard) return;
    try {
      const blob = await downloadAdminDashboardTSVs().unwrap();
      saveBlob(
        blob,
        `cabgen_dashboard_${new Date().toISOString().slice(0, 10)}.tsv`,
      );
    } catch {
      toast({ description: Errors.downloadError, variant: "destructive" });
    }
  };

  const columns = useMemo(
    () => [
      columnHelper.accessor("sample", {
        header: analysisDict.sample,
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
      columnHelper.accessor("user", {
        header: adminDict.user,
        size: 120,
        cell: (info) => (
          <span
            title={info.getValue() || ""}
            className="line-clamp-2 sm:truncate sm:block"
          >
            {info.getValue() || "-"}
          </span>
        ),
      }),
      columnHelper.accessor("type", {
        header: analysisDict.type,
        size: 100,
        meta: { responsive: "hidden sm:table-cell" },
        cell: (info) => {
          const v = info.getValue();
          const typeKey = v.toLowerCase();
          return (analysisTypeDict as Record<string, string>)[typeKey] ?? v;
        },
      }),
      columnHelper.accessor("status", {
        header: analysisDict.status,
        size: 100,
        cell: (info) => {
          const v = info.getValue();
          const statusKey = v.toLowerCase();
          const label =
            (analysisDict.statusValues as Record<string, string>)[statusKey] ??
            v;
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
              header: analysisDict.step,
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
        header: analysisDict.startedAt,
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
          header: analysisDict.totalTime,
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
        header: analysisDict.identifiedSpecies,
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
        header: adminDict.actions,
        size: 90,
        cell: (info) => (
          <div className="flex items-center gap-1.5">
            <IconButton
              variant="primary"
              label={analysisDict.view}
              icon={<Eye size={18} />}
              onClick={() =>
                router.push(`/account/analysis/${info.row.original.id}?from=admin`)
              }
            />
            <IconButton
              label={adminDict.edit}
              icon={<Pencil size={18} />}
              onClick={() =>
                setModal({ type: "edit", analysis: info.row.original })
              }
            />
            <IconButton
              variant="danger"
              label={adminDict.delete}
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
    [adminDict, analysisDict, analysisTypeDict, lang, router, hasRunning],
  );

  return (
    <div className="w-full">
      <PageHeader
        icon={<Search size={24} />}
        title={adminDict.allAnalyses}
        actionLabel={analysisDict.newAnalysis}
        onAction={() => setModal({ type: "add" })}
      />

      <div className="flex flex-col sm:flex-row flex-wrap gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
          <input
            type="text"
            placeholder={analysisDict.filterBySample}
            className={`${input_class} pl-9`}
            onChange={(e) => handleFilterChange("originCode", e.target.value)}
          />
        </div>
        <div className="sm:w-48 sm:flex-none">
          <SmartSelect
            value={filters.type}
            onChange={(value) => {
              setFilters((f) => ({ ...f, type: value }));
              resetPaging();
            }}
            options={analysisTypeOptions}
            placeholder={analysisDict.filterByType}
          />
        </div>
        <div className="sm:w-48 sm:flex-none">
          <SmartSelect
            value={filters.username}
            onChange={(value) => {
              setFilters((f) => ({
                ...f,
                username: value === ALL_USERNAME ? "" : value,
              }));
              resetPaging();
            }}
            options={usernameOptions}
            placeholder={analysisDict.filterByUsername}
            searchable
          />
        </div>
      </div>

      <div className="flex flex-wrap justify-start gap-3 mb-4">
        <Button
          variant="outline"
          disabled={selectedIds.length === 0 || downloading}
          onClick={handleDownloadTsv}
          className="flex items-center gap-1.5"
        >
          <Download size={16} />
          {adminDict.downloadTsv}
          {selectedIds.length > 0 && ` (${selectedIds.length})`}
        </Button>
        <Button
          variant="outline"
          disabled={downloadingDashboard}
          onClick={handleDownloadDashboardTsv}
          className="flex items-center gap-1.5"
        >
          <Download size={16} />
          {adminDict.downloadDashboardTsv}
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
        emptyMessage={adminDict.noAnalyses}
        emptyTitle={adminDict.allAnalyses}
        countLabel={adminDict.showingAnalyses}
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

      {(modal.type === "add" || modal.type === "edit") && (
        <AdminAnalysisModal
          open
          onClose={closeModal}
          initial={modal.analysis}
          errorsDict={Errors}
        />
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
          delete: adminDict.delete,
          cancel: adminDict.cancel,
          deleteConfirm: adminDict.deleteConfirm,
        }}
      />
    </div>
  );
};

export default AdminAnalyses;
