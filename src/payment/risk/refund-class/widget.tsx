"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definitions from "./definition";

export function RefundClassWidget({
  field,
}: {
  field: (typeof definitions.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.POST>();
  const result = useWidgetValue<typeof definitions.POST>();
  return (
    <WidgetShell>
      <WidgetHeader title={t("title")} subtitle={t("description")} />
      <FormAlertWidget field={{}} />
      {result ? (
        <DetailGrid>
          <DetailField label={t("marked")} value={String(result.marked)} />
          <DetailField
            label={t("alreadyMarked")}
            value={String(result.alreadyMarked)}
          />
        </DetailGrid>
      ) : (
        <>
          <TextareaFieldWidget
            fieldName="paymentIds"
            field={field.children.paymentIds}
          />
          <TextareaFieldWidget
            fieldName="reason"
            field={field.children.reason}
          />
          <SubmitButtonWidget field={field.children.submit} />
        </>
      )}
    </WidgetShell>
  );
}
