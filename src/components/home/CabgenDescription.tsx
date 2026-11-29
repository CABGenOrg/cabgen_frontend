import React from "react";
import Section from "@/components/layout/Section";
import Link from "next/link";
import OptimizedImage from "@/components/common/OptimizedImage";
import {
  section_btn,
  section_image,
  section_spacing,
  section_text,
} from "@/styles/tailwind_classes";
import { Locale } from "@/i18n/i18n.config";
import { getTranslateServer } from "@/i18n/getTranslateServer";

const CabgenDescription = ({ lang }: { lang: Locale }) => {
  const {
    dictionary: { Home },
  } = getTranslateServer(lang);

  return (
    <Section id="cagben-description" gray animated>
      <div className={`grid sm:grid-cols-2 grid-cols-1 ${section_spacing}`}>
        <div className="flex justify-center items-center sm:order-last order-first">
          <OptimizedImage
            src={"/Home/signature_cabgen_dark.png"}
            alt="cagben signature"
            width={600}
            height={300}
            sizes="(max-width: 768px) 83vw, 50vw"
            priority
            className={section_image}
          />
        </div>
        <div className="flex flex-col justify-center items-center sm:order-first order-last">
          <div className="flex flex-col justify-center items-start">
            <p className={section_text}>{Home.CabgenDescription.description}</p>
          </div>
          <Link
            href="https://www.frontiersin.org/journals/microbiology/articles/10.3389/fmicb.2022.893474/full"
            passHref={true}
            target="_blank"
            rel="noopener noreferrer"
          >
            <button className={section_btn}>{Home.CabgenDescription.articleBtn}</button>
          </Link>
        </div>
      </div>
    </Section>
  );
};

export default CabgenDescription;
