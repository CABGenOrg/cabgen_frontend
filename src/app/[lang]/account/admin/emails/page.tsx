import type { Metadata } from "next";
import { type Locale } from "@/i18n/i18n.config";
import { getTranslateServer } from "@/i18n/getTranslateServer";
import AdminEmails from "@/components/account/admin/emails/AdminEmails";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const { dictionary } = getTranslateServer(lang);
  return { title: `${dictionary.Account.admin.emails.title} | CABGen` };
}

const Page = () => <AdminEmails />;
export default Page;
