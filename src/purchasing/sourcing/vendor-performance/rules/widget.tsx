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
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function ScoreRulesWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;
  return (
    <AdminForm
      title={t("rules.title")}
      description={t("rules.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "rules.submit" }}
        />
      }
      result={
        data ? (
          <ResultBanner variant="success" title={t("rules.success")} />
        ) : undefined
      }
    >
      <FormAlertWidget field={{}} />
      <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
      <AdminFormSection title={t("rules.supplierSection")} columns={2}>
        <NumberFieldWidget fieldName="onTimeWeight" field={c.onTimeWeight} />
        <NumberFieldWidget
          fieldName="fillRateWeight"
          field={c.fillRateWeight}
        />
        <NumberFieldWidget
          fieldName="billAccuracyWeight"
          field={c.billAccuracyWeight}
        />
        <NumberFieldWidget
          fieldName="responseWeight"
          field={c.responseWeight}
        />
        <NumberFieldWidget fieldName="atRiskBelow" field={c.atRiskBelow} />
        <NumberFieldWidget fieldName="watchBelow" field={c.watchBelow} />
      </AdminFormSection>
      <AdminFormSection title={t("rules.quoteSection")} columns={2}>
        <NumberFieldWidget
          fieldName="quotePriceWeight"
          field={c.quotePriceWeight}
        />
        <NumberFieldWidget
          fieldName="quoteLeadTimeWeight"
          field={c.quoteLeadTimeWeight}
        />
        <NumberFieldWidget
          fieldName="quotePerformanceWeight"
          field={c.quotePerformanceWeight}
        />
      </AdminFormSection>
    </AdminForm>
  );
}
