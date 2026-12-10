"use client";

import { useState, useMemo } from "react";
import { useUrlQueryState } from "@/hooks/useUrlQueryState";
import { formatApiError } from "@/utils/formatApiError";
import { HeartPulse, Pencil, Trash2, Eye } from "lucide-react";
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
  useGetHealthServicesQuery,
  useGetHealthServicesByNameQuery,
  useDeleteHealthServiceMutation,
} from "@/redux/services/admin/adminHealthServicesService";
import type { AdminHealthServiceTableResponse } from "@/redux/services/admin/adminHealthServicesService";
import AdminHealthServiceModal from "./AdminHealthServiceModal";
import AdminHealthServiceViewModal from "./AdminHealthServiceViewModal";

const columnHelper = createColumnHelper<AdminHealthServiceTableResponse>();

const AdminHealthServices = () => {
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict, Errors },
  } = getTranslateClient(lang);
  const dict = AccountDict.admin;
  const hsOther = AccountDict.option?.healthService?.other ?? "Other";

  const [modal, setModal] = useState<{
    type: "add" | "edit" | "delete" | "view" | null;
    healthService?: AdminHealthServiceTableResponse;
  }>({ type: null });
  const closeModal = () => setModal({ type: null });

  const { values: params, setParams } = useUrlQueryState({ q: "" });
  const debouncedSearch = params.q;
  const {
    data: fullData = [],
    isLoading: loadingHealthServices,
    isFetching: fetchingHealthServices,
    error: fullError,
    refetch: refetchHealthServices,
  } = useGetHealthServicesQuery();
  const {
    data: searchData = [],
    isFetching: fetchingSearch,
    error: searchError,
    refetch: refetchSearch,
  } = useGetHealthServicesByNameQuery(debouncedSearch, {
    skip: !debouncedSearch,
  });
  const data = debouncedSearch ? searchData : fullData;
  const tableFetching = debouncedSearch ? fetchingSearch : fetchingHealthServices;
  const tableError = debouncedSearch ? searchError : fullError;
  const tableRefetch = debouncedSearch ? refetchSearch : refetchHealthServices;
  const [deleteHealthService, { isLoading: deleting, error: deleteError }] =
    useDeleteHealthServiceMutation();

  const handleDelete = async () => {
    try {
      await deleteHealthService(modal.healthService?.id ?? "").unwrap();
      closeModal();
    } catch {}
  };

  const columns = useMemo(
    () => [
      columnHelper.accessor("name", {
        header: dict.name,
        size: 150,
        cell: (info) =>
          info.getValue() === "option.healthService.other"
            ? hsOther
            : info.getValue() || "-",
      }),
      columnHelper.accessor("type", {
        header: dict.type,
        size: 120,
        cell: (info) =>
          (dict.healthServiceTypeValues as Record<string, string>)[
            info.getValue()
          ] ?? info.getValue(),
      }),
      columnHelper.accessor("country", {
        header: dict.country,
        size: 100,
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
              label={dict.view}
              icon={<Eye size={18} />}
              onClick={() =>
                setModal({ type: "view", healthService: info.row.original })
              }
            />
            <IconButton
              label={dict.edit}
              icon={<Pencil size={18} />}
              onClick={() =>
                setModal({ type: "edit", healthService: info.row.original })
              }
            />
            <IconButton
              variant="danger"
              label={dict.delete}
              icon={<Trash2 size={18} />}
              onClick={() =>
                setModal({ type: "delete", healthService: info.row.original })
              }
            />
          </div>
        ),
      }),
    ],
    [dict, hsOther],
  );

  return (
    <div className="w-full">
      <PageHeader
        icon={<HeartPulse size={24} />}
        title={dict.healthServices}
        actionLabel={dict.newHealthService}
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
        loading={loadingHealthServices}
        fetching={Boolean(tableFetching && !loadingHealthServices)}
        error={tableError}
        errorTitle={Errors.loadErrorTitle}
        errorDescription={Errors.loadErrorDescription}
        retryLabel={Errors.retry}
        onRetry={tableRefetch}
        emptyMessage={dict.noHealthServices}
        emptyTitle={dict.healthServices}
        countLabel={dict.showingHealthServices}
        countLabelSingular={dict.showingHealthServicesSg}
      />

      {(modal.type === "add" || modal.type === "edit") && (
        <AdminHealthServiceModal
          open
          onClose={closeModal}
          lang={lang}
          initial={modal.healthService}
          errorsDict={Errors}
        />
      )}

      {modal.type === "view" && modal.healthService && (
        <AdminHealthServiceViewModal
          open
          onClose={closeModal}
          healthService={modal.healthService}
        />
      )}

      <DeleteConfirmModal
        open={modal.type === "delete"}
        onClose={closeModal}
        entityName={modal.healthService?.name || ""}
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

export default AdminHealthServices;
