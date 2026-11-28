import React from "react";
import Banner from "@/components/home/Banner";
import CabgenDescription from "@/components/home/CabgenDescription";
import Statistics from "@/components/home/Statistics";
import GenomicSurveillance from "@/components/home/GenomicSurveillance";
import AntimicrobialResistance from "@/components/home/AntimicrobialResistance";
import Financiers from "@/components/home/Financiers";
import { Locale } from "@/i18n/i18n.config";

const Home = async ({ params }: { params: Promise<{ lang: Locale }> }) => {
  const { lang } = await params;
  return (
    <>
      <Banner lang={lang} />
      <CabgenDescription lang={lang} />
      <Statistics lang={lang} />
      <GenomicSurveillance lang={lang} />
      <AntimicrobialResistance lang={lang} />
      <Financiers lang={lang} />
    </>
  );
};

export default Home;
