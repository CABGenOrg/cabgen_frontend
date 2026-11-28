import React from "react";
import OptimizedImage from "@/components/common/OptimizedImage";
import Section from "@/components/layout/Section";
import { section_spacing, section_title } from "@/styles/tailwind_classes";
import { Locale } from "@/i18n/i18n.config";
import { getTranslateServer } from "@/i18n/getTranslateServer";

const NetworkMap = ({ lang }: { lang: Locale }) => {
  const {
    dictionary: { Network },
  } = getTranslateServer(lang);

  return (
    <Section id="network-map" animated>
      <div className={`flex flex-col justify-center items-center w-full ${section_spacing}`}>
        <h2 className={`${section_title} text-center mb-10 mt-4`}>
          {Network.Map.sectionTitle}
        </h2>
        <OptimizedImage
          src="/Network/mapa_cabgen.png"
          alt="LACENs map"
          width={1200}
          height={800}
          sizes="(max-width: 1024px) 100vw, 80vw"
          loading="eager"
          className="xl:w-4/5 lg:w-3/5 md:w-4/5 w-full h-auto"
        />
      </div>
    </Section>
  );
};

export default NetworkMap;