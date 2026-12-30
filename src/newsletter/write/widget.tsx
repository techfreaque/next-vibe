"use client";

import { coreClientEnv } from "next-vibe/core/env-client";
import type { Languages } from "next-vibe/core/i18n/core/config";
import { formatLanguageDisplayName } from "next-vibe/core/i18n/core/display-names";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Environment } from "next-vibe/env/env-util";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "next-vibe/ui/components/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "next-vibe/ui/components/alert-dialog";
import { Button } from "next-vibe/ui/components/button";
import { Div, type DivRefObject } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { H2, P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useRelatedEntityNavigation } from "next-vibe/unified-ui/_shared/related-entities";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect, useId, useRef, useState } from "react";

import { configScopedTranslation } from "@/env/i18n";
import { scopedTranslation as mailTranslation } from "@/messenger/providers/email/smtp-client/i18n";

import recipientDefinition from "../recipients/definition";
import {
  NewsletterRecipientRows,
  NewsletterRecipientSearch,
} from "../recipients/widget";
import definition from "./definition";
import {
  hasVersionFor,
  type MailVersion,
  readMailBlocks,
  readNewsletterText,
} from "./mail-text";
import { useNewsletterDraft } from "./use-draft";

const versionKey = (version: MailVersion | undefined): string =>
  `${version?.language ?? ""}:${version?.group ?? ""}`;

/** The message as the mail shows it: paragraphs, bold, quotes, links, button. */
function MailTextPreview({ text }: { text: string }): JSX.Element {
  return (
    <Div className="flex flex-col gap-4">
      {readMailBlocks(text).map((block, index) => {
        if (block.kind === "button") {
          return (
            <Div key={index} className="flex justify-center">
              <Span
                title={block.href}
                className="rounded-lg bg-primary px-6 py-3 text-center font-bold text-primary-foreground"
              >
                {block.text}
              </Span>
            </Div>
          );
        }
        return (
          <P
            key={index}
            className={
              block.kind === "quote"
                ? "border-l-2 pl-4 text-muted-foreground"
                : undefined
            }
          >
            {block.lines.map((parts, line) => (
              <Span key={line} className="block">
                {parts.map((part, position) => (
                  <Span
                    key={position}
                    title={part.href}
                    className={cn(
                      part.bold && "font-bold",
                      part.href && "text-primary underline",
                    )}
                  >
                    {part.text}
                  </Span>
                ))}
              </Span>
            ))}
          </P>
        );
      })}
    </Div>
  );
}

export function WriteNewsletterWidget(): JSX.Element {
  const form = useWidgetForm<typeof definition.POST>();
  return (
    <NewsletterCompose
      key={
        form?.watch("platformNewsletter")
          ? "platform"
          : (form?.watch("companyId") ?? "platform")
      }
    />
  );
}

export function NewsletterCompose({
  embedded = false,
}: {
  embedded?: boolean;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const result = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const submitTest = useWidgetOnSubmit();
  const testing = useWidgetIsSubmitting();
  const navigate = useRelatedEntityNavigation();
  const platformNewsletter = form?.watch("platformNewsletter");
  const companyId = platformNewsletter ? undefined : form?.watch("companyId");
  const {
    draftSaved,
    saveFailed,
    ready,
    step,
    setStep,
    audienceChoice,
    setAudienceChoice,
    pickedEmails,
    setPickedEmails,
    getEditionId,
    clearDraft,
  } = useNewsletterDraft(companyId);
  const [showSend, setShowSend] = useState(false);
  const [shownVersion, setShownVersion] = useState("");
  const [receipt, setReceipt] = useState<{
    id: string;
    subject: string;
    count: number;
  }>();
  const activeSend = useRef(false);
  const audienceId = useId();
  const writeSection = useRef<DivRefObject>(null);
  const previewSection = useRef<DivRefObject>(null);
  const recipientsSection = useRef<DivRefObject>(null);
  const sendSection = useRef<DivRefObject>(null);
  const focusStep = useRef(false);
  useEffect(() => {
    if (!focusStep.current) {
      return;
    }
    focusStep.current = false;
    const target = {
      write: writeSection,
      preview: previewSection,
      recipients: recipientsSection,
      send: sendSection,
    }[step];
    target.current?.focus?.({ preventScroll: true });
    target.current?.scrollIntoView?.({ block: "nearest" });
  }, [step]);

  function openStep(next: typeof step): void {
    focusStep.current = step !== next;
    setStep(next);
  }

  async function previewDraft(): Promise<void> {
    if (
      ready &&
      (await form.trigger(["subject", "body"], { shouldFocus: true }))
    ) {
      openStep("preview");
    }
  }
  const localTest = coreClientEnv.NODE_ENV !== Environment.PRODUCTION;
  const number = new Intl.NumberFormat(toIntlLocale(locale));
  const recipientRead = useEndpoint(
    recipientDefinition,
    {
      read: {
        initialState: {
          companyId,
          platformNewsletter,
          paginationInfo: { page: 1, limit: 6 },
        },
        queryOptions: {
          enabled:
            interactive &&
            ready &&
            (step === "recipients" || step === "send" || Boolean(companyId)),
        },
      },
    },
    logger,
    user,
  ).read;
  const audience = recipientRead?.response?.success
    ? recipientRead.response.data
    : undefined;
  const sender = audience?.sender;
  const release = useEndpoint(definition, {}, logger, user).create;
  const subject = form?.watch("subject") ?? "";
  const body = form?.watch("body") ?? "";
  const individual = audienceChoice === "individual";
  const selectedLanguage =
    audienceChoice === "all" || individual ? undefined : audienceChoice;
  const written = readNewsletterText(subject, body);
  const versions = written.ok ? written.versions : [];
  const shown =
    versions.find((version) => versionKey(version) === shownVersion) ??
    versions[0];
  function versionLabel(version: MailVersion | undefined): string {
    return [
      version?.language && formatLanguageDisplayName(version.language, locale),
      version?.group && t(`groups.${version.group}`),
    ]
      .filter(Boolean)
      .join(", ");
  }
  // Only readers whose language has a text are written to.
  const reachable = audience?.byLanguage.filter(({ language }) =>
    hasVersionFor(versions, language),
  );
  const count = individual
    ? pickedEmails.size
    : reachable
        ?.filter(
          ({ language }) => !selectedLanguage || language === selectedLanguage,
        )
        .reduce((sum, entry) => sum + entry.count, 0);
  const countLabel = number.format(count ?? 0);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const { t: mailT } = mailTranslation.scopedT(locale);
  const page = recipientRead?.form.watch("paginationInfo.page") ?? 1;
  const search = recipientRead?.form.watch("search") ?? "";
  const editing = step === "write" || step === "preview";
  const canSend = !localTest && !companyId;

  function toggleRecipient(email: string, checked: boolean): void {
    setPickedEmails((previous) => {
      const next = new Set(previous);
      if (checked) {
        next.add(email);
      } else {
        next.delete(email);
      }
      return next;
    });
  }

  async function sendEdition(): Promise<void> {
    if (!release || !count || activeSend.current || localTest || companyId) {
      return;
    }
    activeSend.current = true;
    try {
      const emails = individual ? [...pickedEmails].toSorted() : undefined;
      const editionId = getEditionId({
        subject,
        body,
        audienceChoice,
        count,
        emails: JSON.stringify(emails ?? []),
      });
      release.form.reset({
        subject,
        body,
        platformNewsletter,
        confirmation: {
          editionId,
          language: selectedLanguage,
          recipientCount: count,
          emails,
        },
      });
      await release.submitForm({
        onSuccess: ({ responseData }) => {
          if (
            responseData.queuedCount === undefined ||
            !responseData.queuedEditionId
          ) {
            return;
          }
          setReceipt({
            id: responseData.queuedEditionId,
            subject: responseData.sentSubject,
            count: responseData.queuedCount,
          });
          clearDraft();
          form.reset({ subject: "", body: "", platformNewsletter });
          setShowSend(false);
        },
      });
    } finally {
      activeSend.current = false;
    }
  }

  return (
    <WidgetShell
      layout={embedded ? "compact" : "page"}
      padding={embedded ? "none" : "md"}
      scroll={!embedded}
    >
      {!embedded && <WidgetHeader size="page" title={t("title")} />}
      <Div className="flex min-w-0 flex-col gap-3">
        {receipt && (
          <Alert>
            <AlertTitle>{t("queuedTitle")}</AlertTitle>
            <AlertDescription className="flex flex-col items-start gap-2">
              <P>
                {t("queued", {
                  subject: receipt.subject,
                  count: number.format(receipt.count),
                })}
              </P>
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  navigate(
                    () =>
                      import("@/leads/campaigns/queue/definition").then(
                        ({ default: queue }) => queue.GET,
                      ),
                    { data: { newsletterEditionId: receipt.id } },
                  )
                }
              >
                {t("queue")}
              </Button>
            </AlertDescription>
          </Alert>
        )}
        <Div
          className={
            editing
              ? "grid min-w-0 items-start gap-3 @3xl:grid-cols-2"
              : "min-w-0"
          }
        >
          <Div
            ref={writeSection}
            className="min-w-0 scroll-mt-32"
            tabIndex={-1}
            ariaLabel={t("title")}
          >
            <SectionGroup title={t("title")}>
              <Div
                className={
                  editing && ready ? "flex min-w-0 flex-col gap-3" : "hidden"
                }
              >
                <FormAlertWidget field={{}} />
                <Div
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      void previewDraft();
                    }
                  }}
                >
                  <TextFieldWidget
                    fieldName="subject"
                    field={definition.POST.fields.children.subject}
                  />
                </Div>
                <TextareaFieldWidget
                  fieldName="body"
                  field={definition.POST.fields.children.body}
                />
                <Div className="flex flex-wrap items-center gap-3">
                  {step === "write" && (
                    <Button type="button" onClick={previewDraft}>
                      {t("previewAction")}
                    </Button>
                  )}
                  <P
                    className="text-sm text-muted-foreground"
                    aria-live="polite"
                  >
                    {saveFailed
                      ? t("saveFailed")
                      : draftSaved && t("draftSaved")}
                  </P>
                </Div>
              </Div>
              {!editing && (
                <Div className="flex flex-wrap items-center justify-between gap-2">
                  <P className="min-w-0 [overflow-wrap:anywhere]">{subject}</P>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      openStep("write");
                      setShowSend(false);
                    }}
                  >
                    {t("editDraft")}
                  </Button>
                </Div>
              )}
            </SectionGroup>
          </Div>
          <Div
            ref={previewSection}
            tabIndex={-1}
            ariaLabel={t("previewTitle")}
            className={editing ? "min-w-0 scroll-mt-32" : "hidden"}
          >
            <SectionGroup title={t("previewTitle")}>
              {step === "write" ? (
                <P className="text-sm text-muted-foreground">
                  {t("previewAhead")}
                </P>
              ) : (
                <Div className="flex flex-col gap-3">
                  <Div className="min-w-0 rounded-md border bg-background">
                    <Div className="flex min-w-0 flex-col gap-1 border-b p-4">
                      {versions.length > 1 && (
                        <Select<string>
                          value={versionKey(shown)}
                          onValueChange={setShownVersion}
                        >
                          <SelectTrigger
                            aria-label={t("version")}
                            className="mb-3 w-full max-w-sm"
                          >
                            <SelectValue>{versionLabel(shown)}</SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {versions.map((version) => (
                              <SelectItem
                                key={versionKey(version)}
                                value={versionKey(version)}
                              >
                                {versionLabel(version)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                      <H2 className="text-lg [overflow-wrap:anywhere]">
                        {shown?.subject ?? subject.trim()}
                      </H2>
                      {shown?.hasOwnPreview && (
                        <P className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
                          {shown.preview}
                        </P>
                      )}
                      <P className="text-sm text-muted-foreground">
                        {companyId
                          ? sender &&
                            t("from", {
                              sender: sender.email
                                ? `${sender.name} <${sender.email}>`
                                : sender.name,
                            })
                          : t("from", { sender: configT("appName") })}
                        {sender && !sender.email && (
                          <Span className="block">{t("senderMissing")}</Span>
                        )}
                      </P>
                    </Div>
                    <Div className="p-4 [overflow-wrap:anywhere]">
                      {shown ? (
                        <MailTextPreview text={shown.text} />
                      ) : (
                        <P role="alert">{t("textIncomplete")}</P>
                      )}
                    </Div>
                    <Div className="flex flex-col border-t px-4 py-2 text-sm text-muted-foreground">
                      <P>
                        {mailT("components.email.footer.unsubscribeText")}{" "}
                        <Span className="underline">
                          {mailT("components.email.footer.unsubscribeLink")}
                        </Span>
                      </P>
                      {!companyId && (
                        <P>
                          {mailT("components.email.footer.legalOperator", {
                            companyName: configT("group.name"),
                            owner: configT("group.responsiblePerson.name"),
                            address: configT("group.address.addressIn1Line"),
                          })}
                        </P>
                      )}
                    </Div>
                  </Div>
                  <Div className="flex flex-wrap items-center gap-3">
                    <Button
                      type="button"
                      disabled={!shown}
                      onClick={async () => {
                        if (
                          await form.trigger(["subject", "body"], {
                            shouldFocus: true,
                          })
                        ) {
                          openStep("recipients");
                        }
                      }}
                    >
                      {t("chooseRecipients")}
                    </Button>
                    <P className="text-sm text-muted-foreground">
                      {t("nothingSent")}
                    </P>
                  </Div>
                  {(!companyId || (localTest && sender?.email)) && (
                    <SectionGroup
                      title={t(localTest ? "localTestOptions" : "testOptions")}
                      collapsible
                      defaultOpen={false}
                    >
                      <Div className="flex flex-col items-start gap-2">
                        <P className="text-sm text-muted-foreground">
                          {t(localTest ? "localOnly" : "description")}
                        </P>
                        <FormAlertWidget field={{}} />
                        {result?.recipient && (
                          <Alert>
                            <AlertTitle>
                              {t(
                                result.captured ? "capturedTitle" : "complete",
                              )}
                            </AlertTitle>
                            <AlertDescription>
                              {t(result.captured ? "captured" : "sent", {
                                email: result.recipient,
                                subject: result.sentSubject,
                              })}
                            </AlertDescription>
                          </Alert>
                        )}
                        <Button
                          type="button"
                          variant="outline"
                          disabled={testing}
                          onClick={submitTest}
                        >
                          {t(
                            testing
                              ? "sending"
                              : localTest
                                ? "localTestAction"
                                : "send",
                          )}
                        </Button>
                      </Div>
                    </SectionGroup>
                  )}
                </Div>
              )}
            </SectionGroup>
          </Div>
        </Div>
        {step === "recipients" && (
          <Div
            ref={recipientsSection}
            className="scroll-mt-32"
            tabIndex={-1}
            ariaLabel={t("chooseRecipients")}
          >
            <SectionGroup title={t("chooseRecipients")}>
              <Div className="flex flex-col items-start gap-3">
                <P className="text-sm text-muted-foreground">
                  {t(companyId ? "companyAudience" : "sharedAudience")}
                </P>
                <Label htmlFor={audienceId} className="sr-only">
                  {t("chooseRecipients")}
                </Label>
                <Select<Languages | "all" | "individual">
                  value={audienceChoice}
                  onValueChange={(value) => {
                    setAudienceChoice(value);
                    setShowSend(false);
                  }}
                >
                  <SelectTrigger id={audienceId} className="w-full max-w-sm">
                    <SelectValue>
                      {selectedLanguage
                        ? formatLanguageDisplayName(selectedLanguage, locale)
                        : t(
                            individual
                              ? "individual"
                              : companyId
                                ? "companyReaders"
                                : "everyone",
                          )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      {t(companyId ? "companyReaders" : "everyone")}
                    </SelectItem>
                    <SelectItem value="individual">
                      {t("individual")}
                    </SelectItem>
                    {reachable
                      ?.toSorted((a, b) =>
                        formatLanguageDisplayName(
                          a.language,
                          locale,
                        ).localeCompare(
                          formatLanguageDisplayName(b.language, locale),
                          toIntlLocale(locale),
                        ),
                      )
                      .map(({ language: option }) => (
                        <SelectItem key={option} value={option}>
                          {formatLanguageDisplayName(option, locale)}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                {recipientRead?.response?.success === false ? (
                  <>
                    <P role="alert">{recipientRead.response.message}</P>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => void recipientRead.refetch()}
                    >
                      {t("tryAgain")}
                    </Button>
                  </>
                ) : (
                  <P className="text-base font-semibold" aria-live="polite">
                    {count === undefined
                      ? t("counting")
                      : count === 0
                        ? t("countZero")
                        : count === 1
                          ? t("countOne")
                          : t("countMany", { count: countLabel })}
                  </P>
                )}
                <P className="text-sm text-muted-foreground">
                  {t("nothingSent")}
                </P>
                {individual && recipientRead && (
                  <Div className="flex w-full flex-col gap-2">
                    <Div
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                        }
                      }}
                    >
                      <NewsletterRecipientSearch
                        search={search}
                        locale={locale}
                        onSearch={(value) => {
                          recipientRead.form.setValue("search", value);
                          recipientRead.form.setValue("paginationInfo.page", 1);
                        }}
                      />
                    </Div>
                    {audience && (
                      <NewsletterRecipientRows
                        data={audience}
                        locale={locale}
                        selection={{
                          emails: pickedEmails,
                          toggle: toggleRecipient,
                        }}
                      />
                    )}
                    {audience?.recipients.length === 0 && (
                      <P className="text-sm text-muted-foreground">
                        {t("noAddresses")}
                      </P>
                    )}
                    {audience && audience.paginationInfo.pageCount > 1 && (
                      <Div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          disabled={page <= 1}
                          onClick={() =>
                            recipientRead.form.setValue(
                              "paginationInfo.page",
                              page - 1,
                            )
                          }
                        >
                          {t("previous")}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          disabled={page >= audience.paginationInfo.pageCount}
                          onClick={() =>
                            recipientRead.form.setValue(
                              "paginationInfo.page",
                              page + 1,
                            )
                          }
                        >
                          {t("nextPage")}
                        </Button>
                      </Div>
                    )}
                  </Div>
                )}
                {!individual && (Boolean(count) || Boolean(companyId)) && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      navigate(
                        () =>
                          import("../recipients/definition").then(
                            ({ default: recipients }) => recipients.GET,
                          ),
                        {
                          data: {
                            companyId,
                            platformNewsletter,
                            language: selectedLanguage,
                          },
                          renderInModal: true,
                        },
                      )
                    }
                  >
                    {t("recipients")}
                  </Button>
                )}
                <Div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    disabled={!count || !audience}
                    onClick={() => openStep("send")}
                  >
                    {t("reviewSend")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => openStep("preview")}
                  >
                    {t("previewAction")}
                  </Button>
                </Div>
              </Div>
            </SectionGroup>
          </Div>
        )}
        {step === "send" && (
          <Div
            ref={sendSection}
            tabIndex={-1}
            className="min-w-0 scroll-mt-32"
            ariaLabel={t("reviewTitle")}
          >
            <SectionGroup title={t("reviewTitle")}>
              <Div className="flex flex-col items-start gap-2">
                <P className="max-w-full font-medium [overflow-wrap:anywhere]">
                  {subject.trim()}
                </P>
                <P className="text-sm" aria-live="polite">
                  {count === undefined
                    ? t("counting")
                    : count === 0
                      ? t("countZero")
                      : count === 1
                        ? t("countOne")
                        : t("countMany", { count: countLabel })}
                </P>
                <P className="text-sm text-muted-foreground">
                  {t(
                    localTest
                      ? "sendUnavailable"
                      : companyId
                        ? "companySendUnavailable"
                        : "sendNext",
                  )}
                </P>
                {release?.response?.success === false && (
                  <P role="alert">{release.response.message}</P>
                )}
                <Div className="flex flex-wrap items-center gap-2">
                  {canSend && (
                    <AlertDialog open={showSend} onOpenChange={setShowSend}>
                      <AlertDialogTrigger asChild>
                        <Button
                          type="button"
                          disabled={
                            !count || !audience || release?.isSubmitting
                          }
                        >
                          {t("sendTitle")}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            {t("confirmTitle")}
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            {t(count === 1 ? "confirmOne" : "confirm", {
                              subject,
                              count: countLabel,
                            })}
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
                          <AlertDialogAction onClick={() => void sendEdition()}>
                            {t("confirmButton")}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => openStep("recipients")}
                  >
                    {t("backToRecipients")}
                  </Button>
                </Div>
              </Div>
            </SectionGroup>
          </Div>
        )}
      </Div>
    </WidgetShell>
  );
}
