"use client";

import { useState, useMemo } from "react";
import { Bug, Pencil, Trash2 } from "lucide-react";
import { createColumnHelper } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import PageHeader from "@/components/General/PageHeader";
import DataTable from "@/components/General/DataTable";
import SearchInput from "@/components/General/SearchInput";
import DeleteConfirmModal from "@/components/General/DeleteConfirmModal";
import IconButton from "@/components/General/IconButton";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import {
  useGetMicroorganismsQuery,
  useGetMicroorganismsBySpeciesQuery,
  useGetMicroorganismByIdQuery,
  useDeleteMicroorganismMutation,
} from "@/redux/services/admin/adminMicroorganismsService";
import type { AdminMicroorganismTableResponse } from "@/redux/services/admin/adminMicroorganismsService";
import AdminMicroorganismModal from "./AdminMicroorganismModal";

const columnHelper = createColumnHelper<AdminMicroorganismTableResponse>();

const AdminMicroorganisms = () => {
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict, Errors },
  } = getTranslateClient(lang);
  const dict = AccountDict.admin;
  const microOther = AccountDict.option?.microorganism?.other ?? "Other";

  const [modal, setModal] = useState<{
    type: "add" | "edit" | "delete" | null;
    microorganism?: AdminMicroorganismTableResponse;
  }>({ type: null });
  const closeModal = () => setModal({ type: null });

  const [debouncedSearch, setDebouncedSearch] = useState("");
  const {
    data: fullData = [],
    isLoading: loadingMicroorganisms,
    error: fullError,
    refetch: refetchMicroorganisms,
  } = useGetMicroorganismsQuery(lang);
  const {
    data: searchData = [],
    error: searchError,
    refetch: refetchSearch,
  } = useGetMicroorganismsBySpeciesQuery(debouncedSearch, {
    skip: !debouncedSearch,
  });
  const data = debouncedSearch ? searchData : fullData;
  const tableError = debouncedSearch ? searchError : fullError;
  const tableRefetch = debouncedSearch ? refetchSearch : refetchMicroorganisms;
  const [deleteMicroorganism, { isLoading: deleting, error: deleteError }] =
    useDeleteMicroorganismMutation();

  const editId =
    modal.type === "edit" && modal.microorganism
      ? modal.microorganism.id
      : null;
  const { data: editData, isLoading: loadingEdit } =
    useGetMicroorganismByIdQuery(editId ?? "", { skip: !editId });

  const handleDelete = async () => {
    try {
      await deleteMicroorganism(modal.microorganism?.id ?? "").unwrap();
      closeModal();
    } catch {}
  };

  const columns = useMemo(
    () => [
      columnHelper.accessor("taxon", {
        header: dict.taxon,
        size: 120,
        cell: (info) =>
          (dict.taxonValues as Record<string, string>)[info.getValue()] ??
          info.getValue(),
      }),
      columnHelper.accessor("species", {
        header: dict.species,
        size: 150,
      }),
      columnHelper.accessor("variety", {
        header: dict.variety,
        size: 120,
        cell: (info) =>
          info.getValue() === "option.microorganism.other"
            ? microOther
            : info.getValue() || "-",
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
              onClick={() =>
                setModal({ type: "edit", microorganism: info.row.original })
              }
            />
            <IconButton
              variant="danger"
              label={dict.delete}
              icon={<Trash2 size={18} />}
              onClick={() =>
                setModal({ type: "delete", microorganism: info.row.original })
              }
            />
          </div>
        ),
      }),
    ],
    [dict, microOther],
  );

  return (
    <div className="w-full">
      <PageHeader
        icon={<Bug size={24} />}
        title={dict.microorganisms}
        actionLabel={dict.newMicroorganism}
        onAction={() => setModal({ type: "add" })}
      />

      <SearchInput onSearch={setDebouncedSearch} placeholder={dict.search} />

      <DataTable
        data={data}
        columns={columns}
        loading={loadingMicroorganisms}
        error={tableError}
        errorTitle={Errors.loadErrorTitle}
        errorDescription={Errors.loadErrorDescription}
        retryLabel={Errors.retry}
        onRetry={tableRefetch}
        emptyMessage={dict.noMicroorganisms}
        emptyTitle={dict.microorganisms}
        countLabel={dict.showingMicroorganisms}
      />

      {(modal.type === "add" || modal.type === "edit") && (
        <AdminMicroorganismModal
          open
          onClose={closeModal}
          initial={modal.type === "edit" ? editData ?? undefined : undefined}
          errorsDict={Errors}
        />
      )}

      <DeleteConfirmModal
        open={modal.type === "delete"}
        onClose={closeModal}
        entityName={modal.microorganism?.species || ""}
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

export default AdminMicroorganisms;
