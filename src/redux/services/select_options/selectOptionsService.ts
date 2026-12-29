import { apiSlice, ApiResponse } from "@/redux/api/apiSlice";
import { requestConfig } from "@/lib/apiConfig";
import handleError from "@/utils/handleError";
import { SELECT_OPTIONS_ENDPOINTS } from "./selectOptionsEndpoints";

export type SelectOption = {
  label: string;
  value: string;
};

export type EnumSelectsResponse = {
  roles: SelectOption[];
  taxons: SelectOption[];
  genders: SelectOption[];
  health_service_types: SelectOption[];
  analysis_types: SelectOption[];
  analysis_statuses: SelectOption[];
  languages: SelectOption[];
};

export type FormSelectsResponse = {
  genders: SelectOption[];
  laboratories: SelectOption[];
  sequencers: SelectOption[];
  origins: SelectOption[];
  health_services: SelectOption[];
  microorganisms: SelectOption[];
  sample_sources: SelectOption[];
};

export const selectOptionsService = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getEnumSelectOptions: builder.query<EnumSelectsResponse, string>({
      query: (lang) => requestConfig(SELECT_OPTIONS_ENDPOINTS.ENUM, "GET"),
      transformResponse: (res: ApiResponse<EnumSelectsResponse>) => res.data,
      transformErrorResponse: (res) => handleError(res),
      providesTags: ["SelectOptions"],
    }),
    getFormSelectOptions: builder.query<FormSelectsResponse, string>({
      query: (lang) => requestConfig(SELECT_OPTIONS_ENDPOINTS.FORM, "GET"),
      transformResponse: (res: ApiResponse<FormSelectsResponse>) => res.data,
      transformErrorResponse: (res) => handleError(res),
      providesTags: ["SelectOptions"],
    }),
  }),
});

export const { useGetEnumSelectOptionsQuery, useGetFormSelectOptionsQuery } =
  selectOptionsService;
