"use client";

import { Div } from "next-vibe/ui/components/div";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type React from "react";

import { useMailAttachmentForm } from "@/messenger/system-mailbox/attachment-picker";

import { MailDeliveryResult } from "../mail-delivery-result";
import type definition from "./definition";

export default function ReplyWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): React.JSX.Element {
  const { children } = field;
  const attachments = useMailAttachmentForm();
  const t = useWidgetTranslation<typeof definition.POST>();
  const result = useWidgetValue<typeof definition.POST>();
  const responseOnly = useWidgetResponseOnly();

  return (
    <WidgetShell className="gap-4">
      {!responseOnly && (
        <>
          <WidgetHeader
            title={t("ops.reply.title")}
            backButton={<NavigateButtonWidget field={children.backButton} />}
          />
          <Div className="flex flex-col gap-3">
            <Div className="grid grid-cols-2 gap-3">
              <NumberFieldWidget
                fieldName="messageUid"
                field={children.messageUid}
              />
              <NumberFieldWidget
                fieldName="uidValidity"
                field={children.uidValidity}
              />
            </Div>
            <TextareaFieldWidget fieldName="body" field={children.body} />
            {attachments.picker}
            <BooleanFieldWidget
              fieldName="tagLinks"
              field={children.tagLinks}
            />
            <Div className="grid grid-cols-2 gap-3">
              <TextFieldWidget
                fieldName="utmCampaign"
                field={children.utmCampaign}
              />
              <TextFieldWidget
                fieldName="utmContent"
                field={children.utmContent}
              />
            </Div>
            <BooleanFieldWidget
              fieldName="allowSecondReply"
              field={children.allowSecondReply}
            />
            <TextFieldWidget
              fieldName="secondReplyReason"
              field={children.secondReplyReason}
            />
            <FormAlertWidget field={{}} />
            <SubmitButtonWidget<typeof definition.POST>
              disabled={attachments.blocked}
              field={{
                text: "ops.reply.submit",
                loadingText: "send.widget.submitting",
                icon: "send",
                variant: "primary",
              }}
            />
          </Div>
        </>
      )}
      {result?.messageId && <MailDeliveryResult result={result} t={t} />}
    </WidgetShell>
  );
}
