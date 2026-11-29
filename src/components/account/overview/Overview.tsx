"use client";

import React, { useMemo } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { User2, LayoutDashboard, Dna, Search, CheckCircle } from "lucide-react";
import { useAuth } from "@/providers/AuthContext";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import { OverviewSkeleton, ChartCardSkeleton } from "@/components/common/Skeletons";
import ErrorState from "@/components/common/ErrorState";
import { useGetAnalysesQuery } from "@/redux/services/analyses/analysesService";
import { useGetSamplesQuery } from "@/redux/services/samples/samplesService";
import { useGetUserMetricsQuery } from "@/redux/services/metrics/metricsService";
import { formatMinutes, formatMinutesLabel } from "@/utils/formatters";
import StatCard from "./StatCard";
import { TYPE_COLORS } from "./ChartPrimitives";
import {
  mapStatusData,
  mapTypeData,
  mapTopSpeciesData,
  mapTopGenesData,
  mapDurationData,
  mapMonthlyData,
} from "./metricsMappers";

const OverviewCharts = dynamic(() => import("./OverviewCharts"), {
  loading: () => (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <ChartCardSkeleton key={i} />
      ))}
    </div>
  ),
});

const Overview = () => {
  const { user, isLoading: authLoading } = useAuth();
  const lang = useLanguage();
  const router = useRouter();
  const {
    dictionary: { Account: AccountDict, Errors },
  } = getTranslateClient(lang);
  const overviewDict = AccountDict.overview;
  const fmtDur = (v: number) =>
    formatMinutesLabel(v, overviewDict.minute, overviewDict.minutes);
  const statusValues = AccountDict.analyses.statusValues;
  const analysisTypeDict = AccountDict.option
    .analysis_type as Record<string, string>;

  const {
    data: analysesPaged,
    isLoading: analysesLoading,
    error: analysesError,
    refetch: refetchAnalyses,
  } = useGetAnalysesQuery({});
  const analyses = analysesPaged?.data ?? [];

  const {
    data: samplesPaged,
    isLoading: samplesLoading,
    error: samplesError,
    refetch: refetchSamples,
  } = useGetSamplesQuery({ input: "", lang });
  const samples = samplesPaged?.data ?? [];

  const {
    data: metrics,
    isLoading: metricsLoading,
    error: metricsError,
    refetch: refetchMetrics,
  } = useGetUserMetricsQuery();

  const statusData = useMemo(
    () => mapStatusData(metrics?.analyses_by_status, statusValues),
    [metrics, statusValues],
  );
  const typeData = useMemo(
    () => mapTypeData(metrics?.analyses_by_type, analysisTypeDict, TYPE_COLORS),
    [metrics, analysisTypeDict],
  );
  const speciesData = useMemo(
    () =>
      mapTopSpeciesData(metrics?.top_species, overviewDict.others ?? "Outros"),
    [metrics, overviewDict.others],
  );
  const geneData = useMemo(
    () => mapTopGenesData(metrics?.top_resistance_genes),
    [metrics],
  );
  const durationData = useMemo(
    () => mapDurationData(metrics?.analyses_by_type, analysisTypeDict),
    [metrics, analysisTypeDict],
  );
  const monthData = useMemo(
    () => mapMonthlyData(metrics?.samples_by_month, lang),
    [metrics, lang],
  );

  if (authLoading || analysesLoading || samplesLoading || metricsLoading)
    return <OverviewSkeleton />;

  if (analysesError || samplesError || metricsError) {
    return (
      <ErrorState
        title={Errors.loadErrorTitle}
        description={Errors.loadErrorDescription}
        retryLabel={Errors.retry}
        onRetry={() => {
          refetchAnalyses();
          refetchSamples();
          refetchMetrics();
        }}
      />
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6 flex items-center gap-2">
        <LayoutDashboard className="text-cabgen-400" size={24} />
        <span className="bg-gradient-to-r from-cabgen-700 to-cabgen-400 bg-clip-text text-transparent">
          {overviewDict.title}
        </span>
      </h1>

      <div className="bg-card rounded-lg shadow-md p-6 mb-6 animate-fade-in-up">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-cabgen-400 flex items-center justify-center shrink-0">
            <User2 size={32} className="text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-lg font-medium">
              {overviewDict.welcome}, {user?.username}
            </p>
            <p className="text-muted-foreground truncate">
              {(AccountDict.admin.roleValues as Record<string, string>)[
                user?.user_role ?? ""
              ] ?? user?.user_role}
            </p>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <StatCard
          icon={<Dna size={24} />}
          value={samples.length}
          label={overviewDict.totalSamples}
          onClick={() => router.push("/account/sequences")}
        />
        <StatCard
          icon={<Search size={24} />}
          value={analyses.length}
          label={overviewDict.totalAnalyses}
          onClick={() => router.push("/account/analysis")}
        />
        <StatCard
          icon={<CheckCircle size={24} />}
          value={analyses.filter((a) => a.status === "DONE").length}
          label={overviewDict.analysesDone}
          onClick={() => router.push("/account/analysis")}
        />
      </div>

      <OverviewCharts
        statusData={statusData}
        typeData={typeData}
        speciesData={speciesData}
        geneData={geneData}
        durationData={durationData}
        monthData={monthData}
        fmtMin={formatMinutes}
        fmtDur={fmtDur}
        titles={{
          byStatus: overviewDict.byStatus,
          byType: overviewDict.byType,
          topSpecies: overviewDict.topSpecies,
          count: overviewDict.count,
          topResistanceGenes: overviewDict.topResistanceGenes,
          duration: overviewDict.duration,
          avgDuration: overviewDict.avgDuration,
          p95Duration: overviewDict.p95Duration,
          samplesByMonth: overviewDict.samplesByMonth,
        }}
      />
    </div>
  );
};

export default Overview;
