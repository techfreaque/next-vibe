"use client";

import { formatCurrency } from "next-vibe/core/i18n/core/localization-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { UuidFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/uuid-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type endpoint from "./definition";

export function RefundedByHandWidget({
  field: { children },
}: {
  field: (typeof endpoint.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof endpoint.POST>();
  const result = useWidgetValue<typeof endpoint.POST>();
  const locale = useWidgetLocale();
  return (
    <WidgetShell>
      <FormAlertWidget field={{}} />
      {result ? (
        <DetailGrid>
          <DetailField
            label={t("byHand.saved")}
            value={formatCurrency(result.bookedAmount, result.currency, locale)}
          />
          <DetailField
            label={t("byHand.reference")}
            value={result.bookedReference}
            mono
          />
          <DetailField
            label={t("byHand.recordedBy")}
            value={result.recordedBy}
          />
          <DetailField
            label={t("case")}
            value={t(result.complete ? "complete" : "pending")}
          />
        </DetailGrid>
      ) : (
        <>
          <UuidFieldWidget fieldName="paymentId" field={children.paymentId} />
          <NumberFieldWidget fieldName="amount" field={children.amount} />
          <TextFieldWidget fieldName="reference" field={children.reference} />
          <SubmitButtonWidget field={children.submit} />
        </>
      )}
    </WidgetShell>
  );
}
