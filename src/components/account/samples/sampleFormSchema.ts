import { z } from "zod";
import { emptyToNull } from "@/utils/zodHelpers";
import { getChangedFields } from "@/utils/getChangedFields";
import { formatDateInput, matchOptionValue } from "@/utils/formatters";
import { translateSentinel } from "@/utils/translateSentinel";
import type { SampleResponse } from "@/redux/services/samples/samplesService";

export const createSampleSchema = (
  requiredMsg: string,
  networkValidationMsg: string,
) =>
  z.object({
    collection_date: z.string().min(1, requiredMsg),
    run_number: z.string().min(1, requiredMsg),
    run_date: z.string().min(1, requiredMsg),
    city: z.string().min(1, requiredMsg),
    origin_code: z.string().min(1, requiredMsg),
    in_network: z.string().min(1, networkValidationMsg),
    gender: emptyToNull.optional(),
    date_of_birth: emptyToNull.optional(),
    country_code: z.string().min(1, requiredMsg),
    origin_id: z.string().min(1, requiredMsg),
    sample_source_id: z.string().min(1, requiredMsg),
    microorganism_id: z.string().min(1, requiredMsg),
    sequencer_id: z.string().min(1, requiredMsg),
    laboratory_id: z.string().min(1, requiredMsg),
    health_service_id: z.string().min(1, requiredMsg),
  });

export type SampleFormData = z.infer<ReturnType<typeof createSampleSchema>>;

type OptionItem = { value: string; label: string };

interface SampleInitialOptions {
  cityOptions: OptionItem[];
  genderOptions: OptionItem[];
  countryOptions: OptionItem[];
  origins: OptionItem[];
  sampleSources: OptionItem[];
  microorganisms: OptionItem[];
  sequencers: OptionItem[];
  laboratoryOptions: OptionItem[];
  healthServiceOptions: OptionItem[];
}

interface SentinelLabels {
  seqOther: string;
  labOther: string;
  hsOther: string;
}

export const buildSampleInitialValues = (
  initial: SampleResponse | null | undefined,
  options: SampleInitialOptions,
  sentinels: SentinelLabels,
): SampleFormData | undefined => {
  if (!initial) return undefined;
  return {
    collection_date: formatDateInput(initial.collection_date),
    run_number: initial.run_number ?? "",
    run_date: formatDateInput(initial.run_date),
    city: matchOptionValue(options.cityOptions, initial.city),
    origin_code: initial.origin_code ?? "",
    in_network: initial.in_network === true ? "yes" : "no",
    gender: matchOptionValue(options.genderOptions, initial.gender),
    date_of_birth: formatDateInput(initial.date_of_birth),
    country_code: matchOptionValue(
      options.countryOptions,
      initial.country_code,
    ),
    origin_id: matchOptionValue(options.origins, initial.origin),
    sample_source_id: matchOptionValue(
      options.sampleSources,
      initial.sample_source,
    ),
    microorganism_id: matchOptionValue(
      options.microorganisms,
      initial.microorganism,
    ),
    sequencer_id: matchOptionValue(
      options.sequencers,
      translateSentinel(
        initial.sequencer,
        "option.sequencer.other",
        sentinels.seqOther,
      ),
    ),
    laboratory_id: matchOptionValue(
      options.laboratoryOptions,
      translateSentinel(
        initial.laboratory,
        "option.laboratory.other",
        sentinels.labOther,
      ),
    ),
    health_service_id: matchOptionValue(
      options.healthServiceOptions,
      translateSentinel(
        initial.health_service,
        "option.healthService.other",
        sentinels.hsOther,
      ),
    ),
  };
};

export const buildSampleUpdatePayload = (
  initialValues: SampleFormData | undefined,
  data: SampleFormData,
): Record<string, unknown> | null => {
  const changed = getChangedFields(
    initialValues ?? ({} as SampleFormData),
    data,
  );
  if (Object.keys(changed).length === 0) return null;
  const payload = { ...changed } as Record<string, unknown>;
  if ("in_network" in payload) {
    payload.in_network = payload.in_network === "yes";
  }
  return payload;
};

export const buildSampleCreatePayload = (data: SampleFormData) => ({
  ...data,
  in_network: data.in_network === "yes",
});
