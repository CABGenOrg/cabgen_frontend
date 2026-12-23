"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { Download, Loader2 } from "lucide-react";
import { section_btn } from "@/styles/tailwind_classes";
import { saveBlob } from "@/utils/downloadFile";
import { toast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/providers/LanguageContext";
import { useAuth } from "@/providers/AuthContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import Loading from "@/components/common/Loading";
import Message from "@/components/common/Message";
import Modal from "@/components/common/Modal";
import SampleDetailModal from "@/components/account/samples/SampleDetailModal";
import {
  useGetAdminAnalysisByIDQuery,
  useLazyGetAdminAnalysisZipQuery,
  useLazyGetAdminAnalysisFastQCQuery,
} from "@/redux/services/admin/adminAnalysesService";
import {
  useGetAnalysisByIDQuery,
  useLazyGetAnalysisZipQuery,
  useLazyGetAnalysisFastQCQuery,
} from "@/redux/services/analyses/analysesService";
import { useGetAdminSampleByIDQuery } from "@/redux/services/admin/adminSamplesService";
import { useGetSampleByIDQuery } from "@/redux/services/samples/samplesService";
import { AcquiredResistanceCell } from "./AcquiredResistanceCell";
import { MutationsCell } from "./MutationsCell";
import { PlasmidCell } from "./PlasmidCell";
import { VfdbCell } from "./VfdbCell";
import { FastQCSection } from "./FastQCSection";
import {
  MetricsSection,
  VirulenceCard,
  VirulenceSummary,
} from "./MetricsSection";

const AccountAnalysisDetail = () => {
  const lang = useLanguage();
  const params = useParams();
  const id = params.id as string;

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
  const [virulenceExpanded, setVirulenceExpanded] = useState(true);
  const [sampleModalOpen, setSampleModalOpen] = useState(false);

  const { data: analysis } = isAdmin ? adminQuery : userQuery;
  const error = isAdmin ? adminQuery.error : userQuery.error;
  const isLoading = authLoading || adminQuery.isLoading || userQuery.isLoading;

  const sampleId = analysis?.sample_id ?? "";
  const adminSampleQuery = useGetAdminSampleByIDQuery(sampleId, {
    skip: !sampleModalOpen || authLoading || !isAdmin || !sampleId,
  });
  const userSampleQuery = useGetSampleByIDQuery(sampleId, {
    skip: !sampleModalOpen || authLoading || isAdmin || !sampleId,
  });
  const sampleQuery = isAdmin ? adminSampleQuery : userSampleQuery;

  const { genomicRows, speciesRows, versionsRows, databaseVersionsRows } =
    useMemo(() => {
    const translateMlst = (val: string | null | undefined): string => {
      if (!val) return "—";
      if (val === "Not available for this species")
        return metricsDict.mlstNotAvailable;
      if (val.includes("(New ST)"))
        return val.replace("(New ST)", metricsDict.mlstNewST);
      return val;
    };
    if (!analysis?.metrics) {
      return {
        genomicRows: [],
        speciesRows: [],
        versionsRows: [],
        databaseVersionsRows: [],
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
        {
          label: metricsDict.identifiedSpecies,
          value: m.primary_species,
          description: desc.identifiedSpecies,
        },
        {
          label: metricsDict.secondarySpecies,
          value: m.secondary_species || "—",
          description: desc.secondarySpecies,
        },
        {
          label: metricsDict.mlst,
          value: translateMlst(m.mlst),
          description: desc.mlst,
        },
      ],
      versionsRows: (m.versions ?? []).map((v) => ({
        label: v.name,
        value: v.version,
      })),
      databaseVersionsRows: (m.database_versions ?? []).map((v) => ({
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">
            {analysis.sample && analysis.sample_id ? (
              <button
                type="button"
                onClick={() => setSampleModalOpen(true)}
                title={AccountDict.sequences.viewSample}
                className="text-left text-foreground underline decoration-muted-foreground/40 underline-offset-4 hover:text-cabgen-200 hover:decoration-cabgen-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cabgen-200 rounded cursor-pointer"
              >
                {analysis.sample}
              </button>
            ) : (
              analysis.sample || detailDict.title
            )}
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

      <FastQCSection
        analysisId={id}
        fastqcReady={fastqcReady}
        fastqc1={analysis.fastqc1}
        fastqc2={analysis.fastqc2}
        fetchFastQC={(args) => getFastQC(args).unwrap()}
        labels={{
          title: detailDict.fastqc,
          fastqc1: detailDict.fastqc1,
          fastqc2: detailDict.fastqc2,
          viewError: Errors.viewError,
        }}
      />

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

      {databaseVersionsRows.length > 0 && (
        <MetricsSection
          title={detailDict.databaseVersions}
          rows={databaseVersionsRows}
        />
      )}

      {sampleModalOpen &&
        (sampleQuery.data ? (
          <SampleDetailModal
            open={sampleModalOpen}
            onClose={() => setSampleModalOpen(false)}
            sample={sampleQuery.data}
          />
        ) : (
          <Modal
            open={sampleModalOpen}
            onClose={() => setSampleModalOpen(false)}
            title={analysis.sample || AccountDict.sequences.detail.title}
          >
            {sampleQuery.isLoading || sampleQuery.isFetching ? (
              <div className="flex justify-center py-8">
                <Loading />
              </div>
            ) : (
              <Message
                msg={
                  sampleQuery.error
                    ? String(sampleQuery.error)
                    : Errors.loadErrorDescription
                }
                type="error"
                timeout={false}
              />
            )}
          </Modal>
        ))}
    </div>
  );
};

export default AccountAnalysisDetail;
