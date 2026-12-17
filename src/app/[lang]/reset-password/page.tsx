"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import Section from "@/components/layout/Section";
import CustomLink from "@/components/common/CustomLink";
import OptimizedImage from "@/components/common/OptimizedImage";
import Message from "@/components/common/Message";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import { form_spacing } from "@/styles/tailwind_classes";

const ResetPassword = () => {
  const lang = useLanguage();
  const {
    dictionary: { ResetPassword: dict },
  } = getTranslateClient(lang);

  const token = useSearchParams().get("token");

  return (
    <Section id="reset-password" className="flex-1">
      <div className={`${form_spacing} flex-1`}>
        <div className="w-full max-w-lg py-10 px-6 sm:px-8 bg-card border border-border shadow-md rounded-xl">
          <div className="flex flex-col justify-center items-center">
            <div className="flex flex-row justify-center items-center mb-6">
              <OptimizedImage
                src="/Home/signature_cabgen_dark.png"
                alt="Cabgen logo"
                width={400}
                height={200}
                sizes="(max-width: 640px) 66vw, 240px"
                className="object-cover w-48 sm:w-52 h-auto"
              />
            </div>
            <h1 className="text-xl font-semibold mb-2">{dict.title}</h1>
            {token ? (
              <>
                <p className="text-center text-sm text-muted-foreground mb-6">
                  {dict.description}
                </p>
                <ResetPasswordForm token={token} />
              </>
            ) : (
              <div className="flex flex-col items-center gap-4">
                <Message msg={dict.invalidToken} type="error" />
                <CustomLink
                  href="/forgot-password"
                  className="text-blue-500 hover:text-blue-700"
                >
                  {dict.backToLogin}
                </CustomLink>
              </div>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
};

export default ResetPassword;
