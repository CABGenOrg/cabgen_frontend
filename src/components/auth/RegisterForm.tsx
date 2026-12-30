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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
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
      institution: z.string(),
      role: z.string(),
      is_part_of_network: z.string().min(1, Register.networkFieldValidation),
      accept_terms: z.boolean().refine((val) => val === true, {
        message: Register.acceptTermsValidation,
      }),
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
      username: "",
      email: "",
      confirm_email: "",
      password: "",
      confirm_password: "",
      country_code: "",
      interest: "",
      institution: "",
      role: "",
      is_part_of_network: "",
      accept_terms: false,
    },
  });

  const { clearDraft } = useFormDraft(form, "register", {
    exclude: ["password", "confirm_password", "accept_terms"],
  });

  const { data: countries = [] } = useGetCountriesQuery(lang);
  const [register, { isLoading, error }] = useRegisterMutation();

  const onSubmit: SubmitHandler<FormData> = async (registerData) => {
    const { is_part_of_network, accept_terms, ...rest } = registerData;
    void accept_terms;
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
              <TextField
                name="username"
                label={Register.usernameField}
                form={form}
                required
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
              <SelectField
                name="country_code"
                label={Register.countryField}
                form={form}
                options={countries}
                placeholder={Register.countryFieldLabel}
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
                name="role"
                label={Register.roleField}
                form={form}
              />
              <BinaryToggleField
                name="is_part_of_network"
                label={Register.networkField}
                form={form}
                yesLabel={Register.networkYes}
                noLabel={Register.networkNo}
                hint={Register.networkHint}
                className="sm:col-span-2 flex flex-col items-center text-center mt-2 [&>p]:max-w-lg"
                required
              />
            </div>
            <FormField
              control={form.control}
              name="accept_terms"
              render={({ field }) => (
                <FormItem className="mt-6 flex flex-col items-center">
                  <div className="flex items-center justify-center gap-2">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={(checked) =>
                          field.onChange(checked === true)
                        }
                      />
                    </FormControl>
                    <FormLabel className="text-sm font-normal leading-snug cursor-pointer">
                      {Register.acceptTermsPrefix}
                      <CustomLink
                        href="/terms-of-use"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 hover:text-blue-700 underline"
                      >
                        {Register.termsOfUse}
                      </CustomLink>
                      {Register.acceptTermsAnd}
                      <CustomLink
                        href="/privacy-policy"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 hover:text-blue-700 underline"
                      >
                        {Register.privacyPolicy}
                      </CustomLink>
                      .
                      <span className="text-red-500 ml-1" aria-hidden="true">
                        *
                      </span>
                    </FormLabel>
                  </div>
                  <FormMessage className="text-center" />
                </FormItem>
              )}
            />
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
