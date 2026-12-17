import React from "react";
import Section from "@/components/layout/Section";
import {
  ChartCardSkeleton,
  StatCardSkeleton,
} from "@/components/common/Skeletons";
import { Skeleton } from "@/components/ui/skeleton";

const DashboardLoading = () => (
  <Section id="dashboard-loading" className="flex-1">
    <div
      data-testid="dashboard-skeleton"
      className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10 py-4 flex flex-col items-center"
    >
      <Skeleton className="h-10 w-64 mt-4 mb-3" />
      <Skeleton className="h-5 w-full max-w-xl mb-8" />
      <div className="w-full grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4 mb-4">
        {Array.from({ length: 6 }).map((_, idx) => (
          <StatCardSkeleton key={idx} />
        ))}
      </div>
      <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {Array.from({ length: 3 }).map((_, idx) => (
          <StatCardSkeleton key={idx} />
        ))}
      </div>
      <div className="w-full mb-8">
        <ChartCardSkeleton />
      </div>
      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCardSkeleton />
        <ChartCardSkeleton />
        <ChartCardSkeleton />
        <ChartCardSkeleton />
      </div>
    </div>
  </Section>
);

export default DashboardLoading;
