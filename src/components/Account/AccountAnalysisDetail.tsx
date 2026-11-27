"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Download, ExternalLink, Loader2 } from "lucide-react";
import { section_btn } from "@/styles/tailwind_classes";
import { saveBlob, openBlob } from "@/utils/downloadFile";
import { toast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip";
import { useLanguage } from "@/redux/LanguageContext";
import { getTranslateClient } from "@/lib/getTranslateClient";
import Loading from "@/components/General/Loading";
import Message from "@/components/General/Message";
import {
  AcquiredResistanceCell,
  MutationsCell,
  PlasmidCell,
  VfdbCell,
} from "@/components/Analysis/VirulenceCells";
import {
  groupAcquiredResistance,
  parsePlasmids,
  parseVfdb,
  toListEntries,
} from "@/utils/parseVirulenceMetrics";
import {
  useGetAdminAnalysisByIDQuery,
  useLazyGetAdminAnalysisZipQuery,
  useLazyGetAdminAnalysisFastQCQuery,
} from "@/redux/services/admin/adminAnalysesService";
import {
  useGetAnalysisByIDQuery,
  useLazyGetAnalysisZipQuery,
  useLazyGetAnalysisFastQCQuery,
  type AnalysisResponse,
} from "@/redux/services/analyses/analysesService";
import { useAuth } from "@/redux/AuthContext";

const formatValue = (value: unknown): string => {
  if (value === undefined || value === null) return "";
  if (Array.isArray(value)) return value.length ? value.join(", ") : "";
  return String(value);
};

const VirulenceSummary: React.FC<{
  metrics: AnalysisResponse["metrics"];
  dict: ReturnType<typeof getTranslateClient>["dictionary"]["Account"]["analyses"]["detail"]["metrics"];
}> = ({ metrics, dict }) => {
  const resistanceCount = groupAcquiredResistance(
    metrics?.acquired_resistance,
  ).reduce((acc, g) => acc + g.genes.length, 0);
  const mutationCount =
    toListEntries(metrics?.poli_mutations).length +
    toListEntries(metrics?.other_mutations).length;
  const plasmidCount = parsePlasmids(metrics?.plasmid).length;
  const vfdbCount = parseVfdb(metrics?.vfdb).length;

  const items = [
    { label: dict.acquiredResistance, count: resistanceCount },
    { label: dict.poliMutations, count: toListEntries(metrics?.poli_mutations).length },
    { label: dict.otherMutations, count: toListEntries(metrics?.other_mutations).length },
    { label: dict.plasmid, count: plasmidCount },
    { label: dict.vfdb, count: vfdbCount },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
      {items.map(({ label, count }) => (
        <div
          key={label}
          className="rounded-lg border border-border bg-card p-3 text-center shadow-sm"
        >
          <div className="text-2xl font-semibold text-cabgen-200">{count}</div>
          <div className="text-xs text-muted-foreground leading-tight">{label}</div>
        </div>
      ))}
    </div>
  );
};

const VirulenceCard: React.FC<{
  title: string;
  description?: string;
  expanded?: boolean;
  children: React.ReactNode;
}> = ({ title, description, expanded = true, children }) => (
  <div className="bg-card rounded-lg shadow-md border border-border overflow-hidden mb-6">
    <div className="px-4 py-3 border-b border-border bg-muted/50">
      <h2 className="font-semibold text-foreground">
        {description ? (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="cursor-help text-cabgen-200 dark:text-cabgen-300 hover:text-cabgen-300">
                  {title}
                </span>
              </TooltipTrigger>
              <TooltipContent side="right">{description}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          title
        )}
      </h2>
    </div>
    {expanded && <div className="p-4">{children}</div>}
  </div>
);

const MetricsSection: React.FC<{
  title: string;
  rows: {
    label: string;
    value?: unknown;
    render?: React.ReactNode;
    description?: string;
  }[];
}> = ({ title, rows }) => (
  <div className="bg-card rounded-lg shadow-md border border-border overflow-x-auto mb-6 min-w-0">
    <div className="px-4 py-3 border-b border-border bg-muted/50">
      <h2 className="font-semibold text-foreground">{title}</h2>
    </div>
    <table className="w-full text-sm min-w-full">
      <tbody>
        {rows.map(({ label, value, render, description }) => {
          const formatted = formatValue(value);
          return (
            <tr key={label} className="border-b border-border last:border-0">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground sm:whitespace-nowrap bg-muted/50 w-1/3 align-top">
                {description ? (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="cursor-help text-cabgen-200 dark:text-cabgen-300 hover:text-cabgen-300">
                          {label}
                        </span>
                      </TooltipTrigger>
                      <TooltipContent side="right">{description}</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                ) : label}
              </th>
              <td className="px-4 py-3 text-foreground break-words min-w-0 align-top">
                {render ?? formatted ?? "—"}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

const AccountAnalysisDetail = () => {
  const router = useRouter();
  const lang = useLanguage();
  const params = useParams();
  const searchParams = useSearchParams();
  const id = params.id as string;
  const backPath = searchParams.get("from") === "admin"
    ? "/account/admin/analyses"
    : "/account/analysis";

  const {
    dictionary: { Account: AccountDict, Errors },
  } = getTranslateClient(lang);
  const dict = AccountDict.analyses;
  const detailDict = dict.detail;
  const metricsDict = detailDict.metrics;
  const desc = metricsDict.desc;
  const analysisTypeDict = AccountDict.option.analysis_type;

  const { user, isLoading: authLoading } = useAuth();
  const isAdmin = user?.user_role === "Admin";

  const adminQuery = useGetAdminAnalysisByIDQuery([id, lang], {
    skip: authLoading || !isAdmin,
  });
  const userQuery = useGetAnalysisByIDQuery([id, lang], {
    skip: authLoading || isAdmin,
  });

  const [getAdminZip, { isLoading: adminZipLoading }] =
    useLazyGetAdminAnalysisZipQuery();
  const [getUserZip, { isLoading: userZipLoading }] =
    useLazyGetAnalysisZipQuery();
  const [getAdminFastQC] = useLazyGetAdminAnalysisFastQCQuery();
  const [getUserFastQC] = useLazyGetAnalysisFastQCQuery();
  const getZip = isAdmin ? getAdminZip : getUserZip;
  const getFastQC = isAdmin ? getAdminFastQC : getUserFastQC;
  const downloadingZip = adminZipLoading || userZipLoading;
  const [openingFastqc, setOpeningFastqc] = useState<
    "fastqc1" | "fastqc2" | null
  >(null);
  const [virulenceExpanded, setVirulenceExpanded] = useState(true);

  const { data: analysis } = isAdmin ? adminQuery : userQuery;
  const error = isAdmin ? adminQuery.error : userQuery.error;
  const isLoading = authLoading || adminQuery.isLoading || userQuery.isLoading;

  const { genomicRows, speciesRows, versionsRows } =
    useMemo(() => {
      const translateMlst = (val: string | null | undefined): string => {
        if (!val) return "—";
        if (val === "Not available for this species") return metricsDict.mlstNotAvailable;
        if (val.includes("(New ST)")) return val.replace("(New ST)", metricsDict.mlstNewST);
        return val;
      };
      if (!analysis?.metrics) {
        return {
          genomicRows: [],
          speciesRows: [],
          virulenceRows: [],
          versionsRows: [],
        };
      }
      const m = analysis.metrics;
      return {
        genomicRows: [
          {
            label: metricsDict.completeness,
            value:
              m.completeness != null
                ? `${Number(m.completeness).toFixed(2)}%`
                : "—",
            description: desc.completeness,
          },
          {
            label: metricsDict.n50,
            value:
              m.n50 != null ? `${Number(m.n50).toLocaleString(lang)} bp` : "—",
            description: desc.n50,
          },
          {
            label: metricsDict.genomeSize,
            value:
              m.genome_size != null
                ? `${Number(m.genome_size).toLocaleString(lang)} bp`
                : "—",
            description: desc.genomeSize,
          },
          {
            label: metricsDict.contigs,
            value:
              m.contigs != null ? Number(m.contigs).toLocaleString(lang) : "—",
            description: desc.contigs,
          },
          {
            label: metricsDict.coverage,
            value:
              m.coverage != null ? `${Number(m.coverage).toFixed(2)}x` : "—",
            description: desc.coverage,
          },
          {
            label: metricsDict.contamination,
            value:
              m.contamination != null
                ? `${Number(m.contamination).toFixed(2)}%`
                : "—",
            description: desc.contamination,
          },
        ],
        speciesRows: [
          { label: metricsDict.identifiedSpecies, value: m.primary_species, description: desc.identifiedSpecies },
          {
            label: metricsDict.secondarySpecies,
            value: m.secondary_species || "—",
            description: desc.secondarySpecies,
          },
          { label: metricsDict.mlst, value: translateMlst(m.mlst), description: desc.mlst },
        ],
        versionsRows: (m.versions ?? []).map((v) => ({
          label: v.name,
          value: v.version,
        })),
      };
    }, [analysis?.metrics, metricsDict, desc, lang]);
  const statusLabel =
    (dict.statusValues as Record<string, string>)[
      analysis?.status.toLowerCase() ?? ""
    ] ?? analysis?.status;

  const typeLabel =
    (analysisTypeDict as Record<string, string>)[
      analysis?.type.toLowerCase() ?? ""
    ] ?? analysis?.type;

  const zipReady =
    !!analysis?.results_zip_path && analysis?.status.toLowerCase() === "done";
  const fastqcReady = analysis?.status.toLowerCase() === "done";

  if (isLoading) {
    return (
      <div className="w-full flex justify-center py-16">
        <Loading />
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="w-full">
        <button
          onClick={() => router.push(backPath)}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-cabgen-200 dark:hover:text-cabgen-300 mb-4"
        >
          <ArrowLeft size={16} /> {detailDict.back}
        </button>
        <Message
          msg={error ? String(error) : detailDict.title}
          type="error"
          timeout={false}
        />
      </div>
    );
  }

  return (
    <div className="w-full">
      <button
        onClick={() => router.push(backPath)}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-cabgen-200 dark:hover:text-cabgen-300 mb-4"
      >
        <ArrowLeft size={16} /> {detailDict.back}
      </button>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">
            {analysis.sample || detailDict.title}
          </h1>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{typeLabel}</span>
            <Badge
              variant={
                analysis.status.toLowerCase() as
                  | "pending"
                  | "running"
                  | "done"
                  | "failed"
              }
            >
              {statusLabel}
            </Badge>
          </div>
        </div>
        {zipReady && (
          <button
            type="button"
            disabled={downloadingZip}
            onClick={() => {
              if (downloadingZip) return;
              getZip(id)
                .unwrap()
                .then((blob) =>
                  saveBlob(
                    blob,
                    `${(analysis?.sample ?? "results").replace(/[\/\\]/g, "-")}.zip`,
                  ),
                )
                .catch(() =>
                  toast({
                    description: Errors.downloadError,
                    variant: "destructive",
                  }),
                );
            }}
            className={`${section_btn} inline-flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {downloadingZip ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Download size={18} />
            )}
            {downloadingZip ? detailDict.downloading : detailDict.downloadResults}
          </button>
        )}
      </div>

      {analysis.error_message && (
        <div className="mb-5">
          <Message msg={analysis.error_message} type="error" timeout={false} />
        </div>
      )}

      <div className="bg-card rounded-lg shadow-md border border-border overflow-x-auto mb-6">
        <div className="px-4 py-3 border-b border-border bg-muted/50">
          <h2 className="font-semibold text-foreground">{detailDict.fastqc}</h2>
        </div>
        <div className="p-4 flex flex-col sm:flex-row gap-3">
          {fastqcReady && analysis.fastqc1 ? (
            <button
              type="button"
              disabled={openingFastqc === "fastqc1"}
              onClick={() => {
                if (openingFastqc) return;
                setOpeningFastqc("fastqc1");
                getFastQC([id, "fastqc1"])
                  .unwrap()
                  .then(openBlob)
                  .catch(() =>
                    toast({
                      description: Errors.viewError,
                      variant: "destructive",
                    }),
                  )
                  .finally(() => setOpeningFastqc(null));
              }}
              className="inline-flex items-center gap-1.5 text-cabgen-200 dark:text-cabgen-300 hover:text-cabgen-300 hover:underline cursor-pointer bg-transparent border-0 p-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {openingFastqc === "fastqc1" ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <ExternalLink size={16} />
              )}
              {detailDict.fastqc1}
            </button>
          ) : (
            <span className="text-muted-foreground">{detailDict.fastqc1} —</span>
          )}
          {fastqcReady && analysis.fastqc2 ? (
            <button
              type="button"
              disabled={openingFastqc === "fastqc2"}
              onClick={() => {
                if (openingFastqc) return;
                setOpeningFastqc("fastqc2");
                getFastQC([id, "fastqc2"])
                  .unwrap()
                  .then(openBlob)
                  .catch(() =>
                    toast({
                      description: Errors.viewError,
                      variant: "destructive",
                    }),
                  )
                  .finally(() => setOpeningFastqc(null));
              }}
              className="inline-flex items-center gap-1.5 text-cabgen-200 dark:text-cabgen-300 hover:text-cabgen-300 hover:underline cursor-pointer bg-transparent border-0 p-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {openingFastqc === "fastqc2" ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <ExternalLink size={16} />
              )}
              {detailDict.fastqc2}
            </button>
          ) : (
            <span className="text-muted-foreground">{detailDict.fastqc2} —</span>
          )}
        </div>
      </div>

      <MetricsSection title={detailDict.genomic} rows={genomicRows} />
      <MetricsSection title={detailDict.species} rows={speciesRows} />

      {analysis.metrics && (
        <>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">
              {detailDict.virulence}
            </h2>
            <button
              type="button"
              onClick={() => setVirulenceExpanded((v) => !v)}
              className="rounded-md border border-border bg-card px-3 py-1.5 text-sm text-foreground hover:bg-muted transition-colors"
            >
              {virulenceExpanded
                ? metricsDict.virulenceUi.collapseAll
                : metricsDict.virulenceUi.expandAll}
            </button>
          </div>

          <VirulenceSummary metrics={analysis.metrics} dict={metricsDict} />

          <VirulenceCard
            title={metricsDict.acquiredResistance}
            description={desc.acquiredResistance}
            expanded={virulenceExpanded}
          >
            <AcquiredResistanceCell
              value={analysis.metrics.acquired_resistance}
              dict={metricsDict}
            />
          </VirulenceCard>
          <VirulenceCard
            title={metricsDict.poliMutations}
            description={desc.poliMutations}
            expanded={virulenceExpanded}
          >
            <MutationsCell
              value={analysis.metrics.poli_mutations}
              dict={metricsDict}
              highlight
            />
          </VirulenceCard>
          <VirulenceCard
            title={metricsDict.otherMutations}
            description={desc.otherMutations}
            expanded={virulenceExpanded}
          >
            <MutationsCell
              value={analysis.metrics.other_mutations}
              dict={metricsDict}
            />
          </VirulenceCard>
          <VirulenceCard
            title={metricsDict.plasmid}
            description={desc.plasmid}
            expanded={virulenceExpanded}
          >
            <PlasmidCell value={analysis.metrics.plasmid} dict={metricsDict} />
          </VirulenceCard>
          <VirulenceCard
            title={metricsDict.vfdb}
            description={desc.vfdb}
            expanded={virulenceExpanded}
          >
            <VfdbCell value={analysis.metrics.vfdb} dict={metricsDict} />
          </VirulenceCard>
        </>
      )}

      {versionsRows.length > 0 && (
        <MetricsSection title={detailDict.versions} rows={versionsRows} />
      )}
    </div>
  );
};

export default AccountAnalysisDetail;
