import type { Metadata } from "next";
import { type Locale } from "@/i18n/i18n.config";
import { getTranslateServer } from "@/i18n/getTranslateServer";
import React from "react";
import Section from "@/components/General/Section";
import LoginForm from "@/components/Login/LoginForm";
import { form_spacing } from "@/styles/tailwind_classes";
import RedirectIfAuthenticated from "@/components/Account/RedirectIfAuthenticated";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const { dictionary } = getTranslateServer(lang);
  return { title: `${dictionary.Login.title} | CABGen` };
}

const Login = () => {
  return (
    <>
      <RedirectIfAuthenticated />
      <Section id="login" className="flex-1">
        <div className={`${form_spacing} flex-1`}>
          <LoginForm />
        </div>
      </Section>
    </>
  );
};

export default Login;
