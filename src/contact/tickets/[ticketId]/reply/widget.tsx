/**
 * Reply form for one of the user's own tickets (standalone surface: CLI,
 * MCP, AI tool cards, /tools). The ticket page uses the inline composer of
 * the detail widget instead.
 */

"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { CheckCircle } from "next-vibe/ui/components/icons/CheckCircle";
import { Span } from "next-vibe/ui/components/span";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { useMailAttachmentForm } from "@/messenger/system-mailbox/attachment-picker";

import { isCliPlatform } from "../widget";
import type definition from "./definition";

interface CustomWidgetProps {
  field: (typeof definition.POST)["fields"];
}

export function SupportTicketReplyWidget({
  field,
}: CustomWidgetProps): JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const attachments = useMailAttachmentForm();
  const t = useWidgetTranslation<typeof definition.POST>();
  const platform = useWidgetPlatform();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const isCli = isCliPlatform(platform);

  if (value?.success) {
    const openTicket = (): void => {
      void import("../definition").then(({ default: detail }) =>
        navigation.push(detail.GET, {
          urlPathParams: { ticketId: value.ticketRef },
        }),
      );
    };
    return (
      <WidgetShell className="gap-3">
        <Div className="flex flex-row items-center gap-2">
          <CheckCircle className="h-5 w-5 text-success" />
          <Span className="font-semibold">{value.success}</Span>
        </Div>
        {!isCli && interactive && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="w-fit"
            onClick={openTicket}
          >
            {t("widget.openTicket", { ticketRef: value.ticketRef })}
          </Button>
        )}
      </WidgetShell>
    );
  }

  return (
    <WidgetShell className="gap-3">
      <FormAlertWidget field={{}} />
      <TextFieldWidget fieldName="ticketId" field={field.children.ticketId} />
      <TextareaFieldWidget fieldName="message" field={field.children.message} />
      {attachments.picker}
      <SubmitButtonWidget<typeof definition.POST>
        disabled={attachments.blocked}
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
