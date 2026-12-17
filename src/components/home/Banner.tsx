import React from "react";
import Section from "@/components/layout/Section";
import { section_spacing } from "@/styles/tailwind_classes";
import { getTranslateServer } from "@/i18n/getTranslateServer";
import { Locale } from "@/i18n/i18n.config";

const Banner = ({ lang }: { lang: Locale }) => {
  const {
    dictionary: { Home },
  } = getTranslateServer(lang);

  return (
    <Section
      id="home-banner"
      background="/Home/source.png"
      className="relative xl:h-96 md:h-80 h-64"
      animated
    >
      <div className="h-full flex items-center justify-center text-center px-4">
        <h1
          className={`font-semibold lg:text-6xl md:text-5xl sm:text-4xl text-2xl text-foreground ${section_spacing} bg-card/75 dark:bg-slate-900/75 backdrop-blur-sm border border-border/50 px-6 py-4 sm:px-8 sm:py-5 rounded-2xl shadow-lg`}
        >
          {Home.Banner.bannerTitle}
        </h1>
      </div>
    </Section>
  );
};

export default Banner;
