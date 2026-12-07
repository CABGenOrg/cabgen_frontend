"use client";

import React from "react";
import { cn } from "@/lib/utils";
import CustomLink from "@/components/common/CustomLink";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost" | "danger" | "success" | "info";
  icon: React.ReactNode;
  label: string;
  href?: string;
}

const IconButton = ({
  variant = "ghost",
  icon,
  label,
  href,
  className,
  ...props
}: IconButtonProps) => {
  const classes = cn(
    "h-8 w-8 sm:h-10 sm:w-10 inline-flex items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2",
    variant === "primary" &&
      "bg-cabgen-400 text-white hover:bg-cabgen-300 focus-visible:ring-cabgen-200",
    variant === "ghost" &&
      "text-muted-foreground hover:text-cabgen-200 dark:hover:text-cabgen-300 hover:bg-accent focus-visible:ring-cabgen-200",
    variant === "danger" &&
      "text-muted-foreground hover:text-red-600 hover:bg-red-50 focus-visible:ring-red-400",
    variant === "success" &&
      "text-green-600 hover:bg-green-50 focus-visible:ring-green-400",
    variant === "info" &&
      "text-blue-600 hover:bg-blue-50 focus-visible:ring-blue-400",
    className,
  );

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {href ? (
          <CustomLink
            href={href}
            aria-label={label}
            disabled={props.disabled}
            className={classes}
          >
            {icon}
          </CustomLink>
        ) : (
          <button
            type="button"
            aria-label={label}
            className={classes}
            {...props}
          >
            {icon}
          </button>
        )}
      </TooltipTrigger>
      <TooltipContent side="top">
        <p>{label}</p>
      </TooltipContent>
    </Tooltip>
  );
};

export default IconButton;
