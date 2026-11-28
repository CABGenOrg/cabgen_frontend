import type { Metadata } from "next";
import { type Locale } from "@/i18n/i18n.config";
import { getTranslateServer } from "@/i18n/getTranslateServer";
import React from "react";
import CabgenMission from "@/components/about/CabgenMission";
import CabgenPipeline from "@/components/about/CabgenPipeline";
import CabgenResults from "@/components/about/CabgenResults";
import Team from "@/components/about/Team";
import AboutContact from "@/components/about/AboutContact";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const { dictionary } = getTranslateServer(lang);
  return { title: `${dictionary.About.title} | CABGen` };
}

const About = async ({ params }: { params: Promise<{ lang: Locale }> }) => {
  const { lang } = await params;
  return (
    <>
      <CabgenMission lang={lang} />
      <CabgenPipeline lang={lang} />
      <CabgenResults lang={lang} />
      <Team lang={lang} />
      <AboutContact lang={lang} />
    </>
  );
};

export default About;
