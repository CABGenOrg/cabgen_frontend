"use client";

import React, { useMemo } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import Modal from "@/components/common/Modal";
import Message from "@/components/common/Message";
import Loading from "@/components/common/Loading";
import TextField from "@/components/forms/TextField";
import SelectField from "@/components/forms/SelectField";
import BinaryToggleField from "@/components/forms/BinaryToggleField";
import LoadingButton from "@/components/forms/LoadingButton";
import {
  useGetCountriesQuery,
  type Country,
} from "@/redux/services/countries/countriesService";
import { useGetCitiesQuery } from "@/redux/services/cities/citiesService";
import { useGetFormSelectOptionsQuery } from "@/redux/services/select_options/selectOptionsService";
import {
  useCreateSampleMutation,
  useUpdateSampleMutation,
  type SampleResponse,
  type SampleInput,
} from "@/redux/services/samples/samplesService";
import {
  useCreateAdminSampleMutation,
  useUpdateAdminSampleMutation,
  type AdminSampleInput,
} from "@/redux/services/admin/adminSamplesService";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import { useFormDraft } from "@/hooks/useFormDraft";
import { sortOptionsByLabel } from "@/utils/formatters";
import { formatApiError } from "@/utils/formatApiError";
import {
  createSampleSchema,
  buildSampleInitialValues,
  buildSampleUpdatePayload,
  buildSampleCreatePayload,
  type SampleFormData,
} from "./sampleFormSchema";

type OptionItem = { value: string; label: string };

interface SampleFormModalProps {
  open: boolean;
  onClose: () => void;
  scope: "user" | "admin";
  errorsDict: Record<string, string>;
  initial?: SampleResponse | null;
}

interface SampleFormModalBodyProps extends SampleFormModalProps {
  countries: Country[];
  cities: OptionItem[];
  formOptions: {
    laboratories: OptionItem[];
    origins: OptionItem[];
    microorganisms: OptionItem[];
    sample_sources: OptionItem[];
    sequencers: OptionItem[];
    health_services: OptionItem[];
    genders: OptionItem[];
  };
}

const SampleFormModalBody: React.FC<SampleFormModalBodyProps> = ({
  open,
  onClose,
  scope,
  errorsDict,
  initial,
  countries,
  cities,
  formOptions,
}) => {
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict },
  } = getTranslateClient(lang);
  const seqDict = AccountDict.sequences;
  const adminDict = AccountDict.admin;
  const isEdit = !!initial;
  const isAdmin = scope === "admin";

  const requiredMsg = isAdmin
    ? adminDict.validation.required
    : seqDict.validation.required;
  const placeholder = isAdmin
    ? adminDict.selectPlaceholder
    : seqDict.selectPlaceholder;
  const modalTitle = isAdmin
    ? isEdit
      ? adminDict.edit
      : adminDict.newSample
    : isEdit
      ? seqDict.edit
      : seqDict.newSample;
  const cancelLabel = isAdmin ? adminDict.cancel : seqDict.cancel;
  const submitLabel = isAdmin
    ? isEdit
      ? adminDict.save
      : adminDict.createSample
    : seqDict.save;

  const sampleSchema = useMemo(
    () => createSampleSchema(requiredMsg, seqDict.networkValidation),
    [requiredMsg, seqDict.networkValidation],
  );

  const genderOptions = useMemo(
    () => formOptions.genders ?? [],
    [formOptions.genders],
  );
  const laboratoryOptions = useMemo(
    () => sortOptionsByLabel(formOptions.laboratories ?? []),
    [formOptions.laboratories],
  );
  const cityOptions = useMemo(() => sortOptionsByLabel(cities ?? []), [cities]);
  const healthServiceOptions = useMemo(
    () => sortOptionsByLabel(formOptions.health_services ?? []),
    [formOptions.health_services],
  );
  const countryOptions = useMemo(
    () => sortOptionsByLabel(countries ?? []),
    [countries],
  );
  const origins = useMemo(
    () => sortOptionsByLabel(formOptions.origins ?? []),
    [formOptions.origins],
  );
  const microorganisms = useMemo(
    () => sortOptionsByLabel(formOptions.microorganisms ?? []),
    [formOptions.microorganisms],
  );
  const sampleSources = useMemo(
    () => sortOptionsByLabel(formOptions.sample_sources ?? []),
    [formOptions.sample_sources],
  );
  const sequencers = useMemo(
    () => sortOptionsByLabel(formOptions.sequencers ?? []),
    [formOptions.sequencers],
  );

  const seqOther = AccountDict.option.sequencer.other;
  const labOther = AccountDict.option.laboratory.other;
  const hsOther = AccountDict.option.healthService.other;

  const initialValues = useMemo(
    () =>
      buildSampleInitialValues(
        initial,
        {
          cityOptions,
          genderOptions,
          countryOptions,
          origins,
          sampleSources,
          microorganisms,
          sequencers,
          laboratoryOptions,
          healthServiceOptions,
        },
        { seqOther, labOther, hsOther },
      ),
    [
      initial,
      cityOptions,
      genderOptions,
      countryOptions,
      origins,
      sampleSources,
      microorganisms,
      sequencers,
      laboratoryOptions,
      healthServiceOptions,
      seqOther,
      labOther,
      hsOther,
    ],
  );

  const form = useForm<SampleFormData>({
    resolver: zodResolver(sampleSchema),
    values: initialValues,
    // Create mode has no `values`; defaults avoid zod raw "undefined" errors
    defaultValues: {
      collection_date: "",
      run_number: "",
      run_date: "",
      city: "",
      origin_code: "",
      in_network: "",
      gender: "",
      date_of_birth: "",
      country_code: "",
      origin_id: "",
      sample_source_id: "",
      microorganism_id: "",
      sequencer_id: "",
      laboratory_id: "",
      health_service_id: "",
    },
  });

  const { clearDraft } = useFormDraft(form, `sample-create:${scope}`, {
    enabled: !isEdit,
  });

  const handleCancel = () => {
    clearDraft();
    form.reset();
    onClose();
  };

  const [createUserSample, userCreateState] = useCreateSampleMutation();
  const [updateUserSample, userUpdateState] = useUpdateSampleMutation();
  const [createAdminSample, adminCreateState] = useCreateAdminSampleMutation();
  const [updateAdminSample, adminUpdateState] = useUpdateAdminSampleMutation();

  const isLoading = isAdmin
    ? adminCreateState.isLoading || adminUpdateState.isLoading
    : userCreateState.isLoading || userUpdateState.isLoading;
  const error = isAdmin
    ? adminCreateState.error || adminUpdateState.error
    : userCreateState.error || userUpdateState.error;

  const onSubmit: SubmitHandler<SampleFormData> = async (data) => {
    try {
      if (isEdit && initial) {
        const payload = buildSampleUpdatePayload(initialValues, data);
        if (!payload) return;
        if (isAdmin) {
          await updateAdminSample({
            id: initial.id,
            data: payload as Partial<AdminSampleInput>,
          }).unwrap();
        } else {
          await updateUserSample({
            id: initial.id,
            data: payload as unknown as SampleInput,
          }).unwrap();
        }
      } else {
        const payload = buildSampleCreatePayload(data);
        if (isAdmin) {
          await createAdminSample(
            payload as unknown as AdminSampleInput,
          ).unwrap();
        } else {
          await createUserSample(payload as unknown as SampleInput).unwrap();
        }
      }
      if (!isEdit) clearDraft();
      form.reset();
      onClose();
    } catch {}
  };

  const errorMessage = formatApiError(error, errorsDict);

  return (
    <Modal open={open} onClose={onClose} title={modalTitle}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid sm:grid-cols-2 grid-cols-1 gap-x-6 gap-y-4">
            <TextField
              name="origin_code"
              label={seqDict.originCode}
              form={form}
              required
            />
            <SelectField
              name="country_code"
              label={seqDict.country}
              form={form}
              options={countryOptions}
              placeholder={placeholder}
              required
            />
            <TextField
              name="collection_date"
              label={seqDict.collectionDate}
              form={form}
              type="date"
              required
            />
            <TextField
              name="run_number"
              label={seqDict.runNumber}
              form={form}
              required
            />
            <TextField
              name="run_date"
              label={seqDict.runDate}
              form={form}
              type="date"
              required
            />
            <SelectField
              name="gender"
              label={seqDict.gender}
              form={form}
              options={genderOptions}
              placeholder={placeholder}
            />
            <TextField
              name="date_of_birth"
              label={seqDict.dateOfBirth}
              form={form}
              type="date"
            />
            <SelectField
              name="origin_id"
              label={seqDict.origin}
              form={form}
              options={origins}
              placeholder={placeholder}
              required
            />
            <SelectField
              name="sample_source_id"
              label={seqDict.sampleSource}
              form={form}
              options={sampleSources}
              placeholder={placeholder}
              required
            />
            <SelectField
              name="microorganism_id"
              label={seqDict.microorganism}
              form={form}
              options={microorganisms}
              placeholder={placeholder}
              required
            />
            <SelectField
              name="sequencer_id"
              label={seqDict.sequencer}
              form={form}
              options={sequencers}
              placeholder={placeholder}
              required
            />
            <SelectField
              name="laboratory_id"
              label={seqDict.laboratory}
              form={form}
              options={laboratoryOptions}
              placeholder={placeholder}
              required
            />
            <SelectField
              name="health_service_id"
              label={seqDict.healthService}
              form={form}
              options={healthServiceOptions}
              placeholder={placeholder}
              required
            />
            <SelectField
              name="city"
              label={seqDict.city}
              form={form}
              options={cityOptions}
              placeholder={placeholder}
              required
            />
            <BinaryToggleField
              name="in_network"
              label={seqDict.isPartOfNetwork}
              form={form}
              yesLabel={seqDict.networkYes}
              noLabel={seqDict.networkNo}
              hint={seqDict.networkHint}
              required
              className="sm:col-span-2 flex flex-col items-center text-center"
            />
          </div>

          <div className="flex justify-end gap-3 mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              className="px-6 py-2 text-base"
            >
              {cancelLabel}
            </Button>
            <LoadingButton
              type="submit"
              className="bg-green-600 hover:bg-green-700 rounded-lg px-6 py-2 text-base text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-2"
              loading={isLoading}
            >
              {submitLabel}
            </LoadingButton>
          </div>

          {errorMessage && (
            <div className="mt-4">
              <Message msg={errorMessage} type="error" />
            </div>
          )}
        </form>
      </Form>
    </Modal>
  );
};

const SampleFormModal: React.FC<SampleFormModalProps> = ({
  open,
  onClose,
  scope,
  errorsDict,
  initial,
}) => {
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict },
  } = getTranslateClient(lang);
  const seqDict = AccountDict.sequences;
  const adminDict = AccountDict.admin;

  const title =
    scope === "admin"
      ? initial
        ? adminDict.edit
        : adminDict.newSample
      : initial
        ? seqDict.edit
        : seqDict.newSample;

  const { data: countries, error: countriesError } = useGetCountriesQuery(lang);
  const { data: cities, error: citiesError } = useGetCitiesQuery(lang);
  const { data: formOptions, error: formOptionsError } =
    useGetFormSelectOptionsQuery(lang);

  if (countriesError || citiesError || formOptionsError) {
    return (
      <Modal open={open} onClose={onClose} title={title}>
        <Message msg={seqDict.optionsLoadError} type="error" />
      </Modal>
    );
  }

  if (!countries || !cities || !formOptions) {
    return (
      <Modal open={open} onClose={onClose} title={title}>
        <div className="flex justify-center py-8">
          <Loading />
        </div>
      </Modal>
    );
  }

  return (
    <SampleFormModalBody
      open={open}
      onClose={onClose}
      scope={scope}
      errorsDict={errorsDict}
      initial={initial}
      countries={countries}
      cities={cities}
      formOptions={formOptions}
    />
  );
};

export default SampleFormModal;
