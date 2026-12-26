/**
 * Platform Mailbox - Read message widget (web, CLI, MCP, AI, native)
 */

"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type React from "react";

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
}: CustomWidgetProps): React.JSX.Element {
  const children = field.children;
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const responseOnly = useWidgetResponseOnly();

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
      {!responseOnly && (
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
      )}
      <FormAlertWidget field={{}} />

      {data ? (
        <SectionGroup title={data.subject || t("message.widget.noSubject")}>
          <DetailGrid columns={2}>
            <DetailField label={t("message.response.from")} value={data.from} />
            <DetailField label={t("message.response.to")} value={data.to} />
            <DetailField
              label={t("message.response.date")}
              value={data.date.slice(0, 16).replace("T", " ")}
            />
            <DetailField
              label={t("message.response.messageId")}
              value={data.messageId}
              mono
            />
            <DetailField label={t("message.response.uid")} value={data.uid} />
            <DetailField
              label={t("ops.uidValidity.label")}
              value={data.inboxUidValidity}
            />
          </DetailGrid>
          <P className="mt-4 whitespace-pre-wrap text-sm">{data.bodyText}</P>
          {data.attachments.length > 0 && (
            <Div className="mt-4 flex flex-col gap-2">
              <Span className="text-sm font-medium">
                {t("message.response.attachments.title")} (
                {data.attachments.length})
              </Span>
              <P className="text-sm text-muted-foreground">
                {t("message.attachmentExport.description")}
              </P>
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
                        {`${t("message.response.attachments.partId")} ${attachment.partId} · ${attachment.mimeType} · ${formatAttachmentSize(attachment.size)}`}
                      </Span>
                    </Div>
                    {!responseOnly &&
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
                  </Div>
                ))}
              </Div>
            </Div>
          )}
          {!responseOnly && (
            <Div className="mt-4 flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={(): void => {
                  void import("../reply/definition").then(
                    ({ default: reply }) =>
                      navigation.push(reply.POST, {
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
              {data.unread && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={(): void => {
                    void import("../mark-seen/definition").then(
                      ({ default: markSeen }) =>
                        navigation.push(markSeen.POST, {
                          data: {
                            messageUids: [String(data.uid)],
                            uidValidity: data.inboxUidValidity,
                          },
                        }),
                    );
                  }}
                >
                  {t("ops.markSeen.submit")}
                </Button>
              )}
            </Div>
          )}
        </SectionGroup>
      ) : null}
    </WidgetShell>
  );
}
