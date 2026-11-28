"use client";

import type { FieldPath, FieldValues, UseFormReturn } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { input_class, label_class } from "@/styles/tailwind_classes";
import { useLanguage } from "@/providers/LanguageContext";
import PasswordInput from "@/components/forms/PasswordInput";

interface TextFieldProps<TFieldValues extends FieldValues> {
  name: FieldPath<TFieldValues>;
  label: string;
  form: UseFormReturn<TFieldValues>;
  type?: string;
  required?: boolean;
  autoComplete?: string;
}

const TextField = <TFieldValues extends FieldValues>({
  name,
  label,
  form,
  type = "text",
  required,
  autoComplete,
}: TextFieldProps<TFieldValues>) => {
  const lang = useLanguage();
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className={label_class}>
            {label}
            {required && <span className="text-red-500 ml-0.5">*</span>}
          </FormLabel>
          <FormControl>
            {type === "password" ? (
              <PasswordInput
                field={{ ...field, value: field.value ?? "" }}
                autoComplete={autoComplete}
              />
            ) : (
              <input
                type={type}
                lang={type === "date" ? lang : undefined}
                autoComplete={autoComplete}
                className={input_class}
                {...field}
                value={field.value ?? ""}
              />
            )}
          </FormControl>
          <FormMessage className="text-red-600" />
        </FormItem>
      )}
    />
  );
};

export default TextField;
