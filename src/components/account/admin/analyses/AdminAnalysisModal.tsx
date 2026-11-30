"use client";

import React, { useMemo } from "react";
import Modal from "@/components/common/Modal";
import Message from "@/components/common/Message";
import Loading from "@/components/common/Loading";
import { useGetEnumSelectOptionsQuery } from "@/redux/services/select_options/selectOptionsService";
import { useGetAdminSamplesQuery } from "@/redux/services/admin/adminSamplesService";
import { useGetUsersQuery } from "@/redux/services/admin/adminUsersService";
import type { AdminAnalysisResponse } from "@/redux/services/admin/adminAnalysesService";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import { sortOptionsByLabel } from "@/utils/formatters";
import { AdminAnalysisCreateForm } from "./AdminAnalysisCreateForm";
import { AdminAnalysisEditForm } from "./AdminAnalysisEditForm";

type AdminAnalysisModalProps = {
  open: boolean;
  onClose: () => void;
  errorsDict: Record<string, string>;
  initial?: AdminAnalysisResponse | null;
};

const AdminAnalysisModal: React.FC<AdminAnalysisModalProps> = ({
  open,
  onClose,
  errorsDict,
  initial,
}) => {
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict, Errors },
  } = getTranslateClient(lang);
  const analysisDict = AccountDict.analyses;
  const adminDict = AccountDict.admin;
  const isEdit = !!initial;

  const { data: enumOptions, error: enumError } =
    useGetEnumSelectOptionsQuery(lang);
  const { data: samplesPaged, error: samplesError } = useGetAdminSamplesQuery({
    lang,
  });
  const { data: usersPaged, error: usersError } = useGetUsersQuery({
    input: "",
  });
  const samples = samplesPaged?.data;
  const users = usersPaged?.data;

  const typeOptions = enumOptions?.analysis_types ?? [];
  const sampleOptions = useMemo(
    () =>
      sortOptionsByLabel(
        (samples ?? []).map((s) => ({ value: s.id, label: s.origin_code })),
      ),
    [samples],
  );
  const userOptions = useMemo(
    () =>
      sortOptionsByLabel(
        (users ?? []).map((u) => ({ value: u.id, label: u.username })),
      ),
    [users],
  );
  const statusOptions = useMemo(
    () =>
      Object.entries(analysisDict.statusValues).map(([value, label]) => ({
        value,
        label,
      })),
    [analysisDict.statusValues],
  );

  const title = isEdit ? adminDict.edit : adminDict.createAnalysis;

  if (enumError || samplesError || usersError) {
    return (
      <Modal open={open} onClose={onClose} title={title}>
        <Message msg={Errors.optionsLoadError} type="error" />
      </Modal>
    );
  }

  if (!enumOptions || !samples || !users) {
    return (
      <Modal open={open} onClose={onClose} title={title}>
        <div className="flex justify-center py-8">
          <Loading />
        </div>
      </Modal>
    );
  }

  return (
    <Modal open={open} onClose={onClose} title={title}>
      {initial ? (
        <AdminAnalysisEditForm
          initial={initial}
          onClose={onClose}
          errorsDict={errorsDict}
          statusOptions={statusOptions}
          adminDict={adminDict}
          analysisDict={analysisDict}
        />
      ) : (
        <AdminAnalysisCreateForm
          onClose={onClose}
          errorsDict={errorsDict}
          typeOptions={typeOptions}
          sampleOptions={sampleOptions}
          userOptions={userOptions}
          labels={{
            required: analysisDict.validation.required,
            type: analysisDict.type,
            selectType: analysisDict.selectType,
            sample: analysisDict.sample,
            selectSample: analysisDict.selectSample,
            user: adminDict.user,
            selectPlaceholder: adminDict.selectPlaceholder,
            cancel: adminDict.cancel,
            createAnalysis: adminDict.createAnalysis,
          }}
        />
      )}
    </Modal>
  );
};

export default AdminAnalysisModal;
