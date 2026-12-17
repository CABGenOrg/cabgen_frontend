"use client";

import React from "react";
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
import Message from "@/components/common/Message";
import LoadingButton from "@/components/forms/LoadingButton";
import { SmartSelect } from "@/components/forms/SmartSelect";
import { MultiSelect } from "@/components/forms/MultiSelect";
import { label_class } from "@/styles/tailwind_classes";
import { formatApiError } from "@/utils/formatApiError";
import { useFormDraft } from "@/hooks/useFormDraft";
import {
  useCreateAdminAnalysesBatchMutation,
  type AdminAnalysisBatchInput,
} from "@/redux/services/admin/adminAnalysesService";

type OptionItem = { value: string; label: string };

interface AdminAnalysisCreateFormProps {
  onClose: () => void;
  errorsDict: Record<string, string>;
  typeOptions: OptionItem[];
  sampleOptions: OptionItem[];
  userOptions: OptionItem[];
  labels: {
    required: string;
    type: string;
    selectType: string;
    sample: string;
    selectSample: string;
    user: string;
    selectPlaceholder: string;
    cancel: string;
    createAnalysis: string;
  };
}

export const AdminAnalysisCreateForm: React.FC<
  AdminAnalysisCreateFormProps
> = ({
  onClose,
  errorsDict,
  typeOptions,
  sampleOptions,
  userOptions,
  labels,
}) => {
  const createSchema = z.object({
    type: z.string().min(1, labels.required),
    sample_ids: z.array(z.string().min(1)).min(1, labels.required),
    user_id: z.string().min(1, labels.required),
  });

  type CreateFormData = z.infer<typeof createSchema>;

  const form = useForm<CreateFormData>({
    resolver: zodResolver(createSchema),
    defaultValues: { type: "", sample_ids: [], user_id: "" },
  });

  const { clearDraft } = useFormDraft(form, "admin-analysis-create");

  const handleCancel = () => {
    clearDraft();
    form.reset();
    onClose();
  };

  const [createAdminAnalysesBatch, { isLoading, error }] =
    useCreateAdminAnalysesBatchMutation();

  const onCreate: SubmitHandler<CreateFormData> = async (data) => {
    try {
      await createAdminAnalysesBatch(
        data as unknown as AdminAnalysisBatchInput,
      ).unwrap();
      clearDraft();
      form.reset();
      onClose();
    } catch {}
  };

  const errorMessage = formatApiError(error, errorsDict);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onCreate)}>
        <div className="grid grid-cols-1 gap-4">
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={label_class}>
                  {labels.type} <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <SmartSelect
                    value={field.value}
                    onChange={field.onChange}
                    options={typeOptions}
                    placeholder={labels.selectType}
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
                  {labels.sample} <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <MultiSelect
                    values={field.value}
                    onChange={field.onChange}
                    options={sampleOptions}
                    placeholder={labels.selectSample}
                    searchable
                  />
                </FormControl>
                <FormMessage className="text-red-600" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="user_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={label_class}>
                  {labels.user} <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <SmartSelect
                    value={field.value}
                    onChange={field.onChange}
                    options={userOptions}
                    placeholder={labels.selectPlaceholder}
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
            disabled={isLoading}
            className="px-6 py-2 text-base"
          >
            {labels.cancel}
          </Button>
          <LoadingButton
            type="submit"
            className="bg-green-600 hover:bg-green-700 rounded-lg px-6 py-2 text-base text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-2"
            loading={isLoading}
          >
            {labels.createAnalysis}
          </LoadingButton>
        </div>

        {errorMessage && (
          <div className="mt-4">
            <Message msg={errorMessage} type="error" />
          </div>
        )}
      </form>
    </Form>
  );
};
