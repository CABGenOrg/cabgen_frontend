import type { Metadata } from "next";
import { type Locale } from "@/i18n/i18n.config";
import { getTranslateServer } from "@/i18n/getTranslateServer";
import React from "react";
import Section from "@/components/General/Section";
import { form_spacing } from "@/styles/tailwind_classes";
import OptimizedImage from "@/components/General/OptimizedImage";
import { Cog } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const { dictionary } = getTranslateServer(lang);
  return { title: `${dictionary.Maintenance.sectionTitle} | CABGen` };
}

const Maintenance = async ({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) => {
  const { lang } = await params;
  const {
    dictionary: { Maintenance },
  } = getTranslateServer(lang);

  return (
    <Section id="maintenance" className="flex-1">
      <div className={`${form_spacing} flex-1`}>
        <div className="flex flex-col items-center justify-center my-5 py-10 mx-5">
          <OptimizedImage
            src="/Home/horizontal_signature_cabgen_dark.png"
            alt="Cabgen logo"
            width={700}
            height={175}
            sizes="(max-width: 1280px) 55vw, 35vw"
            priority
            className="xl:w-[35%] lg:w-[40%] md:w-[50%] sm:w-[55%] w-auto mb-16 mt-5 px-5"
          />
          <div className="flex flex-row justify-evenly items-center gap-3 xl:mb-16 mb-10">
            <Cog
              size={48}
              className="animate-spin-slow xl:h-auto xl:w-auto lg:w-11 lg:h-11 md:w-10 md:h-10 w-8 h-8"
            />
            <h2 className="xl:text-4xl lg:text-3xl md:text-2xl text-xl font-semibold">
              {Maintenance.sectionTitle}
            </h2>
          </div>
          <p className="bg-muted/50 p-5 rounded-lg xl:text-2xl md:text-xl text-base text-justify xl:w-[55%] lg:w-[65%] md:w-[75%] sm:w-[85%] mx-3 w-auto">
            {Maintenance.sectionDescription}
          </p>
        </div>
      </div>
    </Section>
  );
};

export default Maintenance;
