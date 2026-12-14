import { apiSlice, ApiMessage } from "../../api/apiSlice";
import { requestConfig } from "@/lib/apiConfig";
import handleError from "@/utils/handleError";
import { ADMIN_ENDPOINTS } from "./adminEndpoints";

export type AdminDirectEmailInput = {
  email: string;
  subject: string;
  body: string;
};

export type AdminSendEmailInput = {
  subject: string;
  body: string;
};

export type AdminUserEmailInput = {
  userId: string;
  data: AdminSendEmailInput;
};

export const adminEmailsService = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    sendDirectEmail: builder.mutation<ApiMessage, AdminDirectEmailInput>({
      query: (data) => requestConfig(ADMIN_ENDPOINTS.EMAILS, "POST", data),
      transformErrorResponse: (res) => handleError(res),
    }),
    sendUserEmail: builder.mutation<ApiMessage, AdminUserEmailInput>({
      query: ({ userId, data }) =>
        requestConfig(`${ADMIN_ENDPOINTS.EMAILS_USERS}/${userId}`, "POST", data),
      transformErrorResponse: (res) => handleError(res),
    }),
    sendBroadcastEmail: builder.mutation<ApiMessage, AdminSendEmailInput>({
      query: (data) =>
        requestConfig(ADMIN_ENDPOINTS.EMAILS_BROADCAST, "POST", data),
      transformErrorResponse: (res) => handleError(res),
    }),
  }),
});

export const {
  useSendDirectEmailMutation,
  useSendUserEmailMutation,
  useSendBroadcastEmailMutation,
} = adminEmailsService;
