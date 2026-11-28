"use client";

import type { FieldPath, FieldValues, UseFormReturn } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { label_class } from "@/styles/tailwind_classes";

interface BinaryToggleFieldProps<TFieldValues extends FieldValues> {
  name: FieldPath<TFieldValues>;
  label: string;
  form: UseFormReturn<TFieldValues>;
  yesLabel: string;
  noLabel: string;
  hint?: string;
  required?: boolean;
  className?: string;
}

const BinaryToggleField = <TFieldValues extends FieldValues>({
  name,
  label,
  form,
  yesLabel,
  noLabel,
  hint,
  required,
  className,
}: BinaryToggleFieldProps<TFieldValues>) => (
  <FormField
    control={form.control}
    name={name}
    render={({ field }) => (
      <FormItem className={className}>
        <FormLabel className={label_class}>
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </FormLabel>
        <FormControl>
          <div
            role="group"
            className="inline-flex rounded-md border border-border overflow-hidden"
          >
            <button
              type="button"
              aria-pressed={field.value === "yes"}
              onClick={() => field.onChange("yes")}
              className={`px-5 py-2 text-base transition-colors ${
                field.value === "yes"
                  ? "bg-cabgen-200 text-white"
                  : "bg-card text-foreground hover:bg-accent"
              }`}
            >
              {yesLabel}
            </button>
            <button
              type="button"
              aria-pressed={field.value === "no"}
              onClick={() => field.onChange("no")}
              className={`px-5 py-2 text-base border-l border-border transition-colors ${
                field.value === "no"
                  ? "bg-cabgen-200 text-white"
                  : "bg-card text-foreground hover:bg-accent"
              }`}
            >
              {noLabel}
            </button>
          </div>
        </FormControl>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        <FormMessage className="text-red-600" />
      </FormItem>
    )}
  />
);

export default BinaryToggleField;
