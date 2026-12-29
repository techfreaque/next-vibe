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
import type { JSX } from "react";

import { TicketStatusPill } from "../../../[ticketId]/widget";
import { TicketReplyKind } from "../../../enum";
import type definition from "./definition";

interface CustomWidgetProps {
  field: (typeof definition.POST)["fields"];
}

export function SupportTicketAdminReplyWidget({
  field,
}: CustomWidgetProps): JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const kind = form.watch("kind") ?? TicketReplyKind.REPLY;
  const secondReply = form.watch("allowSecondReply");

  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const openRelated = useRelatedEntityNavigation();
  const canNavigate = interactive && !responseOnly;
  const openQueue = (): void =>
    openRelated(() =>
      import("../../list/definition").then((m) => m.default.GET),
    );

  if (value?.success) {
    return (
      <WidgetShell className="gap-2">
        <Div className="flex flex-row items-center gap-2">
          <CheckCircle className="h-5 w-5 text-success" />
          <Span className="font-semibold">{value.success}</Span>
        </Div>
        <Div className="flex flex-row items-center gap-2">
          <Span className="text-sm text-muted-foreground">
            {value.ticketRef}
          </Span>
          <TicketStatusPill
            status={value.ticketStatus}
            t={t}
            audience="support"
          />
        </Div>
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
              {value.ticketRef}
            </Button>
            <Button type="button" variant="ghost" onClick={openQueue}>
              {t("widget.backToList")}
            </Button>
          </Div>
        )}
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
        field={{
          text: "widget.send",
          loadingText: "widget.sending",
          icon: "send",
          variant: "primary",
        }}
      />
    </WidgetShell>
  );
}
