"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { input_class } from "@/styles/tailwind_classes";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";

const PasswordInput: React.FC<{
  field: Record<string, unknown>;
  autoComplete?: string;
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean | "true" | "false";
}> = ({ field, autoComplete, id, ...rest }) => {
  const [show, setShow] = useState(false);
  const lang = useLanguage();
  const gen = getTranslateClient(lang).dictionary.General;
  return (
    <div className="relative">
      <input
        type={show ? "text" : "password"}
        className={`${input_class} pr-11`}
        autoComplete={autoComplete}
        id={id}
        {...rest}
        {...field}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? gen.hidePassword : gen.showPassword}
        aria-pressed={show}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
      >
        {show ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </div>
  );
};

export default PasswordInput;
