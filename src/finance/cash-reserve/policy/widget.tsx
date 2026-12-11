"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function CashReservePolicyWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;

  return (
    <AdminForm
      title={t("policy.title")}
      description={t("policy.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "policy.submit" }}
        />
      }
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={t("policy.success")}
            message={t("policy.saved", {
              months: data.policy.reserveMonths,
              minimum: data.policy.minimumAmount,
              days: data.policy.horizonDays,
            })}
          />
        ) : undefined
      }
    >
      <AdminFormSection title={t("policy.reserveSection")} columns={2}>
        <NumberFieldWidget fieldName="reserveMonths" field={c.reserveMonths} />
        <NumberFieldWidget fieldName="minimumAmount" field={c.minimumAmount} />
        <IntFieldWidget fieldName="averageMonths" field={c.averageMonths} />
      </AdminFormSection>
      <AdminFormSection title={t("policy.horizonSection")} columns={2}>
        <IntFieldWidget fieldName="horizonDays" field={c.horizonDays} />
        <NumberFieldWidget
          fieldName="outflowBufferPercent"
          field={c.outflowBufferPercent}
        />
        <NumberFieldWidget
          fieldName="receivablesPercent"
          field={c.receivablesPercent}
        />
      </AdminFormSection>
    </AdminForm>
  );
}
