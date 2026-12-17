import React from "react";
import CustomLink from "@/components/common/CustomLink";
import { section_spacing } from "@/styles/tailwind_classes";
import { getTranslateServer } from "@/i18n/getTranslateServer";
import { Locale } from "@/i18n/i18n.config";

const Footer = ({ lang }: { lang: Locale }) => {
  const {
    dictionary: { Footer },
  } = getTranslateServer(lang);

  const links = [
    { name: Footer.faqLink, url: "/faq", disabled: false },
    { name: Footer.termLink, url: "/terms-of-use", disabled: false },
    { name: Footer.privacyPolicy, url: "/privacy-policy", disabled: false },
  ];

  const address = [
    {
      info: "Residência Oficial, Avenida Brasil, 4635 - Manguinhos, Rio de Janeiro - RJ",
    },
    { info: "CEP: 21041-222" },
  ];

  return (
    <footer className="bg-cabgen-400 dark:bg-slate-900 dark:border-t dark:border-border text-white">
      <div className={`grid sm:grid-cols-2 grid-cols-1 ${section_spacing}`}>
        <div className="flex flex-col items-center sm:items-start font-light 2xl:text-2xl sm:text-xl text-base">
          {links.map(({ name, url, disabled }, idx) => (
            <CustomLink
              className="hover:text-cabgen-300 transition-colors"
              href={url}
              key={idx}
              disabled={disabled}
            >
              {name}
            </CustomLink>
          ))}
        </div>
        <div className="flex flex-col items-start font-light 2xl:text-lg text-base">
          {address.map(({ info }, idx) => (
            <div key={idx}>{info}</div>
          ))}
        </div>
      </div>
      <div className="bg-cabgen-300 text-slate-900 dark:bg-slate-950 dark:text-slate-400 dark:border-t dark:border-border/60 text-center 2xl:text-lg sm:text-base text-sm px-1.5 py-3">
        Copyright ©{new Date().getFullYear()} All rights reserved | PROCC - FIOCRUZ
      </div>
    </footer>
  );
};

export default Footer;
