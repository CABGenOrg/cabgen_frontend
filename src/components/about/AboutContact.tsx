import React from "react";
import {
  section_btn,
  section_spacing,
  section_subtitle,
  section_text,
} from "@/styles/tailwind_classes";
import Section from "@/components/layout/Section";
import CustomLink from "@/components/common/CustomLink";
import { Locale } from "@/i18n/i18n.config";
import { getTranslateServer } from "@/i18n/getTranslateServer";

const AboutContact = ({ lang }: { lang: Locale }) => {
  const {
    dictionary: { About },
  } = getTranslateServer(lang);

  return (
    <Section id="cabgen-contact" gray animated>
      <div className={`grid md:grid-cols-2 grid-cols-1 ${section_spacing}`}>
        <div className="flex flex-col justify-center items-center">
          <div className="flex flex-col justify-center items-start">
            <h2 className={`${section_subtitle} font-semibold`}>
              {About.AboutContact.sectionTitle}
            </h2>
            <p className={section_text}>
              {About.AboutContact.sectionDescription}
            </p>
          </div>
        </div>
        <div className="flex justify-center items-center">
          <CustomLink
            href="/contact"
            className={`inline-block text-center ${section_btn}`}
          >
            {About.AboutContact.contactBtn}
          </CustomLink>
        </div>
      </div>
    </Section>
  );
};

export default AboutContact;
