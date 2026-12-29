import type { Metadata } from "next";
import { type Locale } from "@/i18n/i18n.config";
import { getTranslateServer } from "@/i18n/getTranslateServer";
import React from "react";
import Section from "@/components/layout/Section";
import FaqAccordion from "@/components/faq/FaqAccordion";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const { dictionary } = getTranslateServer(lang);
  return { title: `${dictionary.FAQ.title} | CABGen` };
}

const FAQPage = async ({ params }: { params: Promise<{ lang: Locale }> }) => {
  const { lang } = await params;
  const {
    dictionary: { FAQ },
  } = getTranslateServer(lang);

  return (
    <Section id="faq" animated className="flex-1">
      <FaqAccordion
        title={FAQ.title}
        subtitle={FAQ.subtitle}
        sections={FAQ.sections}
        searchPlaceholder={FAQ.searchPlaceholder}
        noResults={FAQ.noResults}
        resultsCount={FAQ.resultsCount}
        resultsCountSg={FAQ.resultsCountSg}
      />
    </Section>
  );
};

export default FAQPage;
