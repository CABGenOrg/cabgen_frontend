"use client";

import { useState, useEffect, useMemo } from "react";
import { Upload, Pencil, Trash2, Dna, Eye, Download } from "lucide-react";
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
import {
  useGetSamplesQuery,
  useDownloadTemplateMutation,
  useDeleteSampleMutation,
  useCreateSamplesFromTableMutation,
  type SampleResponse,
} from "@/redux/services/samples/samplesService";
import SampleFormModal from "./SampleFormModal";
import SampleUploadModal from "./SampleUploadModal";
import SampleDetailModal from "./SampleDetailModal";
import { createSampleColumns } from "./sampleColumns";

const AccountSamples = () => {
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict, Errors },
  } = getTranslateClient(lang);
  const dict = AccountDict.sequences;
  const activeValues = AccountDict.admin.activeValues;

  const [modal, setModal] = useState<{
    type: "add" | "edit" | "upload" | "delete" | "viewSample" | "table" | null;
    sample?: SampleResponse;
  }>({ type: null });

  const closeModal = () => setModal({ type: null });

  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const {
    data: paged,
    isLoading: loadingSamples,
    error: samplesError,
    refetch: refetchSamples,
  } = useGetSamplesQuery({
    input: debouncedSearch,
    lang,
    page,
  });
  const data = paged?.data ?? [];
  const totalPages = paged?.total_pages ?? 1;

  const handleSearch = (value: string) => {
    setPage(1);
    setDebouncedSearch(value);
  };

  useEffect(() => {
    if (!loadingSamples && data.length === 0 && page > totalPages)
      setPage(Math.max(1, totalPages));
  }, [loadingSamples, data.length, page, totalPages]);

  const [createSamplesFromTable] = useCreateSamplesFromTableMutation();
  const [downloadTemplate, { isLoading: downloadingTemplate }] =
    useDownloadTemplateMutation();

  const handleDownloadTemplate = async () => {
    try {
      const blob = await downloadTemplate().unwrap();
      saveBlob(blob, "cabgen_samples_template.xlsx");
    } catch {
      toast({ description: Errors.downloadError, variant: "destructive" });
    }
  };

  const handleTableSubmit = async (fd: FormData) => {
    const msg = await createSamplesFromTable(fd).unwrap();
    toast({ description: msg });
    return msg;
  };

  const [deleteSample, { isLoading: deleting, error: deleteError }] =
    useDeleteSampleMutation();

  const handleDelete = async () => {
    try {
      await deleteSample(modal.sample?.id ?? "").unwrap();
      closeModal();
    } catch {}
  };

  const columns = useMemo(
    () =>
      createSampleColumns({
        seqDict: dict,
        activeValues,
        networkHeader: dict.network,
        actionsHeader: dict.actions,
        renderActions: (sample) => (
          <div className="flex items-center gap-1.5">
            <IconButton
              variant="primary"
              label={dict.uploadSequences}
              icon={<Upload size={18} />}
              onClick={() => setModal({ type: "upload", sample })}
            />
            <IconButton
              label={dict.view}
              icon={<Eye size={18} />}
              onClick={() => setModal({ type: "viewSample", sample })}
            />
            <IconButton
              label={dict.edit}
              icon={<Pencil size={18} />}
              onClick={() => setModal({ type: "edit", sample })}
            />
            <IconButton
              variant="danger"
              label={dict.delete}
              icon={<Trash2 size={18} />}
              onClick={() => setModal({ type: "delete", sample })}
            />
          </div>
        ),
      }),
    [dict, activeValues],
  );

  return (
    <div className="w-full">
      <PageHeader
        icon={<Dna size={24} />}
        title={dict.title}
        actionLabel={dict.newSample}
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
          {dict.downloadTemplate}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setModal({ type: "table" })}
        >
          <Upload size={16} className="mr-2" />
          {dict.uploadTable}
        </Button>
      </div>

      <SearchInput onSearch={handleSearch} placeholder={dict.search} />

      <DataTable
        data={data}
        columns={columns}
        loading={loadingSamples}
        error={samplesError}
        errorTitle={Errors.loadErrorTitle}
        errorDescription={Errors.loadErrorDescription}
        retryLabel={Errors.retry}
        onRetry={refetchSamples}
        emptyMessage={dict.noResults}
        emptyTitle={dict.title}
        countLabel={dict.showing}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />

      {(modal.type === "add" || modal.type === "edit") && (
        <SampleFormModal
          open
          onClose={closeModal}
          scope="user"
          errorsDict={Errors}
          initial={modal.type === "edit" ? modal.sample : undefined}
        />
      )}

      {modal.type === "upload" && (
        <SampleUploadModal
          open
          onClose={closeModal}
          scope="user"
          errorsDict={Errors}
          sample={modal.sample ?? null}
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
            title: dict.uploadTableTitle,
            hint: dict.uploadTableHint,
            fileLabel: dict.uploadTableFile,
            required: dict.validation.required,
            cancel: dict.cancel,
            submit: dict.upload,
            selectPlaceholder: dict.selectPlaceholder,
          }}
        />
      )}

      <DeleteConfirmModal
        open={modal.type === "delete"}
        onClose={closeModal}
        entityName={modal.sample?.origin_code ?? ""}
        onDelete={handleDelete}
        deleting={deleting}
        error={formatApiError(deleteError, Errors)}
        dict={{
          delete: dict.delete,
          cancel: dict.cancel,
          deleteConfirm: dict.deleteConfirm,
        }}
      />
    </div>
  );
};

export default AccountSamples;
