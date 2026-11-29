"use client";

import React, { useState } from "react";
import { ExternalLink, Loader2 } from "lucide-react";
import { openBlob } from "@/utils/downloadFile";
import { toast } from "@/hooks/use-toast";

interface FastQCSectionProps {
  analysisId: string;
  fastqcReady: boolean;
  fastqc1: string | null | undefined;
  fastqc2: string | null | undefined;
  fetchFastQC: (args: [string, "fastqc1" | "fastqc2"]) => Promise<Blob>;
  labels: {
    title: string;
    fastqc1: string;
    fastqc2: string;
    viewError: string;
  };
}

export const FastQCSection: React.FC<FastQCSectionProps> = ({
  analysisId,
  fastqcReady,
  fastqc1,
  fastqc2,
  fetchFastQC,
  labels,
}) => {
  const [openingFastqc, setOpeningFastqc] = useState<
    "fastqc1" | "fastqc2" | null
  >(null);

  const handleOpen = (key: "fastqc1" | "fastqc2") => {
    if (openingFastqc) return;
    setOpeningFastqc(key);
    fetchFastQC([analysisId, key])
      .then(openBlob)
      .catch(() =>
        toast({ description: labels.viewError, variant: "destructive" }),
      )
      .finally(() => setOpeningFastqc(null));
  };

  const renderLink = (
    key: "fastqc1" | "fastqc2",
    hasFile: string | null | undefined,
    label: string,
  ) =>
    fastqcReady && hasFile ? (
      <button
        type="button"
        disabled={openingFastqc === key}
        onClick={() => handleOpen(key)}
        className="inline-flex items-center gap-1.5 text-cabgen-200 dark:text-cabgen-300 hover:text-cabgen-300 hover:underline cursor-pointer bg-transparent border-0 p-0 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {openingFastqc === key ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <ExternalLink size={16} />
        )}
        {label}
      </button>
    ) : (
      <span className="text-muted-foreground">{label} —</span>
    );

  return (
    <div className="bg-card rounded-lg shadow-md border border-border overflow-x-auto mb-6">
      <div className="px-4 py-3 border-b border-border bg-muted/50">
        <h2 className="font-semibold text-foreground">{labels.title}</h2>
      </div>
      <div className="p-4 flex flex-col sm:flex-row gap-3">
        {renderLink("fastqc1", fastqc1, labels.fastqc1)}
        {renderLink("fastqc2", fastqc2, labels.fastqc2)}
      </div>
    </div>
  );
};
