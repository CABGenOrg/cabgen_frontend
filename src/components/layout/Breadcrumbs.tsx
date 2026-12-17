"use client";

import React from "react";
import { ChevronRight } from "lucide-react";
import CustomLink from "@/components/common/CustomLink";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

const Breadcrumbs = ({ items }: BreadcrumbsProps) => {
  return (
    <nav aria-label="Breadcrumb" className="mb-4">
      <ol className="flex items-center flex-wrap gap-1 text-sm text-muted-foreground">
        {items.map((item, idx) => (
          <li key={idx} className="flex items-center gap-1">
            {idx > 0 && <ChevronRight size={14} className="text-muted-foreground/60" />}
            {item.href ? (
              <CustomLink
                href={item.href}
                className="hover:text-cabgen-200 dark:hover:text-cabgen-300 transition-colors"
              >
                {item.label}
              </CustomLink>
            ) : (
              <span aria-current="page" className="text-foreground font-medium">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
