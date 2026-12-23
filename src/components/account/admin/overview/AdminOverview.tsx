"use client";

import React from "react";
import dynamic from "next/dynamic";
import CustomLink from "@/components/common/CustomLink";
import {
  Users,
  Globe,
  FlaskConical,
  Dna,
  Search,
  Shield,
  Bug,
  Cpu,
  HeartPulse,
  Microscope,
  MessageSquare,
  Mail,
  ScrollText,
  ChartNoAxesCombined,
} from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import ErrorState from "@/components/common/ErrorState";
import {
  AdminOverviewSkeleton,
  ChartCardSkeleton,
} from "@/components/common/Skeletons";
import StatCard from "@/components/account/overview/StatCard";
import {
  mapStatusData,
  mapTypeData,
  mapDurationData,
  mapTopSpeciesData,
  mapTopGenesData,
  mapMonthlyData,
  mapNetworkData,
  mapTopCountriesData,
  mapQueueWaitData,
  mapStepSummaryData,
  mapStepPercentileData,
} from "@/components/account/overview/metricsMappers";
import {
  formatMinutes,
  formatMinutesLabel,
  formatMinutesShort,
} from "@/utils/formatters";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import {
  useGetAdminMetricsQuery,
  useGetAdminElapsedTimeStatsQuery,
} from "@/redux/services/admin/adminMetricsService";

const AdminOverviewCharts = dynamic(() => import("./AdminOverviewCharts"), {
  loading: () => (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 10 }).map((_, i) => (
        <ChartCardSkeleton key={i} />
      ))}
    </div>
  ),
});

const AdminOverview = () => {
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict, Errors },
  } = getTranslateClient(lang);
  const dict = AccountDict.admin;
  const overviewDict = dict.overview;
  const fmtDur = (v: number) =>
    formatMinutesLabel(v, overviewDict.minute, overviewDict.minutes);
  const statusValues = AccountDict.analyses.statusValues;
  const analysisTypeDict = AccountDict.option
    .analysis_type as Record<string, string>;

  const navCards = [
    { icon: <Users size={24} />, title: dict.users, href: "/account/admin/users" },
    { icon: <Globe size={24} />, title: dict.origins, href: "/account/admin/origins" },
    { icon: <Cpu size={24} />, title: dict.sequencers, href: "/account/admin/sequencers" },
    { icon: <FlaskConical size={24} />, title: dict.sampleSources, href: "/account/admin/sample-sources" },
    { icon: <HeartPulse size={24} />, title: dict.healthServices, href: "/account/admin/health-services" },
    { icon: <Bug size={24} />, title: dict.microorganisms, href: "/account/admin/microorganisms" },
    { icon: <Microscope size={24} />, title: dict.laboratories, href: "/account/admin/laboratories" },
    { icon: <MessageSquare size={24} />, title: dict.tickets, href: "/account/admin/tickets" },
    { icon: <Mail size={24} />, title: dict.emails.title, href: "/account/admin/emails" },
    { icon: <Dna size={24} />, title: dict.allSamples, href: "/account/admin/samples" },
    { icon: <Search size={24} />, title: dict.allAnalyses, href: "/account/admin/analyses" },
    { icon: <ScrollText size={24} />, title: dict.audit.title, href: "/account/admin/audit" },
  ];

  const {
    data: metrics,
    isLoading,
    error: metricsError,
    refetch: refetchMetrics,
  } = useGetAdminMetricsQuery();
  const { data: elapsedStats } = useGetAdminElapsedTimeStatsQuery();

  if (isLoading) return <AdminOverviewSkeleton />;

  if (metricsError) {
    return (
      <ErrorState
        title={Errors.loadErrorTitle}
        description={Errors.loadErrorDescription}
        retryLabel={Errors.retry}
        onRetry={refetchMetrics}
      />
    );
  }

  const statusData = mapStatusData(metrics?.analyses_by_status, statusValues);
  const countryData = mapTopCountriesData(metrics?.top_countries);
  const speciesData = mapTopSpeciesData(
    metrics?.species_breakdown,
    overviewDict.others,
  );
  const typeData = mapTypeData(metrics?.analyses_by_type, analysisTypeDict);
  const durationData = mapDurationData(
    metrics?.analyses_by_type,
    analysisTypeDict,
  );
  const samplesNetworkData = mapNetworkData(
    metrics?.samples_by_network,
    AccountDict.admin.activeValues.yes,
    AccountDict.admin.activeValues.no,
  );
  const usersNetworkData = mapNetworkData(
    metrics?.users_by_network,
    AccountDict.admin.activeValues.yes,
    AccountDict.admin.activeValues.no,
  );
  const geneData = mapTopGenesData(metrics?.top_resistance_genes);
  const monthData = mapMonthlyData(metrics?.samples_by_month, lang);
  const queueData = mapQueueWaitData(metrics?.queue_wait, overviewDict.avgWait);
  const stepSummaryData = mapStepSummaryData(elapsedStats);
  const stepPercentileData = mapStepPercentileData(elapsedStats);

  const cards = [
    { icon: <Dna size={24} />, value: metrics?.total_samples ?? 0, label: overviewDict.totalSamples },
    { icon: <Search size={24} />, value: metrics?.total_analyses ?? 0, label: overviewDict.totalAnalyses },
    { icon: <Users size={24} />, value: metrics?.total_users ?? 0, label: overviewDict.totalUsers },
    { icon: <Globe size={24} />, value: metrics?.total_countries ?? 0, label: overviewDict.totalCountries },
    { icon: <Bug size={24} />, value: metrics?.total_species ?? 0, label: overviewDict.totalSpecies },
    { icon: <FlaskConical size={24} />, value: metrics?.total_resistance_genes ?? 0, label: overviewDict.totalResistanceGenes },
  ];

  return (
    <div>
      <PageHeader icon={<Shield size={24} />} title={overviewDict.title} />

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6 mb-6">
        {navCards.map((card) => (
          <CustomLink
            key={card.title}
            href={card.href}
            className="bg-card rounded-lg shadow-md border border-border p-5 flex items-center gap-4 cursor-pointer hover:bg-muted/50 transition-colors animate-fade-in-up focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cabgen-200"
          >
            <div className="w-12 h-12 rounded-full bg-cabgen-100 flex items-center justify-center text-white shrink-0">
              {card.icon}
            </div>
            <div>
              <p className="text-lg font-semibold text-foreground">{card.title}</p>
            </div>
          </CustomLink>
        ))}
      </div>

      <div className="border-t border-border pt-6 mt-2 mb-6">
        <h2 className="text-2xl font-semibold flex items-center gap-2 mb-4">
          <ChartNoAxesCombined size={24} className="text-cabgen-400" />
          <span className="bg-gradient-to-r from-cabgen-700 to-cabgen-400 bg-clip-text text-transparent">
            {overviewDict.statistics}
          </span>
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((card) => (
            <StatCard key={card.label} {...card} />
          ))}
        </div>
      </div>

      <AdminOverviewCharts
        statusData={statusData}
        typeData={typeData}
        durationData={durationData}
        queueData={queueData}
        stepSummaryData={stepSummaryData}
        stepPercentileData={stepPercentileData}
        countryData={countryData}
        speciesData={speciesData}
        geneData={geneData}
        monthData={monthData}
        samplesNetworkData={samplesNetworkData}
        usersNetworkData={usersNetworkData}
        fmtMin={formatMinutes}
        fmtDur={fmtDur}
        fmtStepMin={formatMinutesShort}
        titles={{
          analysesByStatus: overviewDict.analysesByStatus,
          count: overviewDict.count,
          analysesByType: overviewDict.analysesByType,
          duration: overviewDict.duration,
          avgDuration: overviewDict.avgDuration,
          p95Duration: overviewDict.p95Duration,
          queueWait: overviewDict.queueWait,
          avgWait: overviewDict.avgWait,
          stepDurationSummary: overviewDict.stepDurationSummary,
          stepDurationPercentiles: overviewDict.stepDurationPercentiles,
          minDuration: overviewDict.minDuration,
          maxDuration: overviewDict.maxDuration,
          topCountries: overviewDict.topCountries,
          speciesBreakdown: overviewDict.speciesBreakdown,
          topResistanceGenes: overviewDict.topResistanceGenes,
          samplesByMonth: overviewDict.samplesByMonth,
          samplesInNetwork: overviewDict.samplesInNetwork,
          usersInNetwork: overviewDict.usersInNetwork,
        }}
      />
    </div>
  );
};

export default AdminOverview;
