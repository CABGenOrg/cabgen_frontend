"use client";

import React from "react";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import { Badge } from "@/components/ui/badge";
import Modal from "@/components/common/Modal";
import { formatDate } from "@/utils/formatters";
import { translateSentinel } from "@/utils/translateSentinel";
import { useGetCountriesQuery } from "@/redux/services/countries/countriesService";
import type { SampleResponse } from "@/redux/services/samples/samplesService";

const formatValue = (value: unknown): string => {
  if (value === undefined || value === null) return "";
  if (Array.isArray(value)) return value.length ? value.join(", ") : "";
  return String(value);
};

const SampleSection: React.FC<{
  title: string;
  rows: { label: string; value: unknown; variant?: "green" | "red" }[];
}> = ({ title, rows }) => (
  <div className="bg-card rounded-lg shadow-md border border-border overflow-x-auto mb-4 min-w-0">
    <div className="px-4 py-3 border-b border-border bg-muted/50">
      <h2 className="font-semibold text-foreground">{title}</h2>
    </div>
    <table className="w-full text-sm min-w-full">
      <tbody>
        {rows.map(({ label, value, variant }) => {
          const formatted = formatValue(value);
          return (
            <tr key={label} className="border-b border-border last:border-0">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground sm:whitespace-nowrap bg-muted/50 w-1/3">
                {label}
              </th>
              <td className="px-4 py-3 text-foreground break-words min-w-0">
                {variant ? (
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-base font-medium ${
                      variant === "green"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {formatted || "—"}
                  </span>
                ) : (
                  formatted || "—"
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

interface SampleDetailModalProps {
  open: boolean;
  onClose: () => void;
  sample: SampleResponse;
}

const SampleDetailModal = ({
  open,
  onClose,
  sample,
}: SampleDetailModalProps) => {
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict },
  } = getTranslateClient(lang);
  const dict = AccountDict.sequences;
  const detailDict = dict.detail;
  const optionDict = AccountDict.option;
  const { data: countries } = useGetCountriesQuery(lang, {
    skip: !open || !sample?.country_code,
  });
  const countryName =
    countries?.find((c) => c.value === sample?.country_code)?.label ??
    sample?.country_code;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={sample?.origin_code || detailDict.title}
    >
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <Badge variant="secondary">{detailDict.user}</Badge>
        <span>{sample?.user}</span>
      </div>

      <SampleSection
        title={detailDict.identity}
        rows={[
          { label: dict.originCode, value: sample?.origin_code },
          {
            label: dict.collectionDate,
            value: sample?.collection_date
              ? formatDate(sample.collection_date, lang)
              : "",
          },
          { label: dict.runNumber, value: sample?.run_number },
          {
            label: dict.runDate,
            value: sample?.run_date ? formatDate(sample.run_date, lang) : "",
          },
          {
            label: dict.network,
            value: sample?.in_network
              ? AccountDict.admin.activeValues.yes
              : AccountDict.admin.activeValues.no,
            variant: sample?.in_network ? "green" : "red",
          },
        ]}
      />

      <SampleSection
        title={detailDict.classification}
        rows={[
          { label: dict.origin, value: sample?.origin },
          { label: dict.sampleSource, value: sample?.sample_source },
          {
            label: dict.microorganism,
            value: translateSentinel(
              sample?.microorganism,
              "option.microorganism.other",
              optionDict.microorganism.other,
            ),
          },
          {
            label: dict.sequencer,
            value: translateSentinel(
              sample?.sequencer,
              "option.sequencer.other",
              optionDict.sequencer.other,
            ),
          },
          {
            label: dict.laboratory,
            value: translateSentinel(
              sample?.laboratory,
              "option.laboratory.other",
              optionDict.laboratory.other,
            ),
          },
          {
            label: dict.healthService,
            value: translateSentinel(
              sample?.health_service,
              "option.healthService.other",
              optionDict.healthService.other,
            ),
          },
        ]}
      />

      <SampleSection
        title={detailDict.personalInfo}
        rows={[
          { label: dict.gender, value: sample?.gender },
          {
            label: dict.dateOfBirth,
            value: sample?.date_of_birth
              ? formatDate(sample.date_of_birth, lang)
              : "",
          },
          { label: dict.country, value: countryName },
          {
            label: dict.city,
            value: translateSentinel(
              sample?.city,
              "Other",
              optionDict.city.other,
            ),
          },
        ]}
      />

      <SampleSection
        title={detailDict.files}
        rows={[
          { label: dict.fastq1, value: sample?.fastq1 },
          { label: dict.fastq2, value: sample?.fastq2 },
          { label: dict.fasta, value: sample?.fasta },
        ]}
      />
    </Modal>
  );
};

export default SampleDetailModal;
