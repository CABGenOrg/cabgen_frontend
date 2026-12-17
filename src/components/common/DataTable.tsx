"use client";

import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
  type RowSelectionState,
  type OnChangeFn,
  type Row,
} from "@tanstack/react-table";
import { useState, useRef, useEffect } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { TableSkeleton } from "@/components/common/Skeletons";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import Pagination from "@/components/common/Pagination";
import { Checkbox } from "@/components/ui/checkbox";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";

interface DataTableProps<TData> {
  data: TData[];
  columns: ColumnDef<TData, any>[];
  loading: boolean;
  fetching?: boolean;
  emptyMessage: string;
  countLabel: string;
  countLabelSingular?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  emptyIcon?: React.ReactNode;
  error?: unknown;
  errorTitle?: string;
  errorDescription?: string;
  retryLabel?: string;
  onRetry?: () => void;
  enableRowSelection?: boolean | ((row: Row<TData>) => boolean);
  rowSelection?: RowSelectionState;
  onRowSelectionChange?: OnChangeFn<RowSelectionState>;
  maxSelection?: number;
  page?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
}

const DataTable = <TData,>({
  data,
  columns,
  loading,
  fetching = false,
  emptyMessage,
  countLabel,
  countLabelSingular,
  emptyTitle,
  emptyDescription,
  emptyAction,
  emptyIcon,
  error,
  errorTitle,
  errorDescription,
  retryLabel,
  onRetry,
  enableRowSelection = false,
  rowSelection,
  onRowSelectionChange,
  maxSelection,
  page,
  totalPages,
  onPageChange,
}: DataTableProps<TData>) => {
  const lang = useLanguage();
  const {
    dictionary: { General },
  } = getTranslateClient(lang);
  const [sorting, setSorting] = useState<SortingState>([]);

  const defaultColumn: Partial<ColumnDef<TData, any>> = {
    cell: (info) => {
      const v = info.getValue();
      return v === null || v === undefined || v === "" ? "-" : v;
    },
  };

  const table = useReactTable({
    data,
    columns,
    defaultColumn,
    state: {
      sorting,
      ...(enableRowSelection && rowSelection ? { rowSelection } : {}),
    },
    onSortingChange: setSorting,
    onRowSelectionChange: onRowSelectionChange ?? undefined,
    enableRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const selectionFull =
    maxSelection !== undefined &&
    rowSelection !== undefined &&
    Object.keys(rowSelection).length >= maxSelection;

  const tableContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (page !== undefined && tableContainerRef.current) {
      tableContainerRef.current.scrollTop = 0;
    }
  }, [page]);
  const rows = table.getRowModel().rows;
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => tableContainerRef.current,
    estimateSize: () => 48,
    overscan: 10,
  });
  const virtualRows = rowVirtualizer.getVirtualItems();
  const totalSize = rowVirtualizer.getTotalSize();

  // Vazio/loading: table-auto preenche o header na largura toda (não há corpo
  // para alinhar). Com dados: table-fixed — px idênticos aos das rows
  // virtualizadas (tableLayout: fixed) → alinhamento por construção.
  const isEmpty = rows.length === 0;

  return (
    <div className="bg-card rounded-lg shadow-md border border-border overflow-hidden relative">
      <div
        className={`absolute top-0 inset-x-0 z-20 pointer-events-none h-0.5 transition-opacity ${
          fetching && !loading ? "bg-cabgen-300 animate-pulse opacity-100" : "opacity-0"
        }`}
        aria-hidden="true"
      />
      <div
        ref={tableContainerRef}
        className="overflow-auto max-h-[min(600px,70vh)]"
      >
        <table className={`w-full text-sm ${isEmpty ? "table-auto" : "table-fixed"}`}>
          <thead className="sticky top-0 z-10 bg-muted">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="bg-muted">
                {enableRowSelection && (
                  <th
                    className="sticky top-0 z-10 bg-muted px-2 py-2.5 sm:px-3"
                    style={{ width: 40 }}
                  >
                    <div className="flex h-6 items-center">
                      <Checkbox
                        aria-label={General.selectAll}
                        checked={
                          table.getIsAllPageRowsSelected()
                            ? true
                            : table.getIsSomePageRowsSelected()
                              ? "indeterminate"
                              : false
                        }
                        disabled={
                          selectionFull && !table.getIsAllPageRowsSelected()
                        }
                        onCheckedChange={(value) =>
                          table.toggleAllPageRowsSelected(!!value)
                        }
                      />
                    </div>
                  </th>
                )}
                {hg.headers.map((h) => {
                  const sorted = h.column.getIsSorted();
                  const canSort = h.column.getCanSort();
                  return (
                    <th
                      key={h.id}
                      aria-sort={
                        canSort
                          ? sorted === "asc"
                            ? "ascending"
                            : sorted === "desc"
                              ? "descending"
                              : "none"
                          : undefined
                      }
                      className={`sticky top-0 z-10 bg-muted px-2 py-2.5 sm:px-3 text-left font-semibold text-muted-foreground whitespace-nowrap select-none ${
                        canSort
                          ? "hover:bg-slate-200/70 dark:hover:bg-slate-700/70 hover:text-foreground transition-colors"
                          : ""
                      } ${h.column.columnDef.meta?.responsive ?? ""}`}
                      style={{ width: h.getSize() }}
                    >
                      {canSort ? (
                        <button
                          type="button"
                          onClick={h.column.getToggleSortingHandler()}
                          className="w-full inline-flex items-center gap-1 text-left font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cabgen-200 rounded"
                        >
                          {flexRender(
                            h.column.columnDef.header,
                            h.getContext(),
                          )}
                          {sorted && (
                            <span
                              className="text-cabgen-200 dark:text-cabgen-300"
                              aria-hidden="true"
                            >
                              {sorted === "asc" ? "\u2191" : "\u2193"}
                            </span>
                          )}
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          {flexRender(
                            h.column.columnDef.header,
                            h.getContext(),
                          )}
                        </span>
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody
            className={
              fetching && !loading
                ? "opacity-60 transition-opacity"
                : "transition-opacity"
            }
            style={{
              height: totalSize ? `${totalSize}px` : undefined,
              position: totalSize ? "relative" : undefined,
            }}
          >
            {loading ? (
              <TableSkeleton columns={columns.length} />
            ) : error && rows.length === 0 ? (
              <tr>
                <td colSpan={99}>
                  <ErrorState
                    title={errorTitle}
                    description={errorDescription}
                    retryLabel={retryLabel}
                    onRetry={onRetry}
                  />
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={99}>
                  <EmptyState
                    title={emptyTitle}
                    description={emptyDescription ?? emptyMessage}
                    action={emptyAction}
                    icon={emptyIcon}
                  />
                </td>
              </tr>
            ) : (
              virtualRows.map((virtualRow) => {
                const row = rows[virtualRow.index];
                return (
                  <tr
                    key={row.id}
                    data-index={virtualRow.index}
                    ref={rowVirtualizer.measureElement}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "100%",
                      transform: `translateY(${virtualRow.start}px)`,
                      display: "table",
                      tableLayout: "fixed",
                    }}
                    className={`border-b border-border odd:bg-muted/30 hover:bg-accent/50 transition-colors ${
                      row.getIsSelected() ? "bg-cabgen-100/10" : ""
                    }`}
                  >
                    {enableRowSelection && (
                      <td
                        className="px-2 py-2.5 sm:px-3"
                        style={{ width: 40 }}
                      >
                        <div className="flex h-6 items-center">
                          <Checkbox
                            aria-label={General.selectRow}
                            checked={row.getIsSelected()}
                            disabled={
                              !row.getCanSelect() ||
                              (selectionFull && !row.getIsSelected())
                            }
                            onCheckedChange={(value) => row.toggleSelected(!!value)}
                          />
                        </div>
                      </td>
                    )}
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        style={{ width: cell.column.getSize() }}
                        className={`px-2 py-2.5 sm:px-3 cursor-default break-words ${cell.column.columnDef.meta?.responsive ?? ""}`}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {(data.length > 0 || onPageChange) && (
        <div className="px-4 py-2.5 border-t border-border bg-muted/50 text-sm text-muted-foreground flex items-center justify-between gap-3">
          {data.length > 0 && (
            <span>
              {(data.length === 1 && countLabelSingular
                ? countLabelSingular
                : countLabel
              ).replace("{count}", String(data.length))}
            </span>
          )}
          {onPageChange && page !== undefined && totalPages !== undefined && (
            <Pagination
              page={page}
              totalPages={totalPages}
              onChange={onPageChange}
              disabled={loading}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default DataTable;
