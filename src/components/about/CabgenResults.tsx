import React from "react";
import Section from "@/components/layout/Section";
import {
  section_spacing,
  section_subtitle,
  section_title,
} from "@/styles/tailwind_classes";
import { Locale } from "@/i18n/i18n.config";
import { getTranslateServer } from "@/i18n/getTranslateServer";
import CabgenResultsShowcase, {
  type ResultShowcaseTab,
} from "./CabgenResultsShowcase";

const CabgenResults = ({ lang }: { lang: Locale }) => {
  const {
    dictionary: { About, Account },
  } = getTranslateServer(lang);
  const results = About.CabgenResults;

  const tabs: ResultShowcaseTab[] = [
    {
      id: "genomics",
      title: results.items.genomics.title,
      description: results.items.genomics.description,
    },
    {
      id: "resistance",
      title: results.items.resistance.title,
      description: results.items.resistance.description,
    },
    {
      id: "virulence",
      title: results.items.virulence.title,
      description: results.items.virulence.description,
    },
  ];

  return (
    <Section id="cabgen-pipeline" gray animated>
      <div className={section_spacing}>
        <h2 className="text-center mb-3 md:text-3xl text-2xl">
          {lang === "en" ? (
            <>
              <span className={section_title}>CABGen</span>
              <span className={`${section_subtitle} uppercase`}>
                {results.sectionTitle}
              </span>
            </>
          ) : (
            <>
              <span className={`${section_subtitle} uppercase`}>
                {results.sectionTitle}
              </span>
              <span className={section_title}>CABGen</span>
            </>
          )}
        </h2>
        <p className="text-center text-base md:text-lg text-muted-foreground max-w-3xl mx-auto mb-8">
          {results.subtitle}
        </p>
        <CabgenResultsShowcase
          tabs={tabs}
          prevLabel={results.prevSlide}
          nextLabel={results.nextSlide}
          lang={lang}
          detailDict={Account.analyses.detail}
        />
      </div>
    </Section>
  );
};

export default CabgenResults;
