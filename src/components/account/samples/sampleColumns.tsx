import React from "react";
import { createColumnHelper } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import type { SampleResponse } from "@/redux/services/samples/samplesService";

const columnHelper = createColumnHelper<SampleResponse>();

interface SampleColumnsConfig {
  seqDict: {
    originCode: string;
    microorganism: string;
    origin: string;
    sampleSource: string;
    fastq1: string;
    fastq2: string;
    fasta: string;
  };
  activeValues: { yes: string; no: string };
  networkHeader: string;
  actionsHeader: string;
  userHeader?: string;
  renderActions: (sample: SampleResponse) => React.ReactNode;
}

const renderTruncatedCell = (value: string | undefined, fileNameOnly = false) => {
  const raw = value || "";
  const display = fileNameOnly ? raw.split("/").pop() || "-" : raw || "-";
  return (
    <span title={raw} className="line-clamp-2 sm:truncate sm:block">
      {display}
    </span>
  );
};

export const createSampleColumns = ({
  seqDict,
  activeValues,
  networkHeader,
  actionsHeader,
  userHeader,
  renderActions,
}: SampleColumnsConfig) => [
  columnHelper.accessor("origin_code", {
    header: seqDict.originCode,
    size: 110,
    cell: (info) => renderTruncatedCell(info.getValue()),
  }),
  columnHelper.accessor("in_network", {
    header: networkHeader,
    size: 85,
    meta: { responsive: "hidden sm:table-cell" },
    cell: (info) => {
      const inNetwork = info.getValue();
      return (
        <Badge variant={inNetwork ? "done" : "failed"}>
          {inNetwork ? activeValues.yes : activeValues.no}
        </Badge>
      );
    },
  }),
  ...(userHeader
    ? [
        columnHelper.accessor("user", {
          header: userHeader,
          size: 120,
          cell: (info) => renderTruncatedCell(info.getValue()),
        }),
      ]
    : []),
  columnHelper.accessor("microorganism", {
    header: seqDict.microorganism,
    size: 130,
    meta: { responsive: "hidden sm:table-cell" },
    cell: (info) => renderTruncatedCell(info.getValue()),
  }),
  columnHelper.accessor("origin", {
    header: seqDict.origin,
    size: 100,
    meta: { responsive: "hidden md:table-cell" },
    cell: (info) => renderTruncatedCell(info.getValue()),
  }),
  columnHelper.accessor("sample_source", {
    header: seqDict.sampleSource,
    size: 100,
    meta: { responsive: "hidden md:table-cell" },
    cell: (info) => renderTruncatedCell(info.getValue()),
  }),
  columnHelper.accessor("fastq1", {
    header: seqDict.fastq1,
    size: 85,
    meta: { responsive: "hidden 2xl:table-cell" },
    cell: (info) => renderTruncatedCell(info.getValue(), true),
  }),
  columnHelper.accessor("fastq2", {
    header: seqDict.fastq2,
    size: 85,
    meta: { responsive: "hidden 2xl:table-cell" },
    cell: (info) => renderTruncatedCell(info.getValue(), true),
  }),
  columnHelper.accessor("fasta", {
    header: seqDict.fasta,
    size: 85,
    meta: { responsive: "hidden 2xl:table-cell" },
    cell: (info) => renderTruncatedCell(info.getValue(), true),
  }),
  columnHelper.display({
    id: "actions",
    header: actionsHeader,
    size: 100,
    cell: (info) => renderActions(info.row.original),
  }),
];
