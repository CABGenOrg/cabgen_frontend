"use client";

import React from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { section_btn } from "@/styles/tailwind_classes";
import CustomLink from "@/components/common/CustomLink";
import OptimizedImage from "@/components/common/OptimizedImage";
import LoadingButton from "@/components/forms/LoadingButton";
import TextField from "@/components/forms/TextField";
import SelectField from "@/components/forms/SelectField";
import BinaryToggleField from "@/components/forms/BinaryToggleField";
import Message from "@/components/common/Message";
import { Form } from "@/components/ui/form";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import { useGetCountriesQuery } from "@/redux/services/countries/countriesService";
import { useRegisterMutation } from "@/redux/services/auth/authService";
import { formatApiError } from "@/utils/formatApiError";
import { toast } from "@/hooks/use-toast";
import { useFormDraft } from "@/hooks/useFormDraft";

const RegisterForm = () => {
  const lang = useLanguage();
  const {
    dictionary: { Register, Errors },
  } = getTranslateClient(lang);

  const RegisterFormSchema = z
    .object({
      name: z.string().min(3, Register.nameFieldValidation),
      username: z.string().min(3, Register.usernameFieldValidation),
      email: z
        .string()
        .min(1, Register.emailFieldValidationNull)
        .email(Register.emailFieldValidationValid),
      confirm_email: z
        .string()
        .min(5, Register.confirmEmailFieldValidationNull)
        .email(Register.confirmEmailFieldValidationValid),
      password: z
        .string()
        .min(1, Register.passwordFieldValidationNull)
        .min(8, Register.passwordFieldValidationMinimum),
      confirm_password: z
        .string()
        .min(1, Register.confirmPasswordFieldValidation),
      country_code: z.string().min(1, Register.countryFieldValidation),
      interest: z.string(),
      role: z.string(),
      institution: z.string(),
      is_part_of_network: z.string().min(1, Register.networkFieldValidation),
    })
    .superRefine(({ email, confirm_email }, ctx) => {
      if (email !== confirm_email) {
        ctx.addIssue({
          code: "custom",
          path: ["confirm_email"],
          message: Register.bothEmailFieldsValidation,
        });
      }
    })
    .superRefine(({ password, confirm_password }, ctx) => {
      if (password !== confirm_password) {
        ctx.addIssue({
          code: "custom",
          path: ["confirm_password"],
          message: Register.bothPasswordFieldsValidation,
        });
      }
    });

  type FormData = z.infer<typeof RegisterFormSchema>;

  const form = useForm<FormData>({
    resolver: zodResolver(RegisterFormSchema),
    defaultValues: {
      name: "",
      country_code: "",
      username: "",
      interest: "",
      institution: "",
      role: "",
      email: "",
      confirm_email: "",
      password: "",
      confirm_password: "",
      is_part_of_network: "",
    },
  });

  const { clearDraft } = useFormDraft(form, "register", {
    exclude: ["password", "confirm_password"],
  });

  const { data: countries = [] } = useGetCountriesQuery(lang);
  const [register, { isLoading, error }] = useRegisterMutation();

  const onSubmit: SubmitHandler<FormData> = async (registerData) => {
    const { is_part_of_network, ...rest } = registerData;
    try {
      await register({
        ...rest,
        is_part_of_network: is_part_of_network === "yes",
      }).unwrap();
      clearDraft();
      form.reset();
      toast({ description: Register.success });
    } catch {}
  };

  const errorMessage = formatApiError(error, Errors);

  return (
    <div className="w-full max-w-3xl py-8 px-6 sm:px-8 bg-card border border-border shadow-md rounded-xl">
      <div className="flex flex-col justify-center items-center">
        <div className="flex flex-row justify-center items-center mb-6">
          <OptimizedImage
            src="/Home/signature_cabgen_dark.png"
            alt="Cabgen logo"
            width={400}
            height={200}
            sizes="(max-width: 640px) 66vw, 240px"
            className="object-cover w-48 sm:w-56 h-auto"
          />
        </div>
        <Form {...form}>
          <form
            className="mx-2 mt-2 w-full"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <div className="grid sm:grid-cols-2 grid-cols-1 gap-x-6 gap-y-4">
              <TextField
                name="name"
                label={Register.nameField}
                form={form}
                required
              />
              <SelectField
                name="country_code"
                label={Register.countryField}
                form={form}
                options={countries}
                placeholder={Register.countryFieldLabel}
                required
              />
              <TextField
                name="username"
                label={Register.usernameField}
                form={form}
                required
              />
              <BinaryToggleField
                name="is_part_of_network"
                label={Register.networkField}
                form={form}
                yesLabel={Register.networkYes}
                noLabel={Register.networkNo}
                hint={Register.networkHint}
                required
              />
              <TextField
                name="interest"
                label={Register.interestField}
                form={form}
              />
              <TextField
                name="institution"
                label={Register.institutionField}
                form={form}
              />
              <TextField
                name="email"
                label={Register.emailField}
                form={form}
                type="email"
                autoComplete="email"
                required
              />
              <TextField
                name="confirm_email"
                label={Register.confirmEmailField}
                form={form}
                type="email"
                autoComplete="email"
                required
              />
              <TextField
                name="password"
                label={Register.passwordField}
                form={form}
                type="password"
                autoComplete="new-password"
                required
              />
              <TextField
                name="confirm_password"
                label={Register.confirmPasswordField}
                form={form}
                type="password"
                autoComplete="new-password"
                required
              />
              <TextField
                name="role"
                label={Register.roleField}
                form={form}
              />
            </div>
            <div className="flex justify-center items-center mt-6">
              <LoadingButton
                className={section_btn}
                type="submit"
                loading={isLoading}
              >
                {Register.registerBtn}
              </LoadingButton>
            </div>
            <div className="text-center 2xl:text-lg mt-3">
              <p>
                {Register.formFooter1}
                <CustomLink
                  href="/login"
                  className="text-blue-500 hover:text-blue-700"
                >
                  {Register.formFooter2}
                </CustomLink>
              </p>
              {errorMessage && <Message msg={errorMessage} type="error" />}
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default RegisterForm;
