"use client";

import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  disabled?: boolean;
}

export function getPageNumbers(
  current: number,
  total: number,
): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | "ellipsis"> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("ellipsis");
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }
  if (end < total - 1) pages.push("ellipsis");
  pages.push(total);
  return pages;
}

const Pagination = ({
  page,
  totalPages,
  onChange,
  disabled = false,
}: PaginationProps) => {
  const lang = useLanguage();
  const {
    dictionary: { General },
  } = getTranslateClient(lang);
  const dict = General.pagination as {
    first?: string;
    previous: string;
    next: string;
    last?: string;
    page: string;
  };

  if (totalPages <= 1) return null;

  const firstLabel = dict.first ?? "First page";
  const lastLabel = dict.last ?? "Last page";
  const pageNumbers = getPageNumbers(page, totalPages);

  return (
    <nav aria-label="Pagination" className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
      <span className="text-sm text-muted-foreground whitespace-nowrap mr-1">
        {dict.page
          .replace("{page}", String(page))
          .replace("{total}", String(totalPages))}
      </span>
      <Button
        variant="outline"
        size="sm"
        aria-label={firstLabel}
        title={firstLabel}
        disabled={disabled || page <= 1}
        onClick={() => onChange(1)}
      >
        <ChevronsLeft className="h-4 w-4" />
      </Button>
      <Button
        variant="outline"
        size="sm"
        aria-label={dict.previous}
        title={dict.previous}
        disabled={disabled || page <= 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>
      {pageNumbers.map((item, idx) =>
        item === "ellipsis" ? (
          <span
            key={`ellipsis-${idx}`}
            aria-hidden="true"
            className="hidden sm:inline-flex px-1 text-sm text-muted-foreground select-none"
          >
            ...
          </span>
        ) : (
          <Button
            key={item}
            variant={item === page ? "default" : "outline"}
            size="sm"
            aria-current={item === page ? "page" : undefined}
            disabled={disabled || item === page}
            onClick={() => onChange(item)}
            className={`hidden sm:inline-flex min-w-8 px-2 ${
              item === page
                ? "bg-cabgen-200 text-white hover:bg-cabgen-300 disabled:opacity-100"
                : ""
            }`}
          >
            {item}
          </Button>
        ),
      )}
      <Button
        variant="outline"
        size="sm"
        aria-label={dict.next}
        title={dict.next}
        disabled={disabled || page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
      <Button
        variant="outline"
        size="sm"
        aria-label={lastLabel}
        title={lastLabel}
        disabled={disabled || page >= totalPages}
        onClick={() => onChange(totalPages)}
      >
        <ChevronsRight className="h-4 w-4" />
      </Button>
    </nav>
  );
};

export default Pagination;
