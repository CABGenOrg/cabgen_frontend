"use client";

import { useState, useMemo } from "react";
import { useUrlQueryState } from "@/hooks/useUrlQueryState";
import { formatApiError } from "@/utils/formatApiError";
import { Cpu, Pencil, Trash2 } from "lucide-react";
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
  useGetSequencersQuery,
  useGetSequencersByBrandOrModelQuery,
  useDeleteSequencerMutation,
} from "@/redux/services/admin/adminSequencersService";
import type { AdminSequencerTableResponse } from "@/redux/services/admin/adminSequencersService";
import AdminSequencerModal from "./AdminSequencerModal";

const columnHelper = createColumnHelper<AdminSequencerTableResponse>();

const AdminSequencers = () => {
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict, Errors },
  } = getTranslateClient(lang);
  const dict = AccountDict.admin;
  const sequencerOther = AccountDict.option.sequencer.other;

  const [modal, setModal] = useState<{
    type: "add" | "edit" | "delete" | null;
    sequencer?: AdminSequencerTableResponse;
  }>({ type: null });
  const closeModal = () => setModal({ type: null });

  const { values: params, setParams } = useUrlQueryState({ q: "" });
  const debouncedSearch = params.q;
  const {
    data: fullData = [],
    isLoading: loadingSequencers,
    isFetching: fetchingSequencers,
    error: fullError,
    refetch: refetchSequencers,
  } = useGetSequencersQuery();
  const {
    data: searchData = [],
    isFetching: fetchingSearch,
    error: searchError,
    refetch: refetchSearch,
  } = useGetSequencersByBrandOrModelQuery(debouncedSearch, {
    skip: !debouncedSearch,
  });
  const data = debouncedSearch ? searchData : fullData;
  const tableFetching = debouncedSearch ? fetchingSearch : fetchingSequencers;
  const tableError = debouncedSearch ? searchError : fullError;
  const tableRefetch = debouncedSearch ? refetchSearch : refetchSequencers;
  const [deleteSequencer, { isLoading: deleting, error: deleteError }] =
    useDeleteSequencerMutation();

  const handleDelete = async () => {
    try {
      await deleteSequencer(modal.sequencer?.id ?? "").unwrap();
      closeModal();
    } catch {}
  };

  const columns = useMemo(
    () => [
      columnHelper.accessor("brand", {
        header: dict.brand,
        size: 120,
        cell: (info) => (
          <span>
            {info.getValue() === "option.sequencer.other"
              ? sequencerOther
              : info.getValue() || "-"}
          </span>
        ),
      }),
      columnHelper.accessor("model", {
        header: dict.model,
        size: 150,
        cell: (info) => (
          <span>
            {info.getValue() === "option.sequencer.other"
              ? sequencerOther
              : info.getValue() || "-"}
          </span>
        ),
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
              onClick={() => setModal({ type: "edit", sequencer: info.row.original })}
            />
            <IconButton
              variant="danger"
              label={dict.delete}
              icon={<Trash2 size={18} />}
              onClick={() => setModal({ type: "delete", sequencer: info.row.original })}
            />
          </div>
        ),
      }),
    ],
    [dict, sequencerOther],
  );

  return (
    <div className="w-full">
      <PageHeader
        icon={<Cpu size={24} />}
        title={dict.sequencers}
        actionLabel={dict.newSequencer}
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
        loading={loadingSequencers}
        fetching={Boolean(tableFetching && !loadingSequencers)}
        error={tableError}
        errorTitle={Errors.loadErrorTitle}
        errorDescription={Errors.loadErrorDescription}
        retryLabel={Errors.retry}
        onRetry={tableRefetch}
        emptyMessage={dict.noSequencers}
        emptyTitle={dict.sequencers}
        countLabel={dict.showingSequencers}
        countLabelSingular={dict.showingSequencersSg}
      />

      {(modal.type === "add" || modal.type === "edit") && (
        <AdminSequencerModal
          open
          onClose={closeModal}
          initial={modal.sequencer}
          errorsDict={Errors}
        />
      )}

      <DeleteConfirmModal
        open={modal.type === "delete"}
        onClose={closeModal}
        entityName={modal.sequencer?.model || ""}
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

export default AdminSequencers;
