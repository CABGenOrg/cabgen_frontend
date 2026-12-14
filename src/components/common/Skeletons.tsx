"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { i18n } from "@/i18n/i18n.config";
import { Skeleton } from "@/components/ui/skeleton";

const localePrefixRegex = new RegExp(`^/(${i18n.locales.join("|")})(?=/|$)`);

export const StatCardSkeleton = () => (
  <div className="bg-card rounded-lg shadow-md border border-border p-5 flex items-center gap-4">
    <Skeleton className="w-12 h-12 rounded-full shrink-0" />
    <div className="flex-1 space-y-2">
      <Skeleton className="h-8 w-16" />
      <Skeleton className="h-4 w-24" />
    </div>
  </div>
);

export const ChartCardSkeleton = () => (
  <div className="bg-card rounded-lg shadow-md border border-border p-5 flex flex-col">
    <Skeleton className="h-6 w-2/3 mb-4" />
    <Skeleton className="h-[250px] md:h-[300px] w-full rounded-lg" />
  </div>
);

export const BoxInfoSkeleton = () => (
  <div className="grid lg:grid-cols-2 sm:grid-cols-1 grid-cols-2 content-around lg:gap-4 gap-2">
    {Array.from({ length: 4 }).map((_, idx) => (
      <div
        key={idx}
        className="flex flex-col justify-center items-center bg-muted p-2 rounded-xl 2xl:h-64 2xl:w-64 sm:h-48 sm:w-52 h-44 w-36"
      >
        <Skeleton className="2xl:h-3/5 sm:h-1/2 h-2/5 aspect-square rounded-full" />
        <div className="mt-2 flex flex-col items-center gap-1">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-4 w-20" />
        </div>
      </div>
    ))}
  </div>
);

export const OverviewSkeleton = () => (
  <div data-testid="overview-skeleton" className="space-y-6">
    <Skeleton className="h-8 w-64" />

    <div className="bg-card rounded-lg shadow-md p-6">
      <div className="flex items-center gap-4">
        <Skeleton className="w-16 h-16 rounded-full shrink-0" />
        <div className="space-y-2">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
    </div>

    <div className="grid sm:grid-cols-3 gap-4">
      {Array.from({ length: 3 }).map((_, idx) => (
        <StatCardSkeleton key={idx} />
      ))}
    </div>

    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, idx) => (
        <ChartCardSkeleton key={idx} />
      ))}
    </div>
  </div>
);

export const AdminOverviewSkeleton = () => (
  <div data-testid="admin-overview-skeleton" className="space-y-6">
    <Skeleton className="h-8 w-64" />

    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 9 }).map((_, idx) => (
        <div
          key={idx}
          className="bg-card rounded-lg shadow-md border border-border p-5 flex items-center gap-4"
        >
          <Skeleton className="w-12 h-12 rounded-full shrink-0" />
          <Skeleton className="h-6 w-32" />
        </div>
      ))}
    </div>

    <div className="border-t border-border pt-6 mt-2">
      <Skeleton className="h-8 w-48 mb-4" />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {Array.from({ length: 6 }).map((_, idx) => (
          <StatCardSkeleton key={idx} />
        ))}
      </div>
    </div>

    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 10 }).map((_, idx) => (
        <ChartCardSkeleton key={idx} />
      ))}
    </div>
  </div>
);

export const TableSkeleton = ({
  columns,
  rows = 6,
}: {
  columns: number;
  rows?: number;
}) => (
  <>
    {Array.from({ length: rows }).map((_, rowIdx) => (
      <tr key={rowIdx} className="border-b border-border">
        {Array.from({ length: columns }).map((_, colIdx) => (
          <td key={colIdx} className="px-2 sm:px-3 py-2.5">
            <Skeleton className="h-4 w-full max-w-[80%]" />
          </td>
        ))}
      </tr>
    ))}
  </>
);

const TABLE_SKELETON_ROWS = [
  ["w-28", "w-36", "w-24"],
  ["w-24", "w-44", "w-20"],
  ["w-32", "w-32", "w-28"],
  ["w-20", "w-40", "w-24"],
  ["w-28", "w-36", "w-20"],
  ["w-24", "w-44", "w-28"],
] as const;

export const PageContentSkeleton = () => (
  <div
    data-testid="page-content-skeleton"
    className="space-y-6"
    role="status"
    aria-busy="true"
  >
    <div className="flex items-center justify-between gap-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-10 w-36 rounded-lg" />
    </div>
    <Skeleton className="h-10 w-full sm:max-w-sm rounded-md" />
    <div className="bg-card rounded-lg shadow-md border border-border overflow-hidden">
      <div className="bg-muted px-3 py-3 grid grid-cols-3 sm:grid-cols-5 gap-4 items-center border-b border-border">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-20 hidden sm:block" />
        <Skeleton className="h-4 w-14 ml-auto hidden sm:block" />
      </div>
      <div className="divide-y divide-border">
        {TABLE_SKELETON_ROWS.map(([col1, col2, col4], idx) => (
          <div
            key={idx}
            className="grid grid-cols-3 sm:grid-cols-5 gap-4 items-center px-3 py-3 odd:bg-muted/30"
          >
            <Skeleton className={`h-4 max-w-full ${col1}`} />
            <Skeleton className={`h-4 max-w-full ${col2}`} />
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className={`h-4 max-w-full hidden sm:block ${col4}`} />
            <div className="hidden sm:flex justify-end gap-2">
              <Skeleton className="h-7 w-7 rounded-md" />
              <Skeleton className="h-7 w-7 rounded-md" />
            </div>
          </div>
        ))}
      </div>
      <div className="px-4 py-2.5 border-t border-border bg-muted/50 flex items-center justify-between gap-3">
        <Skeleton className="h-4 w-32" />
        <div className="flex items-center gap-1.5">
          <Skeleton className="h-8 w-8 rounded-md" />
          <Skeleton className="h-8 w-8 rounded-md" />
          <Skeleton className="h-8 w-8 rounded-md" />
        </div>
      </div>
    </div>
  </div>
);

export const MyAccountSkeleton = () => (
  <div
    data-testid="my-account-skeleton"
    className="max-w-2xl mx-auto"
    role="status"
    aria-busy="true"
  >
    <Skeleton className="h-8 w-44 mb-5" />
    <div className="bg-card rounded-lg shadow-md border border-border p-6 mb-6">
      <div className="grid sm:grid-cols-2 gap-4">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-6 w-40" />
          </div>
        ))}
      </div>
    </div>
    <div className="bg-card rounded-lg shadow-md border border-border p-6">
      <Skeleton className="h-6 w-36 mb-4" />
      <div className="grid sm:grid-cols-2 grid-cols-1 gap-x-6 gap-y-4">
        {Array.from({ length: 7 }).map((_, idx) => (
          <div key={idx} className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-full rounded-md" />
          </div>
        ))}
      </div>
      <div className="flex justify-end mt-6">
        <Skeleton className="h-10 w-28 rounded-lg" />
      </div>
    </div>
  </div>
);

export const SecuritySkeleton = () => (
  <div
    data-testid="security-skeleton"
    className="max-w-2xl mx-auto"
    role="status"
    aria-busy="true"
  >
    <Skeleton className="h-8 w-40 mb-5" />
    <div className="bg-card rounded-lg shadow-md border border-border p-6 mb-6">
      <Skeleton className="h-6 w-40 mb-2" />
      <Skeleton className="h-4 w-72 mb-4" />
      <div className="grid sm:grid-cols-2 grid-cols-1 gap-x-6 gap-y-4">
        {Array.from({ length: 2 }).map((_, idx) => (
          <div key={idx} className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-10 w-full rounded-md" />
          </div>
        ))}
      </div>
      <div className="flex justify-end mt-6">
        <Skeleton className="h-10 w-36 rounded-lg" />
      </div>
    </div>
    <div className="bg-card rounded-lg shadow-md border border-border p-6 mb-6">
      <Skeleton className="h-6 w-40 mb-2" />
      <Skeleton className="h-4 w-72 mb-4" />
      <div className="grid sm:grid-cols-2 grid-cols-1 gap-x-6 gap-y-4">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-10 w-full rounded-md" />
          </div>
        ))}
      </div>
      <div className="flex justify-end mt-6">
        <Skeleton className="h-10 w-28 rounded-lg" />
      </div>
    </div>
    <div className="bg-card rounded-lg shadow-md border border-border p-6">
      <Skeleton className="h-6 w-36 mb-2" />
      <Skeleton className="h-4 w-80 mb-4" />
      <div className="flex justify-end">
        <Skeleton className="h-10 w-36 rounded-lg" />
      </div>
    </div>
  </div>
);

export const AdminEmailsSkeleton = () => (
  <div
    data-testid="admin-emails-skeleton"
    className="max-w-3xl mx-auto"
    role="status"
    aria-busy="true"
  >
    <Skeleton className="h-8 w-40 mb-2" />
    <Skeleton className="h-4 w-80 mb-5" />
    <div className="flex flex-wrap gap-2 mb-5">
      <Skeleton className="h-10 w-36 rounded-lg" />
      <Skeleton className="h-10 w-32 rounded-lg" />
      <Skeleton className="h-10 w-36 rounded-lg" />
    </div>
    <div className="bg-card rounded-lg shadow-md border border-border p-6 space-y-4">
      <Skeleton className="h-4 w-72" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-full rounded-md" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-10 w-full rounded-md" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-40 w-full rounded-md" />
      </div>
      <div className="flex justify-end pt-2">
        <Skeleton className="h-10 w-32 rounded-lg" />
      </div>
    </div>
  </div>
);

export const AccountRouteSkeleton = () => {
  const pathname = usePathname();
  const normalized =
    (pathname?.replace(localePrefixRegex, "") || "/").replace(/\/+$/, "") ||
    "/";

  if (normalized === "/account") return <OverviewSkeleton />;
  if (normalized === "/account/admin") return <AdminOverviewSkeleton />;
  if (normalized === "/account/admin/emails") return <AdminEmailsSkeleton />;
  if (normalized === "/account/my-account") return <MyAccountSkeleton />;
  if (normalized === "/account/security") return <SecuritySkeleton />;
  return <PageContentSkeleton />;
};
