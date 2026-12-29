"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import { section_subtitle, section_title } from "@/styles/tailwind_classes";

export type FaqItem = {
  question: string;
  answer: string;
};

export type FaqSection = {
  heading: string;
  items: FaqItem[];
};

interface FaqAccordionProps {
  title: string;
  subtitle?: string;
  sections: FaqSection[];
  searchPlaceholder?: string;
  noResults?: string;
  resultsCount?: string;
  resultsCountSg?: string;
}

const normalizeText = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const URL_SPLIT_REGEX = /(https?:\/\/[^\s)]+)/g;

const renderAnswerWithLinks = (answer: string): React.ReactNode => {
  const parts = answer.split(URL_SPLIT_REGEX);
  return parts.map((part, idx) =>
    part.startsWith("http://") || part.startsWith("https://") ? (
      <a
        key={idx}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        className="text-cabgen-200 dark:text-cabgen-300 underline underline-offset-2 hover:opacity-80 break-all"
      >
        {part}
      </a>
    ) : (
      part
    ),
  );
};

const FaqAccordion = ({
  title,
  subtitle,
  sections,
  searchPlaceholder = "Search...",
  noResults = "No results found.",
  resultsCount = "{count} results",
  resultsCountSg = "{count} result",
}: FaqAccordionProps) => {
  const [query, setQuery] = useState("");
  const normalizedQuery = normalizeText(query.trim());

  const filteredSections = useMemo(() => {
    if (!normalizedQuery) return sections;
    return sections
      .map((section) => ({
        ...section,
        items: section.items.filter(
          (item) =>
            normalizeText(item.question).includes(normalizedQuery) ||
            normalizeText(item.answer).includes(normalizedQuery),
        ),
      }))
      .filter((section) => section.items.length > 0);
  }, [sections, normalizedQuery]);

  const totalMatches = useMemo(
    () => filteredSections.reduce((sum, s) => sum + s.items.length, 0),
    [filteredSections],
  );
  const showCount = Boolean(normalizedQuery) && totalMatches > 0;
  const autoExpand = showCount && totalMatches <= 5;

  return (
    <div className="w-full max-w-3xl mx-auto">
      <h2 className={`${section_title} text-center mb-6`}>{title}</h2>
      {subtitle && (
        <p className="text-center text-lg text-muted-foreground mb-8">
          {subtitle}
        </p>
      )}

      <div className={`relative ${showCount ? "mb-3" : "mb-10"}`}>
        <Search
          size={18}
          aria-hidden="true"
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="w-full rounded-lg border border-border bg-card pl-10 pr-10 py-2.5 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cabgen-200 transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cabgen-200"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {showCount && (
        <p className="text-sm text-muted-foreground mb-6" aria-live="polite">
          {(totalMatches === 1 ? resultsCountSg : resultsCount).replace(
            "{count}",
            String(totalMatches),
          )}
        </p>
      )}

      {filteredSections.length === 0 ? (
        <p className="text-center text-muted-foreground py-8">{noResults}</p>
      ) : (
        <div className="space-y-10">
          {filteredSections.map((section) => (
            <div key={section.heading}>
              <h3 className={`${section_subtitle} uppercase mb-4`}>
                {section.heading}
              </h3>

              <div className="space-y-2">
                {section.items.map((item) => (
                  <details
                    key={`${item.question}-${autoExpand ? "open" : "closed"}`}
                    open={autoExpand || undefined}
                    className="group rounded-lg border border-border bg-card open:bg-muted/50 transition-colors"
                  >
                    <summary className="flex items-center justify-between gap-2 px-4 py-3 text-left cursor-pointer list-none select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cabgen-200 [&::marker]:hidden [&::-webkit-details-marker]:hidden">
                      <span className="flex-1 font-medium text-foreground">
                        {item.question}
                      </span>
                      <ChevronDown
                        size={18}
                        className="text-muted-foreground transition-transform duration-200 group-open:rotate-180"
                      />
                    </summary>
                    <div className="px-4 pb-4 text-base text-muted-foreground whitespace-pre-line leading-6">
                      {renderAnswerWithLinks(item.answer)}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FaqAccordion;
