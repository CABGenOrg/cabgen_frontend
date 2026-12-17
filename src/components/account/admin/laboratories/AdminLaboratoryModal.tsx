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
  useCreateLaboratoryMutation,
  useUpdateLaboratoryMutation,
} from "@/redux/services/admin/adminLaboratoriesService";
import type {
  AdminLaboratoryTableResponse,
  AdminLaboratoryInput,
} from "@/redux/services/admin/adminLaboratoriesService";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import { useFormDraft } from "@/hooks/useFormDraft";
import { getChangedFields } from "@/utils/getChangedFields";

const AdminLaboratoryModal: React.FC<{
  open: boolean;
  onClose: () => void;
  initial?: AdminLaboratoryTableResponse;
  errorsDict: Record<string, string>;
}> = ({ open, onClose, initial, errorsDict }) => {
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict },
  } = getTranslateClient(lang);
  const dict = AccountDict.admin;
  const isEdit = !!initial;

  const laboratorySchema = z.object({
    name: z.string().min(1, dict.validation.required),
    abbreviation: z.string().min(1, dict.validation.required),
    is_active: z.boolean(),
  });

  type LaboratoryFormData = z.infer<typeof laboratorySchema>;

  const initialValues = useMemo(() => {
    if (!initial) return undefined;
    return {
      name: initial.name ?? "",
      abbreviation: initial.abbreviation ?? "",
      is_active: initial.is_active ?? true,
    };
  }, [initial]);

  const form = useForm<LaboratoryFormData>({
    resolver: zodResolver(laboratorySchema),
    values: initialValues,
    // Create mode has no `values`; defaults avoid zod raw "undefined" errors
    defaultValues: {
      name: "",
      abbreviation: "",
      is_active: false,
    },
  });

  const { clearDraft } = useFormDraft(form, "admin-laboratory-create", {
    enabled: !isEdit,
  });

  const handleCancel = () => {
    clearDraft();
    form.reset();
    onClose();
  };

  const [createLaboratory, { isLoading: creating, error: createError }] =
    useCreateLaboratoryMutation();
  const [updateLaboratory, { isLoading: updating, error: updateError }] =
    useUpdateLaboratoryMutation();

  const isLoading = creating || updating;
  const error = createError || updateError;

  const onSubmit: SubmitHandler<LaboratoryFormData> = async (data) => {
    try {
      if (isEdit && initial) {
        const changed = getChangedFields(
          initialValues ?? ({} as LaboratoryFormData),
          data,
        );
        if (Object.keys(changed).length === 0) return;
        await updateLaboratory({
          id: initial.id,
          data: changed as Partial<AdminLaboratoryInput>,
        }).unwrap();
      } else {
        await createLaboratory(data as AdminLaboratoryInput).unwrap();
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
      title={isEdit ? dict.edit : dict.newLaboratory}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid sm:grid-cols-2 grid-cols-1 gap-x-6 gap-y-4">
            <TextField
              name="name"
              label={dict.name}
              form={form}
              required
            />
            <TextField
              name="abbreviation"
              label={dict.abbreviation}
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
              {isEdit ? dict.save : dict.createLaboratory}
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

export default AdminLaboratoryModal;
