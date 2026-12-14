import { apiSlice, ApiResponse, ApiMessage } from "../../api/apiSlice";
import { requestConfig } from "@/lib/apiConfig";
import handleError from "@/utils/handleError";
import { CONTACT_ENDPOINTS } from "./contactEndpoints";

export type PublicTicketMessageResponse = {
  id: string;
  sender_type: string;
  sender_name: string;
  message: string;
  created_at: string;
};

export type PublicTicketResponse = {
  subject: string;
  message: string;
  status: string;
  created_at: string;
  messages: PublicTicketMessageResponse[];
};

export type CreateTicketMessageInput = {
  message: string;
};

export const contactService = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    contact: builder.mutation<ApiMessage, Record<string, string>>({
      query: (contactData) =>
        requestConfig(CONTACT_ENDPOINTS.CONTACT, "POST", contactData),
      transformErrorResponse: (response) => handleError(response),
      invalidatesTags: ["Tickets"],
    }),
    getPublicTicket: builder.query<PublicTicketResponse, string>({
      query: (token) =>
        requestConfig(`${CONTACT_ENDPOINTS.TICKETS}/${token}`, "GET"),
      transformResponse: (res: ApiResponse<PublicTicketResponse>) => res.data,
      transformErrorResponse: (res) => handleError(res),
      providesTags: (_r, _e, token) => [
        { type: "Tickets", id: `public-${token}` },
      ],
    }),
    replyPublicTicket: builder.mutation<
      PublicTicketMessageResponse | undefined,
      { token: string; message: string }
    >({
      query: ({ token, message }) =>
        requestConfig(`${CONTACT_ENDPOINTS.TICKETS}/${token}/messages`, "POST", {
          message,
        }),
      transformResponse: (
        res: ApiResponse<PublicTicketMessageResponse> | undefined,
      ) => res?.data,
      transformErrorResponse: (res) => handleError(res),
      invalidatesTags: (_r, _e, { token }) => [
        { type: "Tickets", id: `public-${token}` },
      ],
    }),
  }),
});

export const {
  useContactMutation,
  useGetPublicTicketQuery,
  useReplyPublicTicketMutation,
} = contactService;
