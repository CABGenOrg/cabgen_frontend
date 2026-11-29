import type { Metadata } from "next";
import { type Locale } from "@/i18n/i18n.config";
import { getTranslateServer } from "@/i18n/getTranslateServer";
import AccountSecurity from "@/components/account/security/AccountSecurity";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const { dictionary } = getTranslateServer(lang);
  return { title: `${dictionary.Account.security.title} | CABGen` };
}

const Page = () => <AccountSecurity />;
export default Page;
