import { apiSlice, ApiResponse, ApiMessage, Paged } from "../../api/apiSlice";
import { requestConfig } from "@/lib/apiConfig";
import handleError from "@/utils/handleError";
import { ANALYSES_ENDPOINTS } from "./analysesEndpoints";

export type ToolVersion = {
  name: string;
  version: string;
};

export type AnalysisResult = {
  coverage: number;
  completeness: string;
  contamination: string;
  genome_size: string;
  contigs: string;
  n50: string;
  primary_species: string;
  secondary_species: string;
  mlst: string;
  poli_mutations: string[];
  other_mutations: string[];
  acquired_resistance: string[];
  vfdb: string[];
  plasmid: string[];
  versions: ToolVersion[];
  database_versions?: ToolVersion[];
};

export type AnalysisResponse = {
  id: string;
  type: string;
  status: string;
  step: string;
  error_message: string;
  sample: string;
  sample_id: string;
  user: string;
  user_id: string;
  metrics: AnalysisResult;
  results_zip_path: string;
  fastqc1: string;
  fastqc2: string;
  started_at: Date;
  finished_at: Date;
};

export type AnalysisInput = {
  type: string;
  sample_id: string;
};

export type AnalysisBatchInput = {
  type: string;
  sample_ids: string[];
};

export type AnalysisTSVDownloadInput = {
  ids: string[];
};

export type AnalysisFilters = {
  originCode?: string;
  type?: string;
  status?: string;
  page?: number;
};

export const analysesService = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAnalyses: builder.query<Paged<AnalysisResponse[]>, AnalysisFilters>({
      query: (filters = {}) => {
        const params = new URLSearchParams();
        if (filters.originCode) params.append("originCode", filters.originCode);
        if (filters.type) params.append("type", filters.type);
        if (filters.status) params.append("status", filters.status);
        if (filters.page) params.append("page", String(filters.page));
        const qs = params.toString();
        const url = qs
          ? `${ANALYSES_ENDPOINTS.DEFAULT}?${qs}`
          : ANALYSES_ENDPOINTS.DEFAULT;
        return requestConfig(url, "GET");
      },
      transformResponse: (res: ApiResponse<AnalysisResponse[]>): Paged<
        AnalysisResponse[]
      > => ({ data: res.data, total_pages: res.total_pages ?? 1 }),
      transformErrorResponse: (res) => handleError(res),
      providesTags: ["Analyses"],
    }),
    getAnalysisByID: builder.query<AnalysisResponse, [string, string]>({
      query: ([id, lang]) =>
        requestConfig(`${ANALYSES_ENDPOINTS.DEFAULT}/${id}`, "GET"),
      transformResponse: (res: ApiResponse<AnalysisResponse>) => res.data,
      transformErrorResponse: (res) => handleError(res),
      providesTags: (_r, _e, [id]) => [{ type: "Analyses", id }],
    }),
    getAnalysisZip: builder.query<Blob, string>({
      query: (id) => ({
        url: `${ANALYSES_ENDPOINTS.DEFAULT}/${id}/download/zip`,
        method: "GET",
        responseHandler: (res: Response) => res.blob(),
      }),
      providesTags: (_r, _e, id) => [{ type: "Analyses", id }],
    }),
    getAnalysisFastQC: builder.query<Blob, [string, string]>({
      query: ([id, report]) => ({
        url: `${ANALYSES_ENDPOINTS.DEFAULT}/${id}/${report}`,
        method: "GET",
        responseHandler: (res: Response) => res.blob(),
      }),
      providesTags: (_r, _e, [id]) => [{ type: "Analyses", id }],
    }),
    downloadBatchAnalysisTSVs: builder.mutation<Blob, AnalysisTSVDownloadInput>({
      query: (data) => ({
        url: ANALYSES_ENDPOINTS.DOWNLOAD_BATCH_TSVS,
        method: "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
        responseHandler: (res: Response) => res.blob(),
      }),
    }),
    createAnalysis: builder.mutation<string, AnalysisInput>({
      query: (data) => requestConfig(ANALYSES_ENDPOINTS.DEFAULT, "POST", data),
      transformResponse: (res: ApiMessage) => res.message,
      transformErrorResponse: (res) => handleError(res),
      invalidatesTags: ["Analyses"],
    }),
    createAnalysesBatch: builder.mutation<string, AnalysisBatchInput>({
      query: (data) =>
        requestConfig(ANALYSES_ENDPOINTS.BATCH, "POST", data),
      transformResponse: (res: ApiMessage) => res.message,
      transformErrorResponse: (res) => handleError(res),
      invalidatesTags: ["Analyses"],
    }),
    deleteAnalysis: builder.mutation<string, string>({
      query: (id) =>
        requestConfig(`${ANALYSES_ENDPOINTS.DEFAULT}/${id}`, "DELETE"),
      transformResponse: (res: ApiMessage) => res.message,
      transformErrorResponse: (res) => handleError(res),
      invalidatesTags: (_r, _e, id) => [{ type: "Analyses", id }, "Analyses"],
    }),
  }),
});

export const {
  useGetAnalysesQuery,
  useGetAnalysisByIDQuery,
  useLazyGetAnalysisZipQuery,
  useLazyGetAnalysisFastQCQuery,
  useDownloadBatchAnalysisTSVsMutation,
  useCreateAnalysisMutation,
  useCreateAnalysesBatchMutation,
  useDeleteAnalysisMutation,
} = analysesService;
