import React from "react";
import { createColumnHelper } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import CustomLink from "@/components/common/CustomLink";
import { formatLocalDate, formatDuration } from "@/utils/formatters";
import type { AnalysisResponse } from "@/redux/services/analyses/analysesService";

const columnHelper = createColumnHelper<AnalysisResponse>();

interface AnalysisColumnsConfig {
  analysisDict: {
    sample: string;
    type: string;
    status: string;
    step: string;
    startedAt: string;
    totalTime: string;
    identifiedSpecies: string;
    statusValues: Record<string, string>;
  };
  analysisTypeDict: Record<string, string>;
  lang: string;
  hasRunning: boolean;
  actionsHeader: string;
  userHeader?: string;
  getDetailHref?: (analysis: AnalysisResponse) => string;
  renderActions: (analysis: AnalysisResponse) => React.ReactNode;
}

export const createAnalysisColumns = ({
  analysisDict,
  analysisTypeDict,
  lang,
  hasRunning,
  actionsHeader,
  userHeader,
  getDetailHref,
  renderActions,
}: AnalysisColumnsConfig) => [
  columnHelper.accessor("sample", {
    header: analysisDict.sample,
    size: 130,
    cell: (info) => {
      const value = info.getValue();
      if (getDetailHref && value) {
        return (
          <CustomLink
            href={getDetailHref(info.row.original)}
            title={value}
            className="line-clamp-2 sm:truncate sm:block font-medium text-foreground hover:text-cabgen-200 hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cabgen-200 rounded"
          >
            {value}
          </CustomLink>
        );
      }
      return (
        <span
          title={value}
          className="line-clamp-2 sm:truncate sm:block"
        >
          {value || "-"}
        </span>
      );
    },
  }),
  ...(userHeader
    ? [
        columnHelper.accessor("user", {
          header: userHeader,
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
      ]
    : []),
  columnHelper.accessor("type", {
    header: analysisDict.type,
    size: 100,
    meta: { responsive: "hidden sm:table-cell" },
    cell: (info) => {
      const v = info.getValue();
      return analysisTypeDict[v.toLowerCase()] ?? v;
    },
  }),
  columnHelper.accessor("status", {
    header: analysisDict.status,
    size: 100,
    cell: (info) => {
      const v = info.getValue();
      const statusKey = v.toLowerCase();
      const label = analysisDict.statusValues[statusKey] ?? v;
      return (
        <Badge variant={statusKey as "pending" | "running" | "done" | "failed"}>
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
    cell: (info) => formatLocalDate(info.getValue(), lang),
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
    header: actionsHeader,
    size: 90,
    cell: (info) => renderActions(info.row.original),
  }),
];
