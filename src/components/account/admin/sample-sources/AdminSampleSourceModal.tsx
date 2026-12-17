"use client";

import React, { useMemo } from "react";
import { formatApiError } from "@/utils/formatApiError";
import { useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import Modal from "@/components/common/Modal";
import TextField from "@/components/forms/TextField";
import Message from "@/components/common/Message";
import LoadingButton from "@/components/forms/LoadingButton";
import {
  useCreateSampleSourceMutation,
  useUpdateSampleSourceMutation,
} from "@/redux/services/admin/adminSampleSourcesService";
import type {
  AdminSampleSourceDetailResponse,
  AdminSampleSourceInput,
} from "@/redux/services/admin/adminSampleSourcesService";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import { useFormDraft } from "@/hooks/useFormDraft";
import { getChangedFields } from "@/utils/getChangedFields";

const AdminSampleSourceModalBody: React.FC<{
  open: boolean;
  onClose: () => void;
  initial?: AdminSampleSourceDetailResponse | null;
  errorsDict: Record<string, string>;
}> = ({ open, onClose, initial, errorsDict }) => {
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict },
  } = getTranslateClient(lang);
  const dict = AccountDict.admin;
  const isEdit = !!initial;

  const sampleSourceSchema = z.object({
    names: z.object({
      pt: z.string().min(1, dict.validation.required),
      en: z.string().min(1, dict.validation.required),
      es: z.string().min(1, dict.validation.required),
    }),
    groups: z.object({
      pt: z.string().min(1, dict.validation.required),
      en: z.string().min(1, dict.validation.required),
      es: z.string().min(1, dict.validation.required),
    }),
    is_active: z.boolean(),
  });

  type SampleSourceFormData = z.infer<typeof sampleSourceSchema>;

  const initialValues = useMemo(() => {
    if (!initial) return undefined;
    return {
      names: {
        pt: initial.names?.pt ?? "",
        en: initial.names?.en ?? "",
        es: initial.names?.es ?? "",
      },
      groups: {
        pt: initial.groups?.pt ?? "",
        en: initial.groups?.en ?? "",
        es: initial.groups?.es ?? "",
      },
      is_active: initial.is_active ?? true,
    };
  }, [initial]);

  const form = useForm<SampleSourceFormData>({
    resolver: zodResolver(sampleSourceSchema),
    values: initialValues,
    // Create mode has no `values`; defaults avoid zod raw "undefined" errors
    defaultValues: {
      names: { pt: "", en: "", es: "" },
      groups: { pt: "", en: "", es: "" },
      is_active: false,
    },
  });

  const { clearDraft } = useFormDraft(form, "admin-sample-source-create", {
    enabled: !isEdit,
  });

  const handleCancel = () => {
    clearDraft();
    form.reset();
    onClose();
  };

  const [createSampleSource, { isLoading: creating, error: createError }] =
    useCreateSampleSourceMutation();
  const [updateSampleSource, { isLoading: updating, error: updateError }] =
    useUpdateSampleSourceMutation();

  const isLoading = creating || updating;
  const error = createError || updateError;

  const onSubmit: SubmitHandler<SampleSourceFormData> = async (data) => {
    try {
      if (isEdit && initial) {
        const changed = getChangedFields(
          initialValues ?? ({} as SampleSourceFormData),
          data,
        );
        if (Object.keys(changed).length === 0) return;
        await updateSampleSource({
          id: initial.id,
          data: changed as Partial<AdminSampleSourceInput>,
        }).unwrap();
      } else {
        await createSampleSource(data as AdminSampleSourceInput).unwrap();
      }
      if (!isEdit) clearDraft();
      form.reset();
      onClose();
    } catch {}
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? dict.editSampleSource : dict.newSampleSource}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid sm:grid-cols-2 grid-cols-1 gap-x-6 gap-y-4">
            <TextField
              name="names.pt"
              label={dict.names.pt}
              form={form}
              required
            />
            <TextField
              name="names.en"
              label={dict.names.en}
              form={form}
              required
            />
            <TextField
              name="names.es"
              label={dict.names.es}
              form={form}
              required
            />
            <TextField
              name="groups.pt"
              label={`${dict.group} (PT)`}
              form={form}
              required
            />
            <TextField
              name="groups.en"
              label={`${dict.group} (EN)`}
              form={form}
              required
            />
            <TextField
              name="groups.es"
              label={`${dict.group} (ES)`}
              form={form}
              required
            />
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_active"
                className="h-4 w-4 rounded border-border text-cabgen-200 dark:text-cabgen-300 focus:ring-cabgen-200"
                {...form.register("is_active")}
              />
              <label htmlFor="is_active" className="text-foreground">
                {dict.isActive}
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              className="px-6 py-2 text-base"
            >
              {dict.cancel}
            </Button>
            <LoadingButton
              type="submit"
              className="bg-green-600 hover:bg-green-700 rounded-lg px-6 py-2 text-base text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-2"
              loading={isLoading}
            >
              {isEdit ? dict.save : dict.createSampleSource}
            </LoadingButton>
          </div>

          {error && (
            <div className="mt-4">
              <Message
                msg={
                  formatApiError(error, errorsDict) ?? ""
                }
                type="error"
              />
            </div>
          )}
        </form>
      </Form>
    </Modal>
  );
};

const AdminSampleSourceModal: React.FC<{
  open: boolean;
  onClose: () => void;
  initial?: AdminSampleSourceDetailResponse;
  errorsDict: Record<string, string>;
}> = ({ open, onClose, initial, errorsDict }) => {
  return (
    <AdminSampleSourceModalBody
      open={open}
      onClose={onClose}
      initial={initial}
      errorsDict={errorsDict}
    />
  );
};

export default AdminSampleSourceModal;
