/**
 * Platform Mailbox - Read message widget (web, CLI, MCP, AI, native)
 */

"use client";

import { Button } from "next-vibe/ui/components/button";
import { Details } from "next-vibe/ui/components/details";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { Summary } from "next-vibe/ui/components/summary";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetEndpointMutations,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { Conversation } from "next-vibe/unified-ui/templates/conversation";
import { ConversationComposer } from "next-vibe/unified-ui/templates/conversation/composer";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useState } from "react";

import { MailListFolder } from "../enum";
import { MailDeliveryResult } from "../mail-delivery-result";
import markSeenDefinition from "../mark-seen/definition";
import replyDefinition from "../reply/definition";
import type definition from "./definition";

interface CustomWidgetProps {
  field: (typeof definition.GET)["fields"];
}

function formatAttachmentSize(size: number): string {
  if (size >= 1024 * 1024) {
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }
  if (size >= 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }
  return `${size} B`;
}

function isPdfAttachmentMeta(mimeType: string, filename: string): boolean {
  const mime = mimeType.toLowerCase();
  return (
    mime === "application/pdf" ||
    mime === "application/x-pdf" ||
    (mime === "application/octet-stream" && /\.pdf$/i.test(filename))
  );
}

export function SystemMailMessageContainer({
  field,
}: CustomWidgetProps): JSX.Element {
  const children = field.children;
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const editable = interactive && data?.selectedFolder !== MailListFolder.SENT;
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const read = useWidgetEndpointMutations()?.read;
  const [composer, setComposer] = useState(false);
  const [sent, setSent] =
    useState<(typeof replyDefinition.POST)["types"]["ResponseOutput"]>();
  const [marking, setMarking] = useState(false);
  const [error, setError] = useState<string>();

  const markRead = async (): Promise<void> => {
    if (!data) {
      return;
    }
    setMarking(true);
    setError(undefined);
    try {
      const result = await apiClient.mutate(
        markSeenDefinition.POST,
        logger,
        user,
        { messageUids: [String(data.uid)], uidValidity: data.inboxUidValidity },
        undefined,
        locale,
      );
      if (!result.success) {
        setError(result.message);
        return;
      }
      await read?.refetch();
      const { default: inbox } = await import("../inbox/definition");
      await apiClient.refetchEndpointVariants(inbox.GET, logger);
    } finally {
      setMarking(false);
    }
  };

  const reply = async (body: string): Promise<string | null> => {
    if (!data) {
      return t("errors.messageNotFound");
    }
    const result = await apiClient.mutate(
      replyDefinition.POST,
      logger,
      user,
      {
        messageUid: data.uid,
        uidValidity: data.inboxUidValidity,
        body,
        tagLinks: false,
      },
      undefined,
      locale,
    );
    if (!result.success) {
      return result.message;
    }
    setComposer(false);
    setSent(result.data);
    await read?.refetch();
    const { default: inbox } = await import("../inbox/definition");
    await apiClient.refetchEndpointVariants(inbox.GET, logger);
    return null;
  };

  return (
    <WidgetShell layout="page" className="gap-4">
      <WidgetHeader
        size="page"
        title={data?.subject || t("message.title")}
        backButton={<NavigateButtonWidget field={children.backButton} />}
        actions={
          <>
            {data?.answered && (
              <StatusPill
                status="answered"
                variant="success"
                label={t("replyProtection.answered")}
              />
            )}
            {data?.unread ? (
              <StatusPill
                status="unread"
                variant="info"
                label={t("message.widget.unread")}
              />
            ) : null}
          </>
        }
      />
      {interactive && !data && (
        <Div className="flex flex-col items-start gap-3">
          <Button
            type="button"
            onClick={() => {
              void import("../inbox/definition").then(({ default: inbox }) =>
                navigation.push(inbox.GET, {}),
              );
            }}
          >
            {t("inbox.titleShort")}
          </Button>
          <Details>
            <Summary>{t("message.fields.uid.label")}</Summary>
            <Div className="flex flex-wrap items-end gap-3">
              <Div className="flex-1">
                <NumberFieldWidget
                  fieldName="messageUid"
                  field={children.messageUid}
                />
              </Div>
              <Div className="flex-1">
                <NumberFieldWidget
                  fieldName="uidValidity"
                  field={children.uidValidity}
                />
              </Div>
              <SubmitButtonWidget<typeof definition.GET>
                field={{
                  text: "message.widget.submit",
                  loadingText: "message.widget.submitting",
                  icon: "mail-open",
                  variant: "primary",
                  size: "sm",
                }}
              />
            </Div>
          </Details>
        </Div>
      )}
      <FormAlertWidget field={{}} />

      {data ? (
        <Div className="flex flex-col gap-3">
          <Conversation
            locale={locale}
            messages={[
              {
                id: data.messageId,
                author: data.from,
                recipient: `${t("message.response.to")} ${data.to}`,
                date: data.date,
                body: data.bodyText,
              },
            ]}
          />
          {data.attachments.length > 0 && (
            <Div className="mt-4 flex flex-col gap-2">
              <Span className="text-sm font-medium">
                {t("message.response.attachments.title")} (
                {data.attachments.length})
              </Span>
              <Div className="divide-y rounded-sm border">
                {data.attachments.map((attachment) => (
                  <Div
                    key={attachment.partId}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm"
                  >
                    <Div className="flex min-w-0 flex-col gap-0.5">
                      <Span className="font-medium [overflow-wrap:anywhere]">
                        {attachment.filename ||
                          t("message.widget.unnamedAttachment")}
                      </Span>
                      <Span className="text-xs text-muted-foreground">
                        {formatAttachmentSize(attachment.size)}
                      </Span>
                    </Div>
                    {editable &&
                      isPdfAttachmentMeta(
                        attachment.mimeType,
                        attachment.filename,
                      ) && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={(): void => {
                            void import("../file-invoice/definition").then(
                              ({ default: fileInvoice }) =>
                                navigation.push(fileInvoice.POST, {
                                  data: {
                                    messageUid: data.uid,
                                    uidValidity: data.inboxUidValidity,
                                    partId: attachment.partId,
                                  },
                                }),
                            );
                          }}
                        >
                          {t("ops.fileInvoice.widget.actionButton")}
                        </Button>
                      )}
                    {editable && /\.(xml|pdf)$/iu.test(attachment.filename) && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={(): void => {
                          void import("@/finance/supplier-evidence/review/intake/definition").then(
                            ({ default: intake }) =>
                              navigation.push(intake.POST, {
                                data: {
                                  mailUid: data.uid,
                                  mailUidValidity: data.inboxUidValidity,
                                  mailPartId: attachment.partId,
                                  sourceFilename: attachment.filename,
                                },
                              }),
                          );
                        }}
                      >
                        {t("ops.readEInvoice")}
                      </Button>
                    )}
                  </Div>
                ))}
              </Div>
            </Div>
          )}
          {error && (
            <Span role="alert" className="text-sm text-destructive">
              {error}
            </Span>
          )}
          {sent && <MailDeliveryResult result={sent} t={t} />}
          {editable && (
            <Div className="flex flex-wrap gap-2">
              {!composer && !data.answered && (
                <Button type="button" onClick={() => setComposer(true)}>
                  {t("ops.reply.title")}
                </Button>
              )}
              {data.answered && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    void import("../reply/definition").then(
                      ({ default: definition }) =>
                        navigation.push(definition.POST, {
                          data: {
                            messageUid: data.uid,
                            uidValidity: data.inboxUidValidity,
                          },
                        }),
                    );
                  }}
                >
                  {t("ops.reply.title")}
                </Button>
              )}
              {data.unread && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={marking}
                  onClick={() => void markRead()}
                >
                  {t("ops.markSeen.submit")}
                </Button>
              )}
            </Div>
          )}
          {composer && (
            <ConversationComposer
              placeholder={t("ops.body.label")}
              sendLabel={t("ops.reply.submit")}
              maxLength={100_000}
              onSend={reply}
            />
          )}
        </Div>
      ) : null}
    </WidgetShell>
  );
}
