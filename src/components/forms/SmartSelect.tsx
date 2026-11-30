"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Combobox, type ComboboxOption } from "@/components/forms/ComboBox";

const VIRTUALIZE_THRESHOLD = 200;

export function SmartSelect({
  value,
  onChange,
  options,
  placeholder,
  searchable,
}: {
  value: string;
  onChange: (value: string) => void;
  options: ComboboxOption[];
  placeholder: string;
  searchable?: boolean;
}) {
  if (searchable || options.length > VIRTUALIZE_THRESHOLD) {
    return (
      <Combobox
        value={value}
        onChange={onChange}
        options={options}
        placeholder={placeholder}
      />
    );
  }

  const selectedLabel = options.find((o) => o.value === value)?.label;

  const handleValueChange = (v: string) => {
    if (v === "") return;
    onChange(v);
  };

  return (
    <Select onValueChange={handleValueChange} value={value}>
      <SelectTrigger className="text-foreground hover:bg-accent focus-visible:ring-2 focus-visible:ring-cabgen-200 focus-visible:outline-none px-3.5 text-base 2xl:text-lg">
        <SelectValue placeholder={placeholder}>{selectedLabel}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
