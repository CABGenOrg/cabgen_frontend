"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Search, ScrollText, X } from "lucide-react";
import { createColumnHelper } from "@tanstack/react-table";
import { useUrlQueryState } from "@/hooks/useUrlQueryState";
import PageHeader from "@/components/layout/PageHeader";
import DataTable from "@/components/common/DataTable";
import { SmartSelect } from "@/components/forms/SmartSelect";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import {
  useGetAuditQuery,
  useGetAuditSelectOptionsQuery,
  type AdminAuditResponse,
} from "@/redux/services/admin/adminAuditService";
import { input_class } from "@/styles/tailwind_classes";
import { formatDate } from "@/utils/formatters";

const columnHelper = createColumnHelper<AdminAuditResponse>();


const AdminAudit = () => {
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict, Errors },
  } = getTranslateClient(lang);
  const adminDict = AccountDict.admin;
  const auditDict = adminDict.audit;

  const {
    values: filters,
    setParams,
    resetParams,
  } = useUrlQueryState({
    source: "",
    status: "",
    date: "",
    user_id: "",
    event: "",
  });
  // Controlled values for text/date inputs so the clear button and URL sync stay visible
  const [prevFilters, setPrevFilters] = useState({
    source: filters.source,
    status: filters.status,
    date: filters.date,
  });
  const [inputs, setInputs] = useState({
    source: filters.source,
    status: filters.status,
    date: filters.date,
  });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (
    filters.source !== prevFilters.source ||
    filters.status !== prevFilters.status ||
    filters.date !== prevFilters.date
  ) {
    const synced = {
      source: filters.source,
      status: filters.status,
      date: filters.date,
    };
    setPrevFilters(synced);
    setInputs(synced);
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleFilterChange = (key: "source" | "status", value: string) => {
    setInputs((v) => ({ ...v, [key]: value }));
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setParams({ [key]: value });
    }, 300);
  };

  const clearFilters = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setInputs({ source: "", status: "", date: "" });
    resetParams();
  };

  const clearSingleTextFilter = (key: "source" | "status") => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setInputs((v) => ({ ...v, [key]: "" }));
    setParams({ [key]: "" });
  };

  const activeFilterCount = [
    Boolean(inputs.source || filters.source),
    Boolean(inputs.status || filters.status),
    Boolean(inputs.date || filters.date),
    Boolean(filters.user_id),
    Boolean(filters.event),
  ].filter(Boolean).length;

  const {
    data = [],
    isLoading,
    isFetching,
    error: auditError,
    refetch: refetchAudit,
  } = useGetAuditQuery(filters);
  const { data: options } = useGetAuditSelectOptionsQuery(lang);
  const userOptions = options?.users ?? [];
  const eventOptions = options?.events ?? [];

  const columns = useMemo(
    () => [
      columnHelper.accessor("event", {
        header: auditDict.event,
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
      columnHelper.accessor("source", {
        header: auditDict.source,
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
      columnHelper.accessor("status", {
        header: auditDict.status,
        size: 85,
        cell: (info) => info.getValue() ?? "-",
      }),
      columnHelper.accessor("username", {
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
      columnHelper.accessor("created_at", {
        header: auditDict.date,
        size: 90,
        cell: (info) => formatDate(info.getValue(), lang),
      }),
      columnHelper.accessor("metadata", {
        header: auditDict.metadata,
        size: 150,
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
    ],
    [adminDict, auditDict, lang],
  );

  return (
    <div className="w-full">
      <PageHeader icon={<ScrollText size={24} />} title={auditDict.title} />

      <div className="flex flex-col sm:flex-row flex-wrap gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
          <input
            type="text"
            value={inputs.source}
            placeholder={auditDict.filterBySource}
            className={`${input_class} pl-9 ${inputs.source ? "pr-9" : ""}`}
            onChange={(e) => handleFilterChange("source", e.target.value)}
          />
          {inputs.source && (
            <button
              type="button"
              onClick={() => clearSingleTextFilter("source")}
              aria-label={`Clear ${auditDict.filterBySource}`}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cabgen-200"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
          <input
            type="text"
            value={inputs.status}
            placeholder={auditDict.filterByStatus}
            className={`${input_class} pl-9 ${inputs.status ? "pr-9" : ""}`}
            onChange={(e) => handleFilterChange("status", e.target.value)}
          />
          {inputs.status && (
            <button
              type="button"
              onClick={() => clearSingleTextFilter("status")}
              aria-label={`Clear ${auditDict.filterByStatus}`}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cabgen-200"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <div className="sm:w-48 sm:flex-none">
          <input
            type="date"
            value={inputs.date}
            aria-label={auditDict.filterByDate}
            className={input_class}
            lang={lang}
            onChange={(e) => {
              setInputs((v) => ({ ...v, date: e.target.value }));
              setParams({ date: e.target.value });
            }}
          />
        </div>
        <div className="sm:w-48 sm:flex-none">
          <SmartSelect
            value={filters.user_id}
            onChange={(value) => setParams({ user_id: value })}
            options={userOptions}
            placeholder={auditDict.filterByUser}
            searchable
          />
        </div>
        <div className="sm:w-48 sm:flex-none">
          <SmartSelect
            value={filters.event}
            onChange={(value) => setParams({ event: value })}
            options={eventOptions}
            placeholder={auditDict.filterByEvent}
            searchable
          />
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={activeFilterCount === 0}
          onClick={clearFilters}
          className="sm:w-48 sm:flex-none flex items-center gap-1.5"
        >
          <X size={16} />
          {auditDict.clearFilters}
          {activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
        </Button>
      </div>

      <DataTable
        data={data}
        columns={columns}
        loading={isLoading}
        fetching={Boolean(isFetching && !isLoading)}
        error={auditError}
        errorTitle={Errors.loadErrorTitle}
        errorDescription={Errors.loadErrorDescription}
        retryLabel={Errors.retry}
        onRetry={refetchAudit}
        emptyMessage={auditDict.noAudit}
        emptyTitle={auditDict.title}
        countLabel={auditDict.showingAudit}
        countLabelSingular={auditDict.showingAuditSg}
      />
    </div>
  );
};

export default AdminAudit;
