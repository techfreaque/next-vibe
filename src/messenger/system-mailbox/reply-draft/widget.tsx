"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type React from "react";

import type definition from "./definition";

export default function ReplyDraftWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): React.JSX.Element {
  const { children } = field;
  const t = useWidgetTranslation<typeof definition.POST>();
  const result = useWidgetValue<typeof definition.POST>();
  const responseOnly = useWidgetResponseOnly();

  return (
    <WidgetShell className="gap-4">
      {!responseOnly && (
        <>
          <WidgetHeader
            title={t("ops.replyDraft.title")}
            backButton={<NavigateButtonWidget field={children.backButton} />}
          />
          <Div className="flex flex-col gap-3">
            <NumberFieldWidget
              fieldName="uidValidity"
              field={children.uidValidity}
            />
            <NumberFieldWidget
              fieldName="messageUid"
              field={children.messageUid}
            />
            <TextareaFieldWidget fieldName="body" field={children.body} />
            <FormAlertWidget field={{}} />
            <SubmitButtonWidget<typeof definition.POST>
              field={{
                text: "ops.replyDraft.submit",
                loadingText: "ops.replyDraft.submitting",
                icon: "mail-open",
                variant: "primary",
              }}
            />
          </Div>
        </>
      )}
      {result?.folder && (
        <SectionGroup title={t("ops.replyDraft.done")}>
          <DetailGrid columns={2}>
            <DetailField
              label={t("ops.replyDraft.folder")}
              value={result.folder}
            />
            <DetailField
              label={t("message.response.subject")}
              value={result.subject}
            />
          </DetailGrid>
        </SectionGroup>
      )}
    </WidgetShell>
  );
}
