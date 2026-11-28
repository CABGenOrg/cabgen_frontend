"use client";

import React, { useEffect } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  section_btn,
  input_class,
  label_class,
} from "@/styles/tailwind_classes";
import CustomLink from "@/components/common/CustomLink";
import OptimizedImage from "@/components/common/OptimizedImage";
import { useLoginMutation } from "@/redux/services/auth/authService";
import { useRouter } from "next/navigation";
import LoadingButton from "@/components/forms/LoadingButton";
import {
  Form,
  FormItem,
  FormLabel,
  FormMessage,
  FormControl,
  FormField,
} from "@/components/ui/form";
import Message from "@/components/common/Message";
import PasswordInput from "@/components/forms/PasswordInput";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";

const LoginForm = () => {
  const lang = useLanguage();
  const {
    dictionary: { Login, Errors },
  } = getTranslateClient(lang);

  const LoginFormSchema = z.object({
    username: z.string().min(1, Login.usernameFieldValidation),
    password: z.string().min(1, Login.passwordFieldValidation),
  });

  type FormData = z.infer<typeof LoginFormSchema>;

  const form = useForm<FormData>({
    resolver: zodResolver(LoginFormSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const [login, { isLoading, error, isSuccess }] = useLoginMutation();
  const router = useRouter();

  const onSubmit: SubmitHandler<FormData> = async (loginData) => {
    await login(loginData);
  };

  useEffect(() => {
    if (isSuccess && !error) {
      form.reset();
      router.push(`/${lang}/account`);
    }
  }, [isSuccess, error, form, lang, router]);

  return (
    <div className="mx-5 py-10 px-5 2xl:w-[30%] lg:w-[40%] md:w-[60%] bg-muted rounded-lg">
      <div className="flex flex-col justify-center items-center py-6 sm:px-8 px-2">
        <div className="flex flex-row justify-center items-center">
          <OptimizedImage
            src="/Home/signature_cabgen_dark.png"
            alt="Cabgen logo"
            width={400}
            height={200}
            sizes="(max-width: 640px) 66vw, 30vw"
            priority
            className="object-cover sm:w-6/12 w-2/3 mb-5"
          />
        </div>
        <Form {...form}>
          <form className="mx-2 w-full" onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid grid-cols-1 gap-x-6 gap-y-4">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => {
                  return (
                    <FormItem>
                      <FormLabel className={label_class}>
                        {Login.usernameField}
                        <span className="text-red-500 ml-0.5">*</span>
                      </FormLabel>
                      <FormControl>
                        <input type="text" className={input_class} autoComplete="username" {...field} />
                      </FormControl>
                      <FormMessage className="text-red-600" />
                    </FormItem>
                  );
                }}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => {
                  return (
                    <FormItem>
                      <FormLabel className={label_class}>
                        {Login.passwordField}
                        <span className="text-red-500 ml-0.5">*</span>
                      </FormLabel>
                      <FormControl>
                        <PasswordInput
                          field={field}
                          autoComplete="current-password"
                        />
                      </FormControl>
                      <FormMessage className="text-red-600" />
                    </FormItem>
                  );
                }}
              />
            </div>
            <div className="flex justify-center items-center mt-4">
              <LoadingButton
                className={section_btn}
                type="submit"
                loading={isLoading}
              >
                {Login.loginBtn}
              </LoadingButton>
            </div>
            <div className="text-center 2xl:text-lg mt-3">
              <p>
                {Login.formFooter1}
                <CustomLink
                  href="/register"
                  className="text-blue-500 hover:text-blue-700"
                >
                  {Login.formFooter2}
                </CustomLink>
              </p>
              <p className="mt-1">
                <CustomLink
                  href="/forgot-password"
                  className="text-blue-500 hover:text-blue-700"
                >
                  {Login.forgotPassword}
                </CustomLink>
              </p>
              {error && (
                <Message
                  msg={
                    typeof error === "string" && error === "internalServer"
                      ? Errors[error]
                      : String(error)
                  }
                  type="error"
                />
              )}
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default LoginForm;
