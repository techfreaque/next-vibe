/**
 * Support reply form (standalone surface: CLI, MCP, AI tool cards, /tools).
 * The ticket record uses the inline composer of the admin detail widget.
 */

"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { CheckCircle } from "next-vibe/ui/components/icons/CheckCircle";
import { Span } from "next-vibe/ui/components/span";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { useRelatedEntityNavigation } from "next-vibe/unified-ui/_shared/related-entities";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX, ReactNode } from "react";

import { useMailAttachmentForm } from "@/messenger/system-mailbox/attachment-picker";

import { ContactStatus } from "../../../../enum";
import { TicketReplyKind } from "../../../enum";
import type { SupportTicketsT } from "../../../i18n";
import type definition from "./definition";

interface CustomWidgetProps {
  field: (typeof definition.POST)["fields"];
}

export function ReplyConfirmation({
  reply,
  t,
  children,
}: {
  reply: typeof definition.POST.types.ResponseOutput;
  t: SupportTicketsT;
  children?: ReactNode;
}): JSX.Element {
  const saved = reply.emailDelivered !== false || reply.emailWaiting;
  return (
    <Div className="flex flex-col items-start gap-2 rounded-lg border bg-card p-3">
      <Div aria-live="polite" className="flex flex-col gap-1">
        <Div className="flex items-start gap-2">
          {saved && (
            <CheckCircle
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
          )}
          <Span className="font-semibold">{reply.success}</Span>
        </Div>
        <Span className="text-sm">
          {reply.ticketStatus === ContactStatus.WAITING_FOR_USER && saved
            ? t("admin.workflow.nowWaiting")
            : t("admin.workflow.currentStatus", {
                status: t(reply.ticketStatus),
              })}
        </Span>
      </Div>
      {children}
    </Div>
  );
}

export function SupportTicketAdminReplyWidget({
  field,
}: CustomWidgetProps): JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const attachments = useMailAttachmentForm();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const kind = form.watch("kind") ?? TicketReplyKind.REPLY;
  const status = form.watch("status");
  const secondReply = form.watch("allowSecondReply");

  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const openRelated = useRelatedEntityNavigation();
  const canNavigate = interactive && !responseOnly;
  const openQueue = (): void =>
    openRelated(
      () => import("../../list/definition").then((m) => m.default.GET),
      { data: { needsReply: true, search: "" } },
    );

  if (value?.success) {
    return (
      <WidgetShell className="gap-2">
        <ReplyConfirmation reply={value} t={t}>
          {canNavigate && (
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  openRelated(
                    () => import("../definition").then((m) => m.default.GET),
                    {
                      urlPathParams: { ticketId: value.ticketRef },
                    },
                  )
                }
              >
                {t("admin.workflow.openRequest")}
              </Button>
              <Button type="button" onClick={openQueue}>
                {t("widget.backToList")}
              </Button>
            </Div>
          )}
        </ReplyConfirmation>
      </WidgetShell>
    );
  }

  return (
    <WidgetShell className="gap-3">
      <FormAlertWidget field={{}} />
      {canNavigate && (
        <Button
          type="button"
          variant="ghost"
          className="self-start"
          onClick={openQueue}
        >
          {t("widget.backToList")}
        </Button>
      )}
      <TextFieldWidget fieldName="ticketId" field={field.children.ticketId} />
      <TextareaFieldWidget fieldName="body" field={field.children.body} />
      {attachments.picker}
      <Div className="grid gap-3 sm:grid-cols-2">
        <SelectFieldWidget fieldName="kind" field={field.children.kind} />
        <SelectFieldWidget fieldName="status" field={field.children.status} />
      </Div>
      {(!interactive || kind === TicketReplyKind.REPLY) && (
        <BooleanFieldWidget
          fieldName="allowSecondReply"
          field={field.children.allowSecondReply}
        />
      )}
      {(!interactive || (kind === TicketReplyKind.REPLY && secondReply)) && (
        <TextFieldWidget
          fieldName="secondReplyReason"
          field={field.children.secondReplyReason}
        />
      )}
      <SubmitButtonWidget<typeof definition.POST>
        disabled={attachments.blocked}
        field={{
          text:
            kind === TicketReplyKind.REPLY &&
            status === ContactStatus.WAITING_FOR_USER
              ? "admin.workflow.sendAndWait"
              : `widget.composer.${kind === TicketReplyKind.NOTE ? "note" : kind === TicketReplyKind.USER_EMAIL ? "userEmail" : "reply"}.send`,
          loadingText: "widget.sending",
          icon: "send",
          variant: "primary",
        }}
      />
    </WidgetShell>
  );
}
