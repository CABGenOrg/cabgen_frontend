"use client";

import React from "react";
import { formatApiError } from "@/utils/formatApiError";
import { useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  section_btn,
  input_class,
  label_class,
} from "@/styles/tailwind_classes";
import {
  Form,
  FormItem,
  FormLabel,
  FormMessage,
  FormControl,
  FormField,
} from "@/components/ui/form";
import OptimizedImage from "@/components/common/OptimizedImage";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import { useContactMutation } from "@/redux/services/contact/contactService";
import LoadingButton from "@/components/forms/LoadingButton";
import Message from "@/components/common/Message";
import { toast } from "@/hooks/use-toast";
import { useFormDraft } from "@/hooks/useFormDraft";

const ContactForm = () => {
  const lang = useLanguage();
  const {
    dictionary: { Contact, Errors },
  } = getTranslateClient(lang);

  const ContactFormSchema = z.object({
    name: z.string().min(1, Contact.nameFieldValidation),
    email: z
      .string()
      .min(1, Contact.emailFieldValidationNull)
      .email(Contact.emailFieldValidationValid),
    institution: z.string().min(1, Contact.institutionFieldValidation),
    subject: z.string().min(1, Contact.subjectFieldValidation),
    message: z.string().min(1, Contact.messageFieldValidation),
  });

  type FormData = z.infer<typeof ContactFormSchema>;

  const form = useForm<FormData>({
    resolver: zodResolver(ContactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      institution: "",
      subject: "",
      message: "",
    },
  });

  const { clearDraft } = useFormDraft(form, "contact");

  const [contact, { isLoading, error }] = useContactMutation();

  const onSubmit: SubmitHandler<FormData> = async (contactData: FormData) => {
    try {
      await contact(contactData).unwrap();
      clearDraft();
      form.reset();
      toast({ description: Contact.successMessage });
    } catch {}
  };

  return (
    <div className="w-full max-w-3xl py-8 px-6 sm:px-8 bg-card border border-border shadow-md rounded-xl">
      <div className="flex flex-col justify-center items-center">
        <div className="flex flex-row justify-center items-center mb-4">
          <OptimizedImage
            src="/Home/signature_cabgen_dark.png"
            alt="Cabgen logo"
            width={400}
            height={200}
            sizes="(max-width: 640px) 66vw, 240px"
            className="object-cover w-48 sm:w-56 h-auto"
          />
        </div>
        <div className="my-3">
          <p className="mt-2 text-lg leading-8 text-muted-foreground text-center font-light tracking-wider">
            {Contact.formSubtitle}
          </p>
        </div>
        <Form {...form}>
          <form
            className="mx-2 mt-2 w-full"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => {
                  return (
                    <FormItem>
                      <FormLabel className={label_class}>
                        {Contact.nameField}
                        <span className="text-red-500 ml-0.5">*</span>
                      </FormLabel>
                      <FormControl>
                        <input type="text" className={input_class} {...field} />
                      </FormControl>
                      <FormMessage className="text-red-600" />
                    </FormItem>
                  );
                }}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => {
                  return (
                    <FormItem>
                      <FormLabel className={label_class}>
                        {Contact.emailField}
                        <span className="text-red-500 ml-0.5">*</span>
                      </FormLabel>
                      <FormControl>
                        <input
                          type="email"
                          className={input_class}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-red-600" />
                    </FormItem>
                  );
                }}
              />
              <FormField
                control={form.control}
                name="institution"
                render={({ field }) => {
                  return (
                    <FormItem>
                      <FormLabel className={label_class}>
                        {Contact.institutionField}
                        <span className="text-red-500 ml-0.5">*</span>
                      </FormLabel>
                      <FormControl>
                        <input type="text" className={input_class} {...field} />
                      </FormControl>
                      <FormMessage className="text-red-600" />
                    </FormItem>
                  );
                }}
              />
              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => {
                  return (
                    <FormItem>
                      <FormLabel className={label_class}>
                        {Contact.subjectField}
                        <span className="text-red-500 ml-0.5">*</span>
                      </FormLabel>
                      <FormControl>
                        <input type="text" className={input_class} {...field} />
                      </FormControl>
                      <FormMessage className="text-red-600" />
                    </FormItem>
                  );
                }}
              />
            </div>
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => {
                return (
                  <FormItem>
                    <FormLabel className={label_class}>
                      {Contact.messageField}
                      <span className="text-red-500 ml-0.5">*</span>
                    </FormLabel>
                    <FormControl>
                      <textarea rows={7} className={`${input_class} resize-none`} {...field} />
                    </FormControl>
                    <FormMessage className="text-red-600" />
                  </FormItem>
                );
              }}
            />
            <div className="flex justify-center items-center mt-4">
              <LoadingButton
                className={section_btn}
                type="submit"
                loading={isLoading}
              >
                {Contact.sendBtn}
              </LoadingButton>
            </div>
            {error && (
              <Message
                msg={
                  formatApiError(error, Errors) ?? ""
                }
                type="error"
              />
            )}
          </form>
        </Form>
      </div>
    </div>
  );
};

export default ContactForm;
