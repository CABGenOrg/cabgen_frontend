import React from "react";
import Section from "@/components/layout/Section";
import {
  section_spacing,
  section_subtitle,
  section_title,
} from "@/styles/tailwind_classes";
import OptimizedImage from "@/components/common/OptimizedImage";
import { Locale } from "@/i18n/i18n.config";
import { getTranslateServer } from "@/i18n/getTranslateServer";

const CabgenResults = ({ lang }: { lang: Locale }) => {
  const {
    dictionary: { About },
  } = getTranslateServer(lang);
  return (
    <Section id="cabgen-pipeline" gray animated>
      <div className={section_spacing}>
        <h2 className="text-center mb-3 md:text-3xl text-2xl">
          {lang === "en" ? (
            <>
              <span className={section_title}>CABGen</span>
              <span className={`${section_subtitle} uppercase`}>
                {About.CabgenResults.sectionTitle}
              </span>
            </>
          ) : (
            <>
              <span className={`${section_subtitle} uppercase`}>
                {About.CabgenResults.sectionTitle}
              </span>
              <span className={section_title}>CABGen</span>
            </>
          )}
        </h2>
        <OptimizedImage
          src="/About/cabgen_result.png"
          alt="cabgen result example"
          width={1280}
          height={800}
          sizes="(max-width: 1024px) 100vw, 1024px"
          loading="eager"
          className="w-full max-w-5xl mx-auto"
        />
      </div>
    </Section>
  );
};

export default CabgenResults;
