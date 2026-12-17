"use client";

import React from "react";
import OptimizedImage from "@/components/common/OptimizedImage";
import { BoxInfoSkeleton } from "@/components/common/Skeletons";
import ErrorState from "@/components/common/ErrorState";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import { useLanguage } from "@/providers/LanguageContext";
import { useGetMetricsQuery } from "@/redux/services/metrics/metricsService";

const BoxInfo = () => {
  const {
    data: metrics,
    isLoading,
    error,
    refetch,
  } = useGetMetricsQuery();

  const lang = useLanguage();
  const {
    dictionary: { Home, Errors },
  } = getTranslateClient(lang);

  const data = [
    {
      image: "/Home/dna_freepik.png",
      count: metrics?.total_samples ?? 0,
      sg: Home.BoxInfo.samplesInfoSg,
      pl: Home.BoxInfo.samplesInfoPl,
    },
    {
      image: "/Home/bacteria_freepik.png",
      count: metrics?.total_species ?? 0,
      sg: Home.BoxInfo.speciesInfoSg,
      pl: Home.BoxInfo.speciesInfoPl,
    },
    {
      image: "/Home/mutation_freepik.png",
      count: metrics?.total_resistance_genes ?? 0,
      sg: Home.BoxInfo.genesInfoSg,
      pl: Home.BoxInfo.genesInfoPl,
    },
    {
      image: "/Home/earth_freepik.png",
      count: metrics?.total_countries ?? 0,
      sg: Home.BoxInfo.countriesInfoSg,
      pl: Home.BoxInfo.countriesInfoPl,
    },
  ];

  if (isLoading) return <BoxInfoSkeleton />;

  if (error) {
    return (
      <ErrorState
        title={Errors.loadErrorTitle}
        description={Errors.loadErrorDescription}
        retryLabel={Errors.retry}
        onRetry={refetch}
      />
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 w-full max-w-lg">
      {data.map(({ image, count, sg, pl }, idx) => {
        const description = count === 1 ? sg : pl;
        return (
          <div
            key={idx}
            className="flex flex-col justify-center items-center bg-card border border-border shadow-sm hover:shadow-md transition-shadow p-4 sm:p-5 rounded-xl"
          >
            <OptimizedImage
              src={image}
              alt={description}
              width={200}
              height={200}
              sizes="(max-width: 768px) 96px, 120px"
              loading="eager"
              className="w-auto h-16 sm:h-24 object-contain dark:brightness-0 dark:invert"
            />

            <div className="text-center mt-3 space-y-0.5">
              <span className="block text-2xl sm:text-3xl font-bold tabular-nums text-cabgen-200 dark:text-cabgen-300">
                {count}{" "}
              </span>
              <span className="block text-xs sm:text-sm text-muted-foreground leading-snug">
                {description}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default BoxInfo;
