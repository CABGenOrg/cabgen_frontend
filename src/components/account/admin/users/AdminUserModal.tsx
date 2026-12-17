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
import { useGetCountriesQuery, type Country } from "@/redux/services/countries/countriesService";
import { useGetEnumSelectOptionsQuery } from "@/redux/services/select_options/selectOptionsService";
import {
  useCreateUserMutation,
  useUpdateUserMutation,
} from "@/redux/services/admin/adminUsersService";
import type {
  AdminUserResponse,
  AdminUserInput,
  AdminUserUpdateInput,
} from "@/redux/services/admin/adminUsersService";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import { useFormDraft } from "@/hooks/useFormDraft";
import { emptyToNull } from "@/utils/zodHelpers";
import { getChangedFields } from "@/utils/getChangedFields";
import { input_class, label_class } from "@/styles/tailwind_classes";

const AdminUserModalBody: React.FC<{
  open: boolean;
  onClose: () => void;
  initial?: AdminUserResponse | null;
  errorsDict: Record<string, string>;
  countries: Country[];
  roleOptions: { value: string; label: string }[];
}> = ({ open, onClose, initial, errorsDict, countries, roleOptions }) => {
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict },
  } = getTranslateClient(lang);
  const dict = AccountDict.admin;
  const isEdit = !!initial;

  const countryOptions = countries ?? [];

  const userSchema = z.object({
    name: z.string().min(1, dict.validation.required),
    username: z.string().min(1, dict.validation.required),
    email: z.string().min(1, dict.validation.required),
    password: isEdit
      ? z.string().optional()
      : z.string().min(1, dict.validation.required),
    country_code: z.string().min(1, dict.validation.required),
    user_role: z.string().min(1, dict.validation.required),
    interest: emptyToNull.optional(),
    role: emptyToNull.optional(),
    institution: emptyToNull.optional(),
    is_part_of_network: z.boolean(),
  });

  type UserFormData = z.infer<typeof userSchema>;

  const initialValues = useMemo(() => {
    if (!initial) return undefined;
    return {
      name: initial.name ?? "",
      username: initial.username ?? "",
      email: initial.email ?? "",
      password: "",
      country_code: initial.country_code ?? "",
      user_role: initial.user_role ?? "",
      interest: initial.interest ?? "",
      role: initial.role ?? "",
      institution: initial.institution ?? "",
      is_part_of_network: initial.is_part_of_network ?? false,
    };
  }, [initial]);

  const form = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    values: initialValues,
    // Create mode has no `values`; defaults avoid zod raw "undefined" errors
    defaultValues: {
      name: "",
      username: "",
      email: "",
      password: "",
      country_code: "",
      user_role: "",
      interest: "",
      role: "",
      institution: "",
      is_part_of_network: false,
    },
  });

  const { clearDraft } = useFormDraft(form, "admin-user-create", {
    enabled: !isEdit,
    exclude: ["password"],
  });

  const handleCancel = () => {
    clearDraft();
    form.reset();
    onClose();
  };

  const [createUser, { isLoading: creating, error: createError }] =
    useCreateUserMutation();
  const [updateUser, { isLoading: updating, error: updateError }] =
    useUpdateUserMutation();

  const isLoading = creating || updating;
  const error = createError || updateError;

  const onSubmit: SubmitHandler<UserFormData> = async (data) => {
    try {
      if (isEdit && initial) {
        const changed = getChangedFields(
          initialValues ?? ({} as UserFormData),
          data,
        );
        if (Object.keys(changed).length === 0) return;
        await updateUser({
          id: initial.id,
          data: changed as Partial<AdminUserInput>,
        }).unwrap();
      } else {
        await createUser({
          ...(data as AdminUserInput),
          is_active: true,
        }).unwrap();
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
      title={isEdit ? dict.editUser : dict.newUser}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid sm:grid-cols-2 grid-cols-1 gap-x-6 gap-y-4">
            {isEdit && initial && (
              <div className="sm:col-span-2">
                <label className={label_class}>{dict.id}</label>
                <input
                  type="text"
                  readOnly
                  value={initial.id}
                  className={`${input_class} bg-muted cursor-default`}
                />
              </div>
            )}
            <TextField name="name" label={dict.name} form={form} required />
            <TextField
              name="username"
              label={dict.username}
              form={form}
              required
            />
            <TextField name="email" label={dict.email} form={form} required />
            <TextField
              name="password"
              label={dict.password}
              form={form}
              type="password"
              required={!isEdit}
            />
            <SelectField
              name="country_code"
              label={dict.country}
              form={form}
              options={countryOptions}
              placeholder={dict.selectPlaceholder}
              required
            />
            <SelectField
              name="user_role"
              label={dict.userRole}
              form={form}
              options={roleOptions}
              placeholder={dict.selectPlaceholder}
              required
            />
            <TextField name="interest" label={dict.interest} form={form} />
            <TextField name="role" label={dict.role} form={form} />
            <TextField
              name="institution"
              label={dict.institution}
              form={form}
            />
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_part_of_network"
                className="h-4 w-4 rounded border-border text-cabgen-200 dark:text-cabgen-300 focus:ring-cabgen-200"
                {...form.register("is_part_of_network")}
              />
              <label htmlFor="is_part_of_network" className="text-foreground">
                {dict.isPartOfNetwork}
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
              {isEdit ? dict.save : dict.createUser}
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

const AdminUserModal: React.FC<{
  open: boolean;
  onClose: () => void;
  lang: string;
  initial?: AdminUserResponse;
  errorsDict: Record<string, string>;
}> = ({ open, onClose, lang, initial, errorsDict }) => {
  const locale = useLanguage();
  const {
    dictionary: { Account: AccountDict, Errors },
  } = getTranslateClient(locale);
  const { data: countries, error: countriesError } = useGetCountriesQuery(lang);
  const { data: enumOptions, error: enumOptionsError } =
    useGetEnumSelectOptionsQuery(lang);

  const loadFailed = !!(countriesError || enumOptionsError);
  const roleOptions = enumOptions?.roles ?? [];

  const isEdit = !!initial;
  const title = isEdit ? AccountDict.admin.editUser : AccountDict.admin.newUser;

  if (loadFailed) {
    return (
      <Modal open={open} onClose={onClose} title={title}>
        <Message msg={Errors.optionsLoadError} type="error" />
      </Modal>
    );
  }

  if (!countries || !enumOptions) {
    return (
      <Modal open={open} onClose={onClose} title={title}>
        <div className="flex justify-center py-8">
          <Loading />
        </div>
      </Modal>
    );
  }

  return (
    <AdminUserModalBody
      open={open}
      onClose={onClose}
      initial={initial}
      errorsDict={errorsDict}
      countries={countries}
      roleOptions={roleOptions}
    />
  );
};

export default AdminUserModal;
