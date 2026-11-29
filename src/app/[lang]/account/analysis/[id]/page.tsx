import type { Metadata } from "next";
import { type Locale } from "@/i18n/i18n.config";
import { getTranslateServer } from "@/i18n/getTranslateServer";
import AccountAnalysisDetail from "@/components/account/analyses/detail/AccountAnalysisDetail";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const { dictionary } = getTranslateServer(lang);
  return { title: `${dictionary.Account.analyses.title} | CABGen` };
}

const Page = () => <AccountAnalysisDetail />;
export default Page;
