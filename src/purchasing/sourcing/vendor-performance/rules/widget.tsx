"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLogger,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";

import performanceDefinition from "../definition";
import type definition from "./definition";

const RULE_FIELDS = [
  "onTimeWeight",
  "fillRateWeight",
  "billAccuracyWeight",
  "responseWeight",
  "atRiskBelow",
  "watchBelow",
  "quotePriceWeight",
  "quoteLeadTimeWeight",
  "quotePerformanceWeight",
] as const;

export function ScoreRulesWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;
  const form = useWidgetForm<typeof definition.POST>();
  const interactive = useWidgetIsInteractive();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const companyId = form?.watch("companyId");
  // Opened from the menu nothing is filled in: start with the rules in force.
  const current = useApiQuery({
    endpoint: performanceDefinition.GET,
    requestData: { companyId: companyId ?? "" },
    options: { enabled: interactive && Boolean(companyId) },
    logger,
    user,
  }).data?.rules;
  useEffect(() => {
    if (!form || !current) {
      return;
    }
    for (const key of RULE_FIELDS) {
      if (form.getValues(key) === undefined) {
        form.setValue(key, current[key]);
      }
    }
  }, [current, form]);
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
