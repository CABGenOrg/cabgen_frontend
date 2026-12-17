"use client";

import React, { useMemo, useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, AtSign, Mail, Megaphone, User } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { SmartSelect } from "@/components/forms/SmartSelect";
import LoadingButton from "@/components/forms/LoadingButton";
import Message from "@/components/common/Message";
import Modal from "@/components/common/Modal";
import {
  input_class,
  label_class,
  section_btn,
} from "@/styles/tailwind_classes";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import { useGetUsersQuery } from "@/redux/services/admin/adminUsersService";
import {
  useSendBroadcastEmailMutation,
  useSendDirectEmailMutation,
  useSendUserEmailMutation,
} from "@/redux/services/admin/adminEmailsService";
import { sortOptionsByLabel } from "@/utils/formatters";
import { formatApiError } from "@/utils/formatApiError";
import { toast } from "@/hooks/use-toast";
import { useFormDraft } from "@/hooks/useFormDraft";

type EmailMode = "user" | "direct" | "broadcast";

type EmailFormValues = {
  userId: string;
  email: string;
  subject: string;
  body: string;
};

const SUBJECT_MAX = 200;
const BODY_MAX = 10000;
const EMAIL_MAX = 255;

const AdminEmails = () => {
  const lang = useLanguage();
  const {
    dictionary: { Account: AccountDict, Errors },
  } = getTranslateClient(lang);
  const dict = AccountDict.admin.emails;

  const [mode, setMode] = useState<EmailMode>("user");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { data: usersPaged, error: usersError } = useGetUsersQuery({
    input: "",
  });

  const [
    sendDirectEmail,
    { isLoading: sendingDirect, error: directError, reset: resetDirect },
  ] = useSendDirectEmailMutation();
  const [
    sendUserEmail,
    { isLoading: sendingUser, error: userError, reset: resetUser },
  ] = useSendUserEmailMutation();
  const [
    sendBroadcastEmail,
    {
      isLoading: sendingBroadcast,
      error: broadcastError,
      reset: resetBroadcast,
    },
  ] = useSendBroadcastEmailMutation();

  const users = usersPaged?.data;

  const userOptions = useMemo(
    () =>
      sortOptionsByLabel(
        (users ?? []).map((u) => ({
          value: u.id,
          label: `${u.name} (@${u.username} — ${u.email})`,
        })),
      ),
    [users],
  );

  const v = dict.validation;
  const emailSchema = z.object({
    userId: mode === "user" ? z.string().min(1, v.required) : z.string(),
    email:
      mode === "direct"
        ? z
            .string()
            .trim()
            .min(1, v.required)
            .email(v.invalidEmail)
            .max(EMAIL_MAX, v.emailMax)
        : z.string(),
    subject: z.string().trim().min(1, v.required).max(SUBJECT_MAX, v.subjectMax),
    body: z.string().trim().min(1, v.required).max(BODY_MAX, v.bodyMax),
  });

  const form = useForm<EmailFormValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      userId: "",
      email: "",
      subject: "",
      body: "",
    },
  });

  const { clearDraft } = useFormDraft(form, "admin-emails");

  const handleModeChange = (nextMode: EmailMode) => {
    if (nextMode === mode) return;
    resetDirect();
    resetUser();
    resetBroadcast();
    form.clearErrors(["email", "userId"]);
    setMode(nextMode);
  };

  const resetFormContent = () => {
    clearDraft();
    form.reset({
      userId: "",
      email: "",
      subject: "",
      body: "",
    });
  };

  const onSubmit: SubmitHandler<EmailFormValues> = async (data) => {
    const subject = data.subject.trim();
    const body = data.body.trim();

    if (mode === "broadcast") {
      setConfirmOpen(true);
      return;
    }

    try {
      if (mode === "direct") {
        await sendDirectEmail({
          email: (data.email ?? "").trim(),
          subject,
          body,
        }).unwrap();
        toast({ description: dict.successDirect });
      } else {
        await sendUserEmail({
          userId: data.userId ?? "",
          data: { subject, body },
        }).unwrap();
        toast({ description: dict.successUser });
      }
      resetFormContent();
    } catch {}
  };

  const handleConfirmBroadcast = async () => {
    const values = form.getValues();
    try {
      await sendBroadcastEmail({
        subject: values.subject.trim(),
        body: values.body.trim(),
      }).unwrap();
      setConfirmOpen(false);
      toast({ description: dict.successBroadcast });
      resetFormContent();
    } catch {}
  };

  const isSending = sendingDirect || sendingUser || sendingBroadcast;
  const activeError =
    mode === "direct"
      ? directError
      : mode === "user"
        ? userError
        : broadcastError;
  const errorMessage = formatApiError(activeError, Errors);

  const tabs: { id: EmailMode; label: string; icon: React.ReactNode }[] = [
    { id: "user", label: dict.tabs.user, icon: <User size={16} /> },
    { id: "direct", label: dict.tabs.direct, icon: <AtSign size={16} /> },
    {
      id: "broadcast",
      label: dict.tabs.broadcast,
      icon: <Megaphone size={16} />,
    },
  ];

  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader icon={<Mail size={24} />} title={dict.title} />
      <p className="text-sm text-muted-foreground mb-5">{dict.subtitle}</p>

      <div
        role="tablist"
        aria-label={dict.title}
        className="flex flex-wrap gap-2 mb-5"
      >
        {tabs.map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleModeChange(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cabgen-200 ${
                active
                  ? "bg-cabgen-200 text-white"
                  : "bg-muted text-muted-foreground hover:bg-accent"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="bg-card rounded-lg shadow-md border border-border p-6">
        <p className="text-sm text-muted-foreground mb-4">
          {dict.descriptions[mode]}
        </p>

        {mode === "broadcast" && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50 dark:border-amber-700/60 dark:bg-amber-950/40 p-3.5 mb-5 text-sm text-amber-800 dark:text-amber-200"
          >
            <AlertTriangle size={18} className="shrink-0 mt-0.5" />
            <span>{dict.broadcastWarning}</span>
          </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {mode === "user" && (
              <>
                {usersError && (
                  <Message msg={Errors.optionsLoadError} type="error" />
                )}
                <FormField
                  control={form.control}
                  name="userId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className={label_class}>
                        {dict.recipientUser}
                        <span className="text-red-500 ml-0.5">*</span>
                      </FormLabel>
                      <FormControl>
                        <SmartSelect
                          searchable
                          value={field.value ?? ""}
                          onChange={field.onChange}
                          options={userOptions}
                          placeholder={dict.selectUser}
                        />
                      </FormControl>
                      <FormMessage className="text-red-600" />
                    </FormItem>
                  )}
                />
              </>
            )}

            {mode === "direct" && (
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={label_class}>
                      {dict.recipientEmail}
                      <span className="text-red-500 ml-0.5">*</span>
                    </FormLabel>
                    <FormControl>
                      <input
                        type="email"
                        maxLength={EMAIL_MAX}
                        placeholder={dict.recipientEmailPlaceholder}
                        className={input_class}
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage className="text-red-600" />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="subject"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between gap-2">
                    <FormLabel className={label_class}>
                      {dict.subject}
                      <span className="text-red-500 ml-0.5">*</span>
                    </FormLabel>
                    <span className="text-xs text-muted-foreground">
                      {(field.value ?? "").length}/{SUBJECT_MAX}
                    </span>
                  </div>
                  <FormControl>
                    <input
                      type="text"
                      maxLength={SUBJECT_MAX}
                      placeholder={dict.subjectPlaceholder}
                      className={input_class}
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage className="text-red-600" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="body"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between gap-2">
                    <FormLabel className={label_class}>
                      {dict.body}
                      <span className="text-red-500 ml-0.5">*</span>
                    </FormLabel>
                    <span className="text-xs text-muted-foreground">
                      {(field.value ?? "").length}/{BODY_MAX}
                    </span>
                  </div>
                  <FormControl>
                    <textarea
                      rows={8}
                      maxLength={BODY_MAX}
                      placeholder={dict.bodyPlaceholder}
                      className={`${input_class} resize-y`}
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage className="text-red-600" />
                </FormItem>
              )}
            />

            {errorMessage && <Message msg={errorMessage} type="error" />}

            <div className="flex justify-end pt-2">
              <LoadingButton
                type="submit"
                className={section_btn}
                loading={isSending}
              >
                {isSending ? dict.sending : dict.send}
              </LoadingButton>
            </div>
          </form>
        </Form>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => !sendingBroadcast && setConfirmOpen(false)}
        title={dict.broadcastConfirmTitle}
      >
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {dict.broadcastConfirmDescription}
          </p>
          <div className="rounded-md bg-muted px-3.5 py-2.5 text-sm">
            <span className="font-medium text-foreground">{dict.subject}: </span>
            <span className="text-muted-foreground">
              {form.getValues("subject")}
            </span>
          </div>
          {errorMessage && <Message msg={errorMessage} type="error" />}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              disabled={sendingBroadcast}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-accent transition-colors disabled:opacity-50"
            >
              {dict.cancel}
            </button>
            <LoadingButton
              type="button"
              onClick={handleConfirmBroadcast}
              className={section_btn}
              loading={sendingBroadcast}
            >
              {sendingBroadcast ? dict.sending : dict.confirmSend}
            </LoadingButton>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminEmails;
