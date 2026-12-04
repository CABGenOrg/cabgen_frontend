import { apiSlice, ApiResponse } from "../../api/apiSlice";
import { requestConfig } from "@/lib/apiConfig";
import { COUNTRIES_ENDPOINTS } from "./countriesEndpoints";
import handleError from "@/utils/handleError";
import { SelectOption } from "../select_options/selectOptionsService";

export type Country = SelectOption;

export const countriesService = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCountries: builder.query<Country[], string>({
      query: (lang) => requestConfig(COUNTRIES_ENDPOINTS.DEFAULT, "GET"),
      transformResponse: (res: ApiResponse<Country[]>) => res.data,
      transformErrorResponse: (response) => handleError(response),
      providesTags: ["Countries"],
    }),
  }),
});

export const { useGetCountriesQuery } = countriesService;
