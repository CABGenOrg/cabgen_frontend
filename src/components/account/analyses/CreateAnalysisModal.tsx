"use client";

import React, { useMemo } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormItem,
  FormLabel,
  FormMessage,
  FormControl,
  FormField,
} from "@/components/ui/form";
import Modal from "@/components/common/Modal";
import Message from "@/components/common/Message";
import Loading from "@/components/common/Loading";
import LoadingButton from "@/components/forms/LoadingButton";
import { SmartSelect } from "@/components/forms/SmartSelect";
import { MultiSelect } from "@/components/forms/MultiSelect";
import { label_class } from "@/styles/tailwind_classes";
import { formatApiError } from "@/utils/formatApiError";
import { formatDate, sortOptionsByLabel } from "@/utils/formatters";
import { useFormDraft } from "@/hooks/useFormDraft";
import { useCreateAnalysesBatchMutation } from "@/redux/services/analyses/analysesService";
import { useGetEnumSelectOptionsQuery } from "@/redux/services/select_options/selectOptionsService";
import {
  useGetSamplesQuery,
  type SampleResponse,
} from "@/redux/services/samples/samplesService";

interface CreateAnalysisModalProps {
  open: boolean;
  onClose: () => void;
  lang: string;
  dict: {
    createAnalysis: string;
    type: string;
    selectType: string;
    sample: string;
    selectSample: string;
    cancel: string;
    validation: { required: string };
  };
  errorsDict: Record<string, string>;
}

const CreateAnalysisModal: React.FC<CreateAnalysisModalProps> = ({
  open,
  onClose,
  lang,
  dict,
  errorsDict,
}) => {
  const [createAnalysesBatch, { isLoading: creating, error: createError }] =
    useCreateAnalysesBatchMutation();

  const { data: enumOptions, isLoading: loadingEnums } =
    useGetEnumSelectOptionsQuery(lang);
  const { data: samplesPaged, isLoading: loadingSamples } =
    useGetSamplesQuery({ input: "", lang });

  const sampleOptions = useMemo(
    () =>
      sortOptionsByLabel(
        (samplesPaged?.data ?? []).map((s: SampleResponse) => ({
          value: s.id,
          label: `${s.origin_code} — ${s.microorganism} (${formatDate(
            s.collection_date,
            lang,
          )})`,
        })),
      ),
    [samplesPaged?.data, lang],
  );

  const createSchema = useMemo(
    () =>
      z.object({
        type: z.string().min(1, dict.validation.required),
        sample_ids: z
          .array(z.string().min(1))
          .min(1, dict.validation.required),
      }),
    [dict.validation.required],
  );

  type CreateFormData = z.infer<typeof createSchema>;

  const form = useForm<CreateFormData>({
    resolver: zodResolver(createSchema),
    defaultValues: { type: "", sample_ids: [] },
  });

  const { clearDraft } = useFormDraft(form, "analysis-create");

  const handleCancel = () => {
    clearDraft();
    form.reset();
    onClose();
  };

  const analysisTypeOptions = enumOptions?.analysis_types ?? [];

  const onSubmit: SubmitHandler<CreateFormData> = async (data) => {
    try {
      await createAnalysesBatch(data).unwrap();
      clearDraft();
      form.reset();
      onClose();
    } catch {}
  };

  const isBusy = creating || loadingEnums || loadingSamples;
  const errorMessage = formatApiError(createError, errorsDict);

  return (
    <Modal open={open} onClose={onClose} title={dict.createAnalysis}>
      {loadingEnums || loadingSamples ? (
        <div className="flex justify-center py-8">
          <Loading />
        </div>
      ) : (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid grid-cols-1 gap-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={label_class}>
                      {dict.type} <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <SmartSelect
                        value={field.value}
                        onChange={field.onChange}
                        options={analysisTypeOptions}
                        placeholder={dict.selectType}
                      />
                    </FormControl>
                    <FormMessage className="text-red-600" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="sample_ids"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={label_class}>
                      {dict.sample} <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <MultiSelect
                        values={field.value}
                        onChange={field.onChange}
                        options={sampleOptions}
                        placeholder={dict.selectSample}
                        searchable
                      />
                    </FormControl>
                    <FormMessage className="text-red-600" />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={isBusy}
                className="px-6 py-2 text-base"
              >
                {dict.cancel}
              </Button>
              <LoadingButton
                type="submit"
                className="bg-green-600 hover:bg-green-700 rounded-lg px-6 py-2 text-base text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-2"
                loading={creating}
              >
                {dict.createAnalysis}
              </LoadingButton>
            </div>

            {errorMessage && (
              <div className="mt-4">
                <Message msg={errorMessage} type="error" />
              </div>
            )}
          </form>
        </Form>
      )}
    </Modal>
  );
};

export default CreateAnalysisModal;
