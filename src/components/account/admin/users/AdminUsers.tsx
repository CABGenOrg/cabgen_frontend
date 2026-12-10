"use client";

import { useState, useMemo } from "react";
import { useUrlQueryState, parsePositiveInt } from "@/hooks/useUrlQueryState";
import { formatApiError } from "@/utils/formatApiError";
import { Users, Pencil, Trash2, Power } from "lucide-react";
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
  useGetUsersQuery,
  useDeleteUserMutation,
  useActivateUserMutation,
  useDeactivateUserMutation,
} from "@/redux/services/admin/adminUsersService";
import type { AdminUserResponse } from "@/redux/services/admin/adminUsersService";
import AdminUserModal from "./AdminUserModal";

const columnHelper = createColumnHelper<AdminUserResponse>();

const AdminUsers = () => {
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict, Errors },
  } = getTranslateClient(lang);
  const dict = AccountDict.admin;

  const [modal, setModal] = useState<{
    type: "add" | "edit" | "delete" | null;
    user?: AdminUserResponse;
  }>({ type: null });
  const closeModal = () => setModal({ type: null });

  const { values: params, setParams } = useUrlQueryState({ q: "", page: "1" });
  const page = parsePositiveInt(params.page);
  const {
    data: paged,
    isLoading: loadingUsers,
    isFetching: fetchingUsers,
    error: usersError,
    refetch: refetchUsers,
  } = useGetUsersQuery({
    input: params.q,
    page,
  });
  const data = paged?.data ?? [];
  const totalPages = paged?.total_pages ?? 1;

  const handleSearch = (value: string) => {
    setParams({ q: value, page: "1" });
  };

  const [deleteUser, { isLoading: deleting, error: deleteError }] =
    useDeleteUserMutation();
  const [activateUser, { isLoading: togglingActive }] =
    useActivateUserMutation();
  const [deactivateUser] = useDeactivateUserMutation();

  const handleDelete = async () => {
    try {
      await deleteUser(modal.user?.id ?? "").unwrap();
      if (data.length === 1 && page > 1) {
        setParams({ page: String(page - 1) });
      }
      closeModal();
    } catch {}
  };

  const columns = useMemo(
    () => [
      columnHelper.accessor("name", {
        header: dict.name,
        size: 100,
      }),
      columnHelper.accessor("username", {
        header: dict.username,
        size: 100,
        meta: { responsive: "hidden sm:table-cell" },
      }),
      columnHelper.accessor("user_role", {
        header: dict.userRole,
        size: 85,
        cell: (info) =>
          ((dict.roleValues as Record<string, string>)[info.getValue()] ??
            info.getValue()) || "-",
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
      columnHelper.accessor("is_part_of_network", {
        header: dict.network,
        size: 85,
        meta: { responsive: "hidden sm:table-cell" },
        cell: (info) => {
          const inNetwork = info.getValue();
          return (
            <Badge variant={inNetwork ? "done" : "failed"}>
              {inNetwork ? dict.activeValues.yes : dict.activeValues.no}
            </Badge>
          );
        },
      }),
      columnHelper.accessor("activated_by", {
        header: dict.activatedBy,
        size: 100,
        meta: { responsive: "hidden 2xl:table-cell" },
      }),
      columnHelper.display({
        id: "actions",
        header: dict.actions,
        size: 85,
        cell: (info) => (
          <div className="flex items-center gap-1.5">
            <IconButton
              label={info.row.original.is_active ? dict.deactivate : dict.activate}
              icon={<Power size={18} />}
              disabled={togglingActive}
              className={info.row.original.is_active
                ? "text-red-500 hover:text-red-600 hover:bg-red-50 focus-visible:ring-red-400"
                : "text-green-600 hover:text-green-700 hover:bg-green-50 focus-visible:ring-green-400"}
              onClick={() => {
                const action = info.row.original.is_active
                  ? deactivateUser
                  : activateUser;
                action(info.row.original.id).unwrap().catch(() => {});
              }}
            />
            <IconButton
              label={dict.edit}
              icon={<Pencil size={18} />}
              onClick={() => setModal({ type: "edit", user: info.row.original })}
            />
            <IconButton
              variant="danger"
              label={dict.delete}
              icon={<Trash2 size={18} />}
              onClick={() => setModal({ type: "delete", user: info.row.original })}
            />
          </div>
        ),
      }),
    ],
    [dict, togglingActive, activateUser, deactivateUser],
  );

  return (
    <div className="w-full">
      <PageHeader
        icon={<Users size={24} />}
        title={dict.users}
        actionLabel={dict.newUser}
        onAction={() => setModal({ type: "add" })}
      />

      <SearchInput
        value={params.q}
        onSearch={handleSearch}
        placeholder={dict.search}
      />

      <DataTable
        data={data}
        columns={columns}
        loading={loadingUsers}
        fetching={Boolean(fetchingUsers && !loadingUsers)}
        error={usersError}
        errorTitle={Errors.loadErrorTitle}
        errorDescription={Errors.loadErrorDescription}
        retryLabel={Errors.retry}
        onRetry={refetchUsers}
        emptyMessage={dict.noResults}
        emptyTitle={dict.users}
        countLabel={dict.showing}
        countLabelSingular={dict.showingSg}
        page={page}
        totalPages={totalPages}
        onPageChange={(p) => setParams({ page: String(p) })}
      />

      {(modal.type === "add" || modal.type === "edit") && (
        <AdminUserModal
          open
          onClose={closeModal}
          lang={lang}
          initial={modal.user}
          errorsDict={Errors}
        />
      )}

      <DeleteConfirmModal
        open={modal.type === "delete"}
        onClose={closeModal}
        entityName={modal.user?.name ?? ""}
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

export default AdminUsers;
