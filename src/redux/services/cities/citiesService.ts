import { apiSlice, ApiResponse } from "@/redux/api/apiSlice";
import { requestConfig } from "@/lib/apiConfig";
import handleError from "@/utils/handleError";
import { CITIES_ENDPOINTS } from "./citiesEndpoints";
import { SelectOption } from "../select_options/selectOptionsService";

export const citiesService = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCities: builder.query<SelectOption[], string>({
      query: (lang) => requestConfig(CITIES_ENDPOINTS.DEFAULT, "GET"),
      transformResponse: (res: ApiResponse<SelectOption[]>) => res.data,
      transformErrorResponse: (res) => handleError(res),
      providesTags: ["Cities"],
    }),
  }),
});

export const { useGetCitiesQuery } = citiesService;
