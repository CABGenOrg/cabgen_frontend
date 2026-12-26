import "./globals.css";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import localFont from "next/font/local";
import Menu from "@/components/layout/Menu";
import Footer from "@/components/layout/Footer";
import StoreProvider from "@/providers/StoreProvider";
import { i18n, type Locale } from "@/i18n/i18n.config";
import { LanguageProvider } from "@/providers/LanguageContext";
import { AuthProvider } from "@/providers/AuthContext";
import WarningBanner from "@/components/home/WarningBanner";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getServerUser } from "@/lib/serverAuth";
import { getPublicRuntimeConfig } from "@/lib/runtimeConfig";

const futura = localFont({
  src: [
    {
      path: "../../fonts/Futura_Light_font.ttf",
      weight: "300",
      style: "normal",
    },
    {
      path: "../../fonts/Futura_Book_font.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../fonts/Futura_Book_Italic_font.ttf",
      weight: "400",
      style: "italic",
    },
    {
      path: "../../fonts/Futura_Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../fonts/Futura_Bold_font.ttf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../../fonts/Futura_Bold_Italic_font.ttf",
      weight: "700",
      style: "italic",
    },
    {
      path: "../../fonts/Futura_Extra_Black_font.ttf",
      weight: "800",
      style: "normal",
    },
  ],
});

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  await params;
  return {
    title: "CABGen",
    description:
      "A Web Application for the Bioinformatic Analysis of Bacterial Genomes",
    icons: {
      icon: "/favicon.ico",
    },
  };
}

export const dynamicParams = false;

export const generateStaticParams = async () => {
  return i18n.locales.map((locale) => ({ lang: locale }));
};

const RootLayout = async ({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}>) => {
  const initialUser = await getServerUser();
  const { apiUrl, officialUrl, warningKey } = getPublicRuntimeConfig();
  const { lang } = await params;
  if (!i18n.locales.includes(lang as Locale)) {
    notFound();
  }
  const validLang = lang as Locale;
  const cookieStore = await cookies();
  const rawTheme = cookieStore.get("CABGEN_THEME")?.value;
  const ssrTheme =
    rawTheme === "dark" || rawTheme === "light" ? rawTheme : undefined;

  return (
    <html
      lang={validLang}
      className={ssrTheme}
      style={ssrTheme ? { colorScheme: ssrTheme } : undefined}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
    >
      <body className={`${futura.className} flex flex-col min-h-screen`}>
        <ThemeProvider
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
          initialResolvedTheme={ssrTheme}
        >
        <TooltipProvider delayDuration={200}>
        <StoreProvider apiUrl={apiUrl}>
          <AuthProvider initialUser={initialUser}>
            <LanguageProvider lang={validLang}>
              <Menu lang={validLang} />
              <WarningBanner officialUrl={officialUrl} warningKey={warningKey} />
              <main className="flex-1 flex flex-col">
                {children}
              </main>
              <Footer lang={validLang} />
              <Toaster />
            </LanguageProvider>
          </AuthProvider>
        </StoreProvider>
        </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
};

export default RootLayout;
