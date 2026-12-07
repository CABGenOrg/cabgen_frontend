"use client";

import { useState, useMemo } from "react";
import { Dna, Pencil, Trash2, Upload, Eye, Download } from "lucide-react";
import { useUrlQueryState, parsePositiveInt } from "@/hooks/useUrlQueryState";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/layout/PageHeader";
import DataTable from "@/components/common/DataTable";
import SearchInput from "@/components/forms/SearchInput";
import DeleteConfirmModal from "@/components/common/DeleteConfirmModal";
import IconButton from "@/components/common/IconButton";
import UploadTableModal from "@/components/common/UploadTableModal";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import { toast } from "@/hooks/use-toast";
import { saveBlob } from "@/utils/downloadFile";
import { formatApiError } from "@/utils/formatApiError";
import { sortOptionsByLabel } from "@/utils/formatters";
import {
  useGetAdminSamplesQuery,
  useDownloadAdminTemplateMutation,
  useDeleteAdminSampleMutation,
  useCreateAdminSamplesFromTableMutation,
} from "@/redux/services/admin/adminSamplesService";
import {
  useGetSamplesQuery,
  type SampleResponse,
} from "@/redux/services/samples/samplesService";
import { useGetUsersQuery } from "@/redux/services/admin/adminUsersService";
import SampleFormModal from "@/components/account/samples/SampleFormModal";
import SampleUploadModal from "@/components/account/samples/SampleUploadModal";
import SampleDetailModal from "@/components/account/samples/SampleDetailModal";
import { createSampleColumns } from "@/components/account/samples/sampleColumns";

const AdminSamples = () => {
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict, Errors },
  } = getTranslateClient(lang);
  const adminDict = AccountDict.admin;
  const seqDict = AccountDict.sequences;

  const [modal, setModal] = useState<{
    type: "add" | "edit" | "upload" | "delete" | "viewSample" | "table" | null;
    sample?: SampleResponse;
  }>({ type: null });
  const closeModal = () => setModal({ type: null });

  const { values: params, setParams } = useUrlQueryState({ q: "", page: "1" });
  const page = parsePositiveInt(params.page);
  const debouncedSearch = params.q;
  const {
    data: fullPaged,
    isLoading: loadingSamples,
    isFetching: fetchingFull,
    error: fullError,
    refetch: refetchFull,
  } = useGetAdminSamplesQuery({ lang, page });
  const {
    data: searchPaged,
    isLoading: searchLoading,
    isFetching: searchFetching,
    error: searchError,
    refetch: refetchSearch,
  } = useGetSamplesQuery(
    { input: debouncedSearch, lang, page },
    { skip: !debouncedSearch },
  );

  const data = (debouncedSearch ? searchPaged : fullPaged)?.data ?? [];
  const totalPages =
    (debouncedSearch ? searchPaged : fullPaged)?.total_pages ?? 1;
  const tableLoading = debouncedSearch ? searchLoading : loadingSamples;
  const tableFetching = debouncedSearch ? searchFetching : fetchingFull;
  const tableError = debouncedSearch ? searchError : fullError;
  const tableRefetch = debouncedSearch ? refetchSearch : refetchFull;

  const handleSearch = (value: string) => {
    setParams({ q: value, page: "1" });
  };

  const { data: usersPaged } = useGetUsersQuery({ input: "" });
  const userOptions = useMemo(
    () =>
      sortOptionsByLabel(
        (usersPaged?.data ?? []).map((u) => ({ value: u.id, label: u.name })),
      ),
    [usersPaged?.data],
  );

  const [createAdminSamplesFromTable] = useCreateAdminSamplesFromTableMutation();
  const [downloadTemplate, { isLoading: downloadingTemplate }] =
    useDownloadAdminTemplateMutation();

  const handleDownloadTemplate = async () => {
    try {
      const blob = await downloadTemplate().unwrap();
      saveBlob(blob, "cabgen_samples_template.xlsx");
    } catch {
      toast({ description: Errors.downloadError, variant: "destructive" });
    }
  };

  const handleTableSubmit = async (fd: FormData) => {
    const msg = await createAdminSamplesFromTable(fd).unwrap();
    toast({ description: msg });
    return msg;
  };

  const [deleteSample, { isLoading: deleting, error: deleteError }] =
    useDeleteAdminSampleMutation();

  const handleDelete = async () => {
    try {
      await deleteSample(modal.sample?.id ?? "").unwrap();
      if (data.length === 1 && page > 1) {
        setParams({ page: String(page - 1) });
      }
      closeModal();
    } catch {}
  };

  const columns = useMemo(
    () =>
      createSampleColumns({
        seqDict,
        activeValues: adminDict.activeValues,
        networkHeader: adminDict.network,
        actionsHeader: adminDict.actions,
        userHeader: adminDict.user,
        renderActions: (sample) => (
          <div className="flex items-center gap-1.5">
            <IconButton
              variant="primary"
              label={seqDict.uploadSequences}
              icon={<Upload size={18} />}
              onClick={() => setModal({ type: "upload", sample })}
            />
            <IconButton
              label={seqDict.view}
              icon={<Eye size={18} />}
              onClick={() => setModal({ type: "viewSample", sample })}
            />
            <IconButton
              label={adminDict.edit}
              icon={<Pencil size={18} />}
              onClick={() => setModal({ type: "edit", sample })}
            />
            <IconButton
              variant="danger"
              label={adminDict.delete}
              icon={<Trash2 size={18} />}
              onClick={() => setModal({ type: "delete", sample })}
            />
          </div>
        ),
      }),
    [adminDict, seqDict],
  );

  return (
    <div className="w-full">
      <PageHeader
        icon={<Dna size={24} />}
        title={adminDict.allSamples}
        actionLabel={adminDict.newSample}
        onAction={() => setModal({ type: "add" })}
      />

      <div className="flex flex-wrap gap-3 mb-4">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleDownloadTemplate}
          disabled={downloadingTemplate}
        >
          <Download size={16} className="mr-2" />
          {seqDict.downloadTemplate}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setModal({ type: "table" })}
        >
          <Upload size={16} className="mr-2" />
          {seqDict.uploadTable}
        </Button>
      </div>

      <SearchInput
        value={params.q}
        onSearch={handleSearch}
        placeholder={adminDict.search}
      />

      <DataTable
        data={data}
        columns={columns}
        loading={tableLoading}
        fetching={Boolean(tableFetching && !tableLoading)}
        error={tableError}
        errorTitle={Errors.loadErrorTitle}
        errorDescription={Errors.loadErrorDescription}
        retryLabel={Errors.retry}
        onRetry={tableRefetch}
        emptyMessage={adminDict.noSamples}
        emptyTitle={adminDict.allSamples}
        countLabel={adminDict.showingSamples}
        page={page}
        totalPages={totalPages}
        onPageChange={(p) => setParams({ page: String(p) })}
      />

      {(modal.type === "add" || modal.type === "edit") && (
        <SampleFormModal
          open
          onClose={closeModal}
          scope="admin"
          initial={modal.type === "edit" ? modal.sample : undefined}
          errorsDict={Errors}
        />
      )}

      {modal.type === "upload" && (
        <SampleUploadModal
          open
          onClose={closeModal}
          scope="admin"
          sample={modal.sample ?? null}
          errorsDict={Errors}
        />
      )}

      {modal.type === "viewSample" && modal.sample && (
        <SampleDetailModal
          open
          onClose={closeModal}
          sample={modal.sample}
        />
      )}

      {modal.type === "table" && (
        <UploadTableModal
          open
          onClose={closeModal}
          onSubmit={handleTableSubmit}
          errorsDict={Errors}
          dict={{
            title: seqDict.uploadTableTitle,
            hint: seqDict.uploadTableHint,
            fileLabel: seqDict.uploadTableFile,
            required: seqDict.validation.required,
            cancel: seqDict.cancel,
            submit: seqDict.upload,
            selectPlaceholder: seqDict.selectPlaceholder,
            userLabel: adminDict.user,
            userOptions,
          }}
        />
      )}

      <DeleteConfirmModal
        open={modal.type === "delete"}
        onClose={closeModal}
        entityName={modal.sample?.origin_code || ""}
        onDelete={handleDelete}
        deleting={deleting}
        error={formatApiError(deleteError, Errors)}
        dict={{
          delete: adminDict.delete,
          cancel: adminDict.cancel,
          deleteConfirm: adminDict.deleteConfirm,
        }}
      />
    </div>
  );
};

export default AdminSamples;
