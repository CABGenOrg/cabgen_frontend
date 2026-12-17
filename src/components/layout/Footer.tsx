import React from "react";
import { MapPin } from "lucide-react";
import CustomLink from "@/components/common/CustomLink";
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
      <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8 grid sm:grid-cols-2 grid-cols-1 gap-6 items-start">
        <div className="flex flex-col items-center sm:items-start gap-2 text-sm sm:text-base font-medium">
          {links.map(({ name, url, disabled }, idx) => (
            <CustomLink
              className="hover:text-cabgen-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded"
              href={url}
              key={idx}
              disabled={disabled}
            >
              {name}
            </CustomLink>
          ))}
        </div>
        <div className="flex items-start justify-center sm:justify-end gap-2 text-sm sm:text-base text-white/90">
          <MapPin size={18} className="shrink-0 mt-0.5 text-white/80" />
          <div className="flex flex-col items-start text-left">
            {address.map(({ info }, idx) => (
              <span key={idx}>{info}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="bg-cabgen-300 text-slate-900 dark:bg-slate-950 dark:text-slate-400 dark:border-t dark:border-border/60 text-center text-xs sm:text-sm px-4 py-3">
        Copyright ©{new Date().getFullYear()} All rights reserved | PROCC - FIOCRUZ
      </div>
    </footer>
  );
};

export default Footer;
