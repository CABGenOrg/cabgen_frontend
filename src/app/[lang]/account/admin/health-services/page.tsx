import type { Metadata } from "next";
import { type Locale } from "@/i18n/i18n.config";
import { getTranslateServer } from "@/i18n/getTranslateServer";
import AdminHealthServices from "@/components/account/admin/health-services/AdminHealthServices";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const { dictionary } = getTranslateServer(lang);
  return { title: `${dictionary.Account.admin.healthServices} | CABGen` };
}

const Page = () => <AdminHealthServices />;
export default Page;
