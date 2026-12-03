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
import { formatApiError } from "@/utils/formatApiError";
import { useUpdatePasswordMutation } from "@/redux/services/users/usersService";

interface ChangePasswordCardProps {
  dict: {
    changePassword: string;
    changePasswordDescription: string;
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
    save: string;
    changePasswordSuccess: string;
    validation: {
      required: string;
      match: string;
      passwordMinLength: string;
      passwordDifferent: string;
    };
  };
  errorsDict: Record<string, string>;
}

const ChangePasswordCard: React.FC<ChangePasswordCardProps> = ({
  dict,
  errorsDict,
}) => {
  const [updatePassword, { isLoading, error }] = useUpdatePasswordMutation();

  const passwordSchema = z
    .object({
      current_password: z.string().min(1, dict.validation.required),
      new_password: z
        .string()
        .min(1, dict.validation.required)
        .min(8, dict.validation.passwordMinLength),
      confirm_password: z.string().min(1, dict.validation.required),
    })
    .refine((data) => data.new_password === data.confirm_password, {
      message: dict.validation.match,
      path: ["confirm_password"],
    })
    .refine((data) => data.new_password !== data.current_password, {
      message: dict.validation.passwordDifferent,
      path: ["new_password"],
    });
  type PasswordFormData = z.infer<typeof passwordSchema>;

  const form = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      current_password: "",
      new_password: "",
      confirm_password: "",
    },
  });

  const onSubmit: SubmitHandler<PasswordFormData> = async (data) => {
    try {
      await updatePassword({
        current_password: data.current_password,
        new_password: data.new_password,
        confirm_password: data.confirm_password,
      }).unwrap();
      form.reset({
        current_password: "",
        new_password: "",
        confirm_password: "",
      });
      toast({ description: dict.changePasswordSuccess });
    } catch {}
  };

  const errorMessage = formatApiError(error, errorsDict);

  return (
    <div className="bg-card rounded-lg shadow-md border border-border p-6 mb-6">
      <h2 className="text-lg font-medium mb-1">{dict.changePassword}</h2>
      <p className="text-sm text-muted-foreground mb-4">
        {dict.changePasswordDescription}
      </p>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid sm:grid-cols-2 grid-cols-1 gap-x-6 gap-y-4">
            <TextField
              name="current_password"
              label={dict.currentPassword}
              form={form}
              type="password"
            />
            <TextField
              name="new_password"
              label={dict.newPassword}
              form={form}
              type="password"
            />
            <TextField
              name="confirm_password"
              label={dict.confirmPassword}
              form={form}
              type="password"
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
              {dict.save}
            </LoadingButton>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default ChangePasswordCard;
