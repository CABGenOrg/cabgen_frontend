"use client";

import React from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle, MessageSquare, Send } from "lucide-react";
import Section from "@/components/layout/Section";
import CustomLink from "@/components/common/CustomLink";
import ErrorState from "@/components/common/ErrorState";
import Message from "@/components/common/Message";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
  useGetPublicTicketQuery,
  useReplyPublicTicketMutation,
} from "@/redux/services/contact/contactService";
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

const PublicTicketView = ({ token }: { token: string }) => {
  const lang = useLanguage();
  const localeTag = lang === "pt" ? "pt-BR" : lang === "es" ? "es-ES" : "en-US";
  const {
    dictionary: { PublicTicket: dict, Errors },
  } = getTranslateClient(lang);

  const {
    data: ticket,
    isLoading,
    error,
    refetch,
  } = useGetPublicTicketQuery(token, {
    refetchOnMountOrArgChange: true,
    pollingInterval: 15000,
    skipPollingIfUnfocused: true,
  });

  const [replyPublicTicket, { isLoading: sending, error: replyError }] =
    useReplyPublicTicketMutation();

  const replySchema = z.object({
    message: z
      .string()
      .trim()
      .min(2, dict.validation.minLength)
      .max(MESSAGE_MAX, dict.validation.maxLength),
  });
  type ReplyFormValues = z.infer<typeof replySchema>;

  const form = useForm<ReplyFormValues>({
    resolver: zodResolver(replySchema),
    defaultValues: { message: "" },
  });

  const { clearDraft } = useFormDraft(form, `public-ticket:${token}`);

  const onSubmit: SubmitHandler<ReplyFormValues> = async (values) => {
    try {
      await replyPublicTicket({
        token,
        message: values.message.trim(),
      }).unwrap();
      clearDraft();
      form.reset({ message: "" });
      toast({ description: dict.replySuccess });
    } catch {}
  };

  if (isLoading) {
    return (
      <Section id="public-ticket" className="flex-1">
        <div
          role="status"
          aria-busy="true"
          className="max-w-3xl mx-auto w-full px-4 space-y-6"
        >
          <div className="bg-card rounded-lg shadow-md border border-border p-6 space-y-4">
            <Skeleton className="h-7 w-2/3" />
            <div className="flex items-center gap-3">
              <Skeleton className="h-6 w-24 rounded-full" />
              <Skeleton className="h-4 w-36" />
            </div>
            <Skeleton className="h-24 w-full rounded-md" />
          </div>
          <div className="bg-card rounded-lg shadow-md border border-border p-6 space-y-4">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-20 w-full rounded-md" />
            <Skeleton className="h-24 w-full rounded-md" />
          </div>
        </div>
      </Section>
    );
  }

  if (error || !ticket) {
    const formatted = formatApiError(error, Errors);
    return (
      <Section id="public-ticket" className="flex-1">
        <div className="max-w-xl mx-auto w-full px-4 py-8 flex flex-col items-center gap-4">
          <ErrorState
            title={dict.title}
            description={formatted ?? dict.notFoundError}
            retryLabel={Errors.retry}
            onRetry={refetch}
          />
          <CustomLink
            href="/contact"
            className="text-sm font-medium text-cabgen-300 hover:text-cabgen-200 underline underline-offset-4"
          >
            {dict.backToContact}
          </CustomLink>
        </div>
      </Section>
    );
  }

  const isResolved = ticket.status === "RESOLVED";
  const replyErrorMsg = formatApiError(replyError, Errors);
  const statusLabel =
    (dict.statusValues as Record<string, string>)[ticket.status] ??
    ticket.status;

  return (
    <Section id="public-ticket" className="flex-1">
      <div className="max-w-4xl mx-auto w-full px-4 space-y-6">
        <div className="bg-card rounded-lg shadow-md border border-border p-6 space-y-4">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <MessageSquare size={14} className="text-cabgen-400" />
                {dict.title}
              </p>
              <h1 className="text-2xl font-semibold text-foreground break-words">
                {ticket.subject}
              </h1>
            </div>
            <Badge variant={statusVariant(ticket.status) as never}>
              {statusLabel}
            </Badge>
          </div>

          <p className="text-sm text-muted-foreground">
            {formatDateTime(ticket.created_at, localeTag)}
          </p>

          <div className="border-t border-border pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">
              {dict.originalMessage}
            </p>
            <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
              {ticket.message}
            </p>
          </div>
        </div>

        <div className="bg-card rounded-lg shadow-md border border-border p-6 space-y-4">
          <h2 className="text-lg font-semibold text-foreground">
            {dict.messages}
          </h2>

          {ticket.messages.length === 0 ? (
            <p className="text-sm text-muted-foreground">{dict.noMessages}</p>
          ) : (
            <div className="space-y-3">
              {ticket.messages.map((msg) => {
                const isAdmin = msg.sender_type.toUpperCase() === "ADMIN";
                return (
                  <div
                    key={msg.id}
                    className={`rounded-lg border p-4 space-y-1.5 ${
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
                        {msg.sender_name}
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

          {isResolved ? (
            <div
              role="status"
              className="flex items-center gap-2.5 rounded-lg border border-green-300 bg-green-50 dark:border-green-800/60 dark:bg-green-950/30 p-3.5 text-sm text-green-800 dark:text-green-200"
            >
              <CheckCircle size={18} className="shrink-0" />
              <span>{dict.resolvedNotice}</span>
            </div>
          ) : (
            <div className="border-t border-border pt-4">
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-3"
                >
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
                            rows={4}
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
      </div>
    </Section>
  );
};

export default PublicTicketView;
