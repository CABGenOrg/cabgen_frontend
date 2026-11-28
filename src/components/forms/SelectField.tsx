"use client";

import type { FieldPath, FieldValues, UseFormReturn } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { SmartSelect } from "@/components/forms/SmartSelect";
import { label_class } from "@/styles/tailwind_classes";

interface SelectFieldProps<TFieldValues extends FieldValues> {
  name: FieldPath<TFieldValues>;
  label: string;
  form: UseFormReturn<TFieldValues>;
  options: { value: string; label: string }[];
  placeholder: string;
  required?: boolean;
}

const SelectField = <TFieldValues extends FieldValues>({
  name,
  label,
  form,
  options,
  placeholder,
  required,
}: SelectFieldProps<TFieldValues>) => (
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
          <SmartSelect
            value={field.value ?? ""}
            onChange={field.onChange}
            options={options}
            placeholder={placeholder}
          />
        </FormControl>
        <FormMessage className="text-red-600" />
      </FormItem>
    )}
  />
);

export default SelectField;
