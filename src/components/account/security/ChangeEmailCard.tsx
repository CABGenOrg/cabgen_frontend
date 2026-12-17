"use client";

import React from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form } from "@/components/ui/form";
import TextField from "@/components/forms/TextField";
import Message from "@/components/common/Message";
import LoadingButton from "@/components/forms/LoadingButton";
import { toast } from "@/hooks/use-toast";
import { useFormDraft } from "@/hooks/useFormDraft";
import { formatApiError } from "@/utils/formatApiError";
import { useRequestEmailUpdateMutation } from "@/redux/services/users/usersService";

interface ChangeEmailCardProps {
  dict: {
    changeEmail: string;
    changeEmailDescription: string;
    newEmail: string;
    confirmNewEmail: string;
    sendVerification: string;
    requestEmailSuccess: string;
    validation: { required: string; email: string; match: string };
  };
  errorsDict: Record<string, string>;
}

const ChangeEmailCard: React.FC<ChangeEmailCardProps> = ({
  dict,
  errorsDict,
}) => {
  const [requestEmailUpdate, { isLoading, error }] =
    useRequestEmailUpdateMutation();

  const emailSchema = z
    .object({
      new_email: z
        .string()
        .min(1, dict.validation.required)
        .email(dict.validation.email),
      confirm_new_email: z.string().min(1, dict.validation.required),
    })
    .refine((data) => data.new_email === data.confirm_new_email, {
      message: dict.validation.match,
      path: ["confirm_new_email"],
    });
  type EmailFormData = z.infer<typeof emailSchema>;

  const form = useForm<EmailFormData>({
    resolver: zodResolver(emailSchema),
    defaultValues: { new_email: "", confirm_new_email: "" },
  });

  const { clearDraft } = useFormDraft(form, "change-email");

  const onSubmit: SubmitHandler<EmailFormData> = async (data) => {
    try {
      await requestEmailUpdate({
        new_email: data.new_email,
        confirm_new_email: data.confirm_new_email,
      }).unwrap();
      clearDraft();
      form.reset();
      toast({ description: dict.requestEmailSuccess });
    } catch {}
  };

  const errorMessage = formatApiError(error, errorsDict);

  return (
    <div className="bg-card rounded-lg shadow-md border border-border p-6 mb-6">
      <h2 className="text-lg font-medium mb-1">{dict.changeEmail}</h2>
      <p className="text-sm text-muted-foreground mb-4">
        {dict.changeEmailDescription}
      </p>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid sm:grid-cols-2 grid-cols-1 gap-x-6 gap-y-4">
            <TextField
              name="new_email"
              label={dict.newEmail}
              form={form}
              type="email"
            />
            <TextField
              name="confirm_new_email"
              label={dict.confirmNewEmail}
              form={form}
              type="email"
            />
          </div>

          {errorMessage && (
            <div className="mt-4">
              <Message msg={errorMessage} type="error" />
            </div>
          )}

          <div className="flex justify-end mt-4">
            <LoadingButton
              type="submit"
              className="bg-cabgen-200 hover:bg-cabgen-100 rounded-lg py-2 px-6 text-base text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cabgen-200 focus-visible:ring-offset-2"
              loading={isLoading}
            >
              {dict.sendVerification}
            </LoadingButton>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default ChangeEmailCard;
