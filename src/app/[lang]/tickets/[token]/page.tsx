import type { Metadata } from "next";
import { type Locale } from "@/i18n/i18n.config";
import { getTranslateServer } from "@/i18n/getTranslateServer";
import PublicTicketView from "@/components/tickets/PublicTicketView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale; token: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const { dictionary } = getTranslateServer(lang);
  return { title: `${dictionary.PublicTicket.title} | CABGen` };
}

const Page = async ({
  params,
}: {
  params: Promise<{ lang: Locale; token: string }>;
}) => {
  const { token } = await params;
  return <PublicTicketView token={token} />;
};

export default Page;
