"use client";

import { useState, useMemo } from "react";
import { useUrlQueryState } from "@/hooks/useUrlQueryState";
import { formatApiError } from "@/utils/formatApiError";
import { Globe, Pencil, Trash2 } from "lucide-react";
import { createColumnHelper } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import PageHeader from "@/components/layout/PageHeader";
import DataTable from "@/components/common/DataTable";
import SearchInput from "@/components/forms/SearchInput";
import DeleteConfirmModal from "@/components/common/DeleteConfirmModal";
import IconButton from "@/components/common/IconButton";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import {
  useGetOriginsQuery,
  useGetOriginsByNameQuery,
  useGetOriginByIDQuery,
  useDeleteOriginMutation,
} from "@/redux/services/admin/adminOriginsService";
import type { AdminOriginTableResponse } from "@/redux/services/admin/adminOriginsService";
import AdminOriginModal from "./AdminOriginModal";

const columnHelper = createColumnHelper<AdminOriginTableResponse>();

const AdminOrigins = () => {
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict, Errors },
  } = getTranslateClient(lang);
  const dict = AccountDict.admin;

  const [modal, setModal] = useState<{
    type: "add" | "edit" | "delete" | null;
    origin?: AdminOriginTableResponse;
  }>({ type: null });
  const closeModal = () => setModal({ type: null });

  const { values: params, setParams } = useUrlQueryState({ q: "" });
  const debouncedSearch = params.q;
  const {
    data: fullData = [],
    isLoading: loadingOrigins,
    isFetching: fetchingOrigins,
    error: fullError,
    refetch: refetchOrigins,
  } = useGetOriginsQuery(lang);
  const {
    data: searchData = [],
    isFetching: fetchingSearch,
    error: searchError,
    refetch: refetchSearch,
  } = useGetOriginsByNameQuery(debouncedSearch, {
    skip: !debouncedSearch,
  });
  const data = debouncedSearch ? searchData : fullData;
  const tableFetching = debouncedSearch ? fetchingSearch : fetchingOrigins;
  const tableError = debouncedSearch ? searchError : fullError;
  const tableRefetch = debouncedSearch ? refetchSearch : refetchOrigins;
  const [deleteOrigin, { isLoading: deleting, error: deleteError }] =
    useDeleteOriginMutation();

  const editId = modal.type === "edit" && modal.origin ? modal.origin.id : null;
  const { data: editData, isLoading: loadingEdit } = useGetOriginByIDQuery(
    editId ?? "",
    { skip: !editId },
  );

  const handleDelete = async () => {
    try {
      await deleteOrigin(modal.origin?.id ?? "").unwrap();
      closeModal();
    } catch {}
  };

  const columns = useMemo(
    () => [
      columnHelper.accessor("name", {
        header: dict.name,
        size: 150,
      }),
      columnHelper.accessor("is_active", {
        header: dict.isActive,
        size: 75,
        cell: (info) => {
          const active = info.getValue();
          return (
            <Badge variant={active ? "done" : "failed"}>
              {active ? dict.activeValues.yes : dict.activeValues.no}
            </Badge>
          );
        },
      }),
      columnHelper.display({
        id: "actions",
        header: dict.actions,
        size: 85,
        cell: (info) => (
          <div className="flex items-center gap-1.5">
            <IconButton
              label={dict.edit}
              icon={<Pencil size={18} />}
              onClick={() => setModal({ type: "edit", origin: info.row.original })}
            />
            <IconButton
              variant="danger"
              label={dict.delete}
              icon={<Trash2 size={18} />}
              onClick={() => setModal({ type: "delete", origin: info.row.original })}
            />
          </div>
        ),
      }),
    ],
    [dict],
  );

  return (
    <div className="w-full">
      <PageHeader
        icon={<Globe size={24} />}
        title={dict.origins}
        actionLabel={dict.newOrigin}
        onAction={() => setModal({ type: "add" })}
      />

      <SearchInput
        value={params.q}
        onSearch={(term) => setParams({ q: term })}
        placeholder={dict.search}
      />

      <DataTable
        data={data}
        columns={columns}
        loading={loadingOrigins}
        fetching={Boolean(tableFetching && !loadingOrigins)}
        error={tableError}
        errorTitle={Errors.loadErrorTitle}
        errorDescription={Errors.loadErrorDescription}
        retryLabel={Errors.retry}
        onRetry={tableRefetch}
        emptyMessage={dict.noOrigins}
        emptyTitle={dict.origins}
        countLabel={dict.showingOrigins}
        countLabelSingular={dict.showingOriginsSg}
      />

      {(modal.type === "add" || modal.type === "edit") && (
        <AdminOriginModal
          open
          onClose={closeModal}
          initial={modal.type === "edit" ? editData ?? undefined : undefined}
          errorsDict={Errors}
        />
      )}

      <DeleteConfirmModal
        open={modal.type === "delete"}
        onClose={closeModal}
        entityName={modal.origin?.name || ""}
        onDelete={handleDelete}
        deleting={deleting}
        error={
          formatApiError(deleteError, Errors) ?? ""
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

export default AdminOrigins;
