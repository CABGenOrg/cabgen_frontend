"use client";

import React, { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { input_class } from "@/styles/tailwind_classes";

interface SearchInputProps {
  onSearch: (term: string) => void;
  placeholder?: string;
  value?: string;
  clearLabel?: string;
}

const SearchInput = ({
  onSearch,
  placeholder = "Search...",
  value: externalValue,
  clearLabel = "Clear",
}: SearchInputProps) => {
  const [prevExternal, setPrevExternal] = useState(externalValue);
  const [value, setValue] = useState(externalValue ?? "");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  if (externalValue !== prevExternal) {
    setPrevExternal(externalValue);
    if (externalValue !== undefined) {
      setValue(externalValue);
    }
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = e.target.value;
    setValue(nextValue);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onSearch(nextValue), 300);
  };

  const handleClear = () => {
    clearTimeout(timer.current);
    setValue("");
    onSearch("");
  };

  return (
    <div className="relative mb-4">
      <Search
        size={16}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
      />
      <input
        type="text"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        className={`${input_class} pl-9 ${value ? "pr-9" : ""}`}
      />
      {value && (
        <button
          type="button"
          onClick={handleClear}
          aria-label={clearLabel}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cabgen-200"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
};

export default SearchInput;
