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
import SelectField from "@/components/forms/SelectField";
import Message from "@/components/common/Message";
import Loading from "@/components/common/Loading";
import LoadingButton from "@/components/forms/LoadingButton";
import {
  useCreateMicroorganismMutation,
  useUpdateMicroorganismMutation,
} from "@/redux/services/admin/adminMicroorganismsService";
import type {
  AdminMicroorganismDetailResponse,
  AdminMicroorganismInput,
} from "@/redux/services/admin/adminMicroorganismsService";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import { useFormDraft } from "@/hooks/useFormDraft";
import { useGetEnumSelectOptionsQuery } from "@/redux/services/select_options/selectOptionsService";
import { getChangedFields } from "@/utils/getChangedFields";
import { emptyToNull } from "@/utils/zodHelpers";

const AdminMicroorganismModalBody: React.FC<{
  open: boolean;
  onClose: () => void;
  initial?: AdminMicroorganismDetailResponse | null;
  errorsDict: Record<string, string>;
  taxonOptions: { value: string; label: string }[];
}> = ({ open, onClose, initial, errorsDict, taxonOptions }) => {
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict },
  } = getTranslateClient(lang);
  const dict = AccountDict.admin;
  const isEdit = !!initial;

  const microorganismSchema = z.object({
    taxon: z.string().min(1, dict.validation.required),
    species: z.string().min(1, dict.validation.required),
    variety: z
      .object({
        pt: emptyToNull,
        en: emptyToNull,
        es: emptyToNull,
      })
      .nullable()
      .refine((val) => {
        if (val === null) return true;
        const values = Object.values(val);
        return (
          values.every((v) => v === null) || values.every((v) => v !== null)
        );
      }, { message: dict.validation.required }),
    is_active: z.boolean(),
  });

  type MicroorganismFormData = z.infer<typeof microorganismSchema>;

  const initialValues = useMemo(() => {
    if (!initial) return undefined;
    return {
      taxon: initial.taxon ?? "",
      species: initial.species ?? "",
      variety: {
        pt: initial.variety?.pt ?? "",
        en: initial.variety?.en ?? "",
        es: initial.variety?.es ?? "",
      },
      is_active: initial.is_active ?? true,
    };
  }, [initial]);

  const form = useForm<MicroorganismFormData>({
    resolver: zodResolver(microorganismSchema),
    values: initialValues,
    // Create mode has no `values`; defaults avoid zod raw "undefined" errors
    defaultValues: {
      taxon: "",
      species: "",
      variety: { pt: "", en: "", es: "" },
      is_active: false,
    },
  });

  const { clearDraft } = useFormDraft(form, "admin-microorganism-create", {
    enabled: !isEdit,
  });

  const handleCancel = () => {
    clearDraft();
    form.reset();
    onClose();
  };

  const [createMicroorganism, { isLoading: creating, error: createError }] =
    useCreateMicroorganismMutation();
  const [updateMicroorganism, { isLoading: updating, error: updateError }] =
    useUpdateMicroorganismMutation();

  const isLoading = creating || updating;
  const error = createError || updateError;

  const onSubmit: SubmitHandler<MicroorganismFormData> = async (data) => {
    try {
      const variety =
        data.variety && Object.values(data.variety).every((v) => v === null)
          ? null
          : data.variety;
      const normalized = { ...data, variety };

      if (isEdit && initial) {
        const changed = getChangedFields(
          initialValues ?? ({} as MicroorganismFormData),
          normalized,
        );
        if (Object.keys(changed).length === 0) return;
        await updateMicroorganism({
          id: initial.id,
          data: changed as Partial<AdminMicroorganismInput>,
        }).unwrap();
      } else {
        await createMicroorganism(normalized as AdminMicroorganismInput).unwrap();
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
      title={isEdit ? dict.edit : dict.newMicroorganism}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid sm:grid-cols-2 grid-cols-1 gap-x-6 gap-y-4">
            <SelectField
              name="taxon"
              label={dict.taxon}
              form={form}
              options={taxonOptions}
              placeholder={dict.selectPlaceholder}
              required
            />
            <TextField
              name="species"
              label={dict.species}
              form={form}
              required
            />
            <TextField
              name="variety.pt"
              label={`${dict.variety} (PT)`}
              form={form}
            />
            <TextField
              name="variety.en"
              label={`${dict.variety} (EN)`}
              form={form}
            />
            <TextField
              name="variety.es"
              label={`${dict.variety} (ES)`}
              form={form}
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
              {isEdit ? dict.save : dict.createMicroorganism}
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

const AdminMicroorganismModal: React.FC<{
  open: boolean;
  onClose: () => void;
  initial?: AdminMicroorganismDetailResponse;
  errorsDict: Record<string, string>;
}> = ({ open, onClose, initial, errorsDict }) => {
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict, Errors },
  } = getTranslateClient(lang);
  const { data: enumOptions, error: enumOptionsError } =
    useGetEnumSelectOptionsQuery(lang);

  const taxonOptions = enumOptions?.taxons ?? [];

  const isEdit = !!initial;
  const title = isEdit
    ? AccountDict.admin.editMicroorganism
    : AccountDict.admin.newMicroorganism;

  if (enumOptionsError) {
    return (
      <Modal open={open} onClose={onClose} title={title}>
        <Message msg={Errors.optionsLoadError} type="error" />
      </Modal>
    );
  }

  if (!enumOptions) {
    return (
      <Modal open={open} onClose={onClose} title={title}>
        <div className="flex justify-center py-8">
          <Loading />
        </div>
      </Modal>
    );
  }

  return (
    <AdminMicroorganismModalBody
      open={open}
      onClose={onClose}
      initial={initial}
      errorsDict={errorsDict}
      taxonOptions={taxonOptions}
    />
  );
};

export default AdminMicroorganismModal;
