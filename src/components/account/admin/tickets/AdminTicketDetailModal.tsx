"use client";

import React from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle, Send } from "lucide-react";
import Modal from "@/components/common/Modal";
import Loading from "@/components/common/Loading";
import Message from "@/components/common/Message";
import { Badge } from "@/components/ui/badge";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import LoadingButton from "@/components/forms/LoadingButton";
import {
  input_class,
  label_class,
  section_btn,
} from "@/styles/tailwind_classes";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import {
  useGetTicketMessagesQuery,
  useReplyTicketMutation,
  type TicketResponse,
} from "@/redux/services/admin/adminTicketsService";
import { formatDateTime } from "@/utils/formatters";
import { formatApiError } from "@/utils/formatApiError";
import { toast } from "@/hooks/use-toast";
import { useFormDraft } from "@/hooks/useFormDraft";

const MESSAGE_MAX = 5000;

const statusVariant = (status: string) => {
  switch (status) {
    case "OPEN":
      return "pending";
    case "IN_PROGRESS":
      return "running";
    case "RESOLVED":
      return "done";
    default:
      return "default";
  }
};

const TicketDetailBody = ({ ticket }: { ticket: TicketResponse }) => {
  const lang = useLanguage();
  const localeTag = lang === "pt" ? "pt-BR" : lang === "es" ? "es-ES" : "en-US";
  const {
    dictionary: { Account: AccountDict, Errors },
  } = getTranslateClient(lang);
  const dict = AccountDict.admin;

  const {
    data: messages = [],
    isLoading: loadingMessages,
    error: messagesError,
  } = useGetTicketMessagesQuery(ticket.id, {
    refetchOnMountOrArgChange: true,
    pollingInterval: ticket.status === "RESOLVED" ? 0 : 15000,
    skipPollingIfUnfocused: true,
  });

  const [replyTicket, { isLoading: sending, error: replyError }] =
    useReplyTicketMutation();

  const replySchema = z.object({
    message: z
      .string()
      .trim()
      .min(2, dict.ticketValidation.minLength)
      .max(MESSAGE_MAX, dict.ticketValidation.maxLength),
  });
  type ReplyFormValues = z.infer<typeof replySchema>;

  const form = useForm<ReplyFormValues>({
    resolver: zodResolver(replySchema),
    defaultValues: { message: "" },
  });

  const isResolved = ticket.status === "RESOLVED";
  const { clearDraft } = useFormDraft(form, `admin-ticket-reply:${ticket.id}`, {
    enabled: !isResolved,
  });

  const onSubmit: SubmitHandler<ReplyFormValues> = async (values) => {
    try {
      await replyTicket({
        ticketId: ticket.id,
        message: values.message.trim(),
      }).unwrap();
      clearDraft();
      form.reset({ message: "" });
      toast({ description: dict.replySuccess });
    } catch {}
  };

  const messagesErrorMsg = formatApiError(messagesError, Errors);
  const replyErrorMsg = formatApiError(replyError, Errors);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <Badge variant={statusVariant(ticket.status) as never}>
          {(dict.ticketStatusValues as Record<string, string>)[ticket.status] ??
            ticket.status}
        </Badge>
        <span className="text-sm text-muted-foreground">
          {formatDateTime(ticket.created_at, localeTag)}
        </span>
      </div>

      <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm bg-muted/40 rounded-lg p-3.5 border border-border/60">
        <p className="min-w-0 break-words">
          <span className="font-semibold">{dict.name}:</span> {ticket.name}
        </p>
        <p className="min-w-0 break-words">
          <span className="font-semibold">{dict.email}:</span> {ticket.email}
        </p>
        {ticket.institution && (
          <p className="min-w-0 break-words">
            <span className="font-semibold">{dict.institution}:</span>{" "}
            {ticket.institution}
          </p>
        )}
        {ticket.admin && (
          <p className="min-w-0 break-words">
            <span className="font-semibold">{dict.adminLabel}:</span>{" "}
            {ticket.admin}
          </p>
        )}
      </div>

      <div className="rounded-lg border border-border bg-muted/30 p-4">
        <p className="font-semibold text-xs uppercase tracking-wide text-muted-foreground mb-1.5">
          {dict.message}
        </p>
        <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
          {ticket.message}
        </p>
      </div>

      <div className="border-t border-border pt-3 space-y-3">
        <p className="font-semibold text-base">{dict.messages}</p>

        {loadingMessages ? (
          <div className="flex justify-center py-4">
            <Loading />
          </div>
        ) : messagesErrorMsg ? (
          <Message msg={messagesErrorMsg} type="error" />
        ) : messages.length === 0 ? (
          <p className="text-sm text-muted-foreground">{dict.noMessages}</p>
        ) : (
          <div className="space-y-3">
            {messages.map((msg) => {
              const isAdmin = msg.sender_type.toUpperCase() === "ADMIN";
              const senderLabel = isAdmin
                ? msg.admin || dict.adminLabel
                : ticket.name;
              return (
                <div
                  key={msg.id}
                  className={`rounded-lg border p-4 space-y-2 ${
                    isAdmin
                      ? "bg-cabgen-100/15 border-cabgen-200/50 dark:bg-cabgen-400/10"
                      : "bg-muted/60 border-border"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span
                      className={`text-base font-semibold ${
                        isAdmin
                          ? "text-cabgen-700 dark:text-cabgen-300"
                          : "text-foreground"
                      }`}
                    >
                      {senderLabel}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDateTime(msg.created_at, localeTag)}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                    {msg.message}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {isResolved ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-green-300 bg-green-50 dark:border-green-800/60 dark:bg-green-950/30 p-3 text-sm text-green-800 dark:text-green-200"
        >
          <CheckCircle size={16} className="shrink-0" />
          <span>{dict.ticketResolvedNotice}</span>
        </div>
      ) : (
        <div className="border-t border-border pt-3">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between gap-2">
                      <FormLabel className={label_class}>
                        {dict.replyLabel}
                        <span className="text-red-500 ml-0.5">*</span>
                      </FormLabel>
                      <span className="text-xs text-muted-foreground">
                        {(field.value ?? "").length}/{MESSAGE_MAX}
                      </span>
                    </div>
                    <FormControl>
                      <textarea
                        rows={3}
                        maxLength={MESSAGE_MAX}
                        placeholder={dict.replyPlaceholder}
                        className={`${input_class} resize-y`}
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage className="text-red-600" />
                  </FormItem>
                )}
              />

              {replyErrorMsg && <Message msg={replyErrorMsg} type="error" />}

              <div className="flex justify-end">
                <LoadingButton
                  type="submit"
                  className={`${section_btn} inline-flex items-center gap-2`}
                  loading={sending}
                >
                  <Send size={16} />
                  {sending ? dict.sending : dict.sendReply}
                </LoadingButton>
              </div>
            </form>
          </Form>
        </div>
      )}
    </div>
  );
};

interface AdminTicketDetailModalProps {
  ticket: TicketResponse | null;
  open: boolean;
  onClose: () => void;
}

const AdminTicketDetailModal: React.FC<AdminTicketDetailModalProps> = ({
  ticket,
  open,
  onClose,
}) => (
  <Modal
    open={open}
    onClose={onClose}
    title={ticket?.subject || ""}
    maxWidth="max-w-4xl"
  >
    {open && ticket && <TicketDetailBody key={ticket.id} ticket={ticket} />}
  </Modal>
);

export default AdminTicketDetailModal;
