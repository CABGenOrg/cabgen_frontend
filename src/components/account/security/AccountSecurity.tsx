"use client";

import React from "react";
import { Shield } from "lucide-react";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import { useGetProfileQuery } from "@/redux/services/users/usersService";
import ChangeEmailCard from "./ChangeEmailCard";
import ChangePasswordCard from "./ChangePasswordCard";
import DeleteAccountCard from "./DeleteAccountCard";

const AccountSecurity = () => {
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict, Errors },
  } = getTranslateClient(lang);
  const dict = AccountDict.security;

  const { data: profile } = useGetProfileQuery();
  const isNetworkMember = profile?.is_part_of_network === true;

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold mb-5 flex items-center gap-2">
        <Shield className="text-cabgen-400" size={24} />
        <span className="bg-gradient-to-r from-cabgen-700 to-cabgen-400 bg-clip-text text-transparent">
          {dict.title}
        </span>
      </h1>

      <ChangeEmailCard dict={dict} errorsDict={Errors} />
      <ChangePasswordCard dict={dict} errorsDict={Errors} />
      <DeleteAccountCard
        isNetworkMember={isNetworkMember}
        dict={dict}
        errorsDict={Errors}
      />
    </div>
  );
};

export default AccountSecurity;
