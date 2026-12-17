import type { Metadata } from "next";
import { type Locale } from "@/i18n/i18n.config";
import { getTranslateServer } from "@/i18n/getTranslateServer";
import React from "react";
import Section from "@/components/layout/Section";
import PublicDashboard from "@/components/dashboard/PublicDashboard";
import { buildDashboardData } from "@/lib/dashboard/dashboardMappers";
import { getDashboardSamples } from "@/lib/dashboard/getDashboardSamples";
import { section_spacing, section_title } from "@/styles/tailwind_classes";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const { dictionary } = getTranslateServer(lang);
  return { title: `${dictionary.Dashboard.sectionTitle} | CABGen` };
}

const Dashboard = async ({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) => {
  const { lang } = await params;
  const {
    dictionary: { Dashboard },
  } = getTranslateServer(lang);

  const samples = await getDashboardSamples();
  const data = buildDashboardData(samples, Dashboard.others);

  return (
    <Section id="dashboard" className="flex-1">
      <div
        className={`w-full flex flex-col justify-center items-center ${section_spacing}`}
      >
        <h1 className={`${section_title} text-center mt-4 mb-3`}>
          {Dashboard.sectionTitle}
        </h1>
        <p className="text-muted-foreground text-center max-w-2xl mb-8">
          {Dashboard.subtitle}
        </p>
        <PublicDashboard data={data} />
      </div>
    </Section>
  );
};

export default Dashboard;
