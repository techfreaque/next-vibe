"use client";

import { Badge } from "next-vibe/ui/components/badge";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definitions from "./definition";
import { WhopRuleChange } from "./enum";

export function WhopPaymentRulesWidget({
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
      <BooleanFieldWidget fieldName="apply" field={field.children.apply} />
      <BooleanFieldWidget
        fieldName="preAuthorizationOnly"
        field={field.children.preAuthorizationOnly}
      />
      <BooleanFieldWidget
        fieldName="cardReviewOnly"
        field={field.children.cardReviewOnly}
      />
      <SubmitButtonWidget field={field.children.submit} />
      {result ? (
        <>
          <DetailGrid columns={3}>
            <DetailField label={t("environment")} value={result.environment} />
            <DetailField
              label={t("applied")}
              value={t(result.applied ? "yes" : "no")}
            />
            <DetailField
              label={t("watchedEmails")}
              value={String(result.watchedEmails)}
            />
          </DetailGrid>
          {result.rules.map((rule) => (
            <Div
              key={rule.key}
              className="flex flex-col gap-2 rounded-md border p-3"
            >
              <Div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={
                    rule.error
                      ? "destructive"
                      : rule.change === WhopRuleChange.UNCHANGED
                        ? "success"
                        : "warning"
                  }
                >
                  {t(rule.change)}
                </Badge>
                <Badge variant="outline">{rule.action}</Badge>
              </Div>
              <DetailGrid columns={2}>
                <DetailField label={t("rule.name")} value={rule.name} />
                <DetailField
                  label={t("rule.conditions")}
                  value={rule.conditions}
                  mono
                />
                <DetailField label={t("rule.status")} value={rule.status} />
                <DetailField
                  label={t("rule.ruleId")}
                  value={rule.ruleId}
                  mono
                  copyable
                />
                {rule.error ? (
                  <DetailField label={t("rule.error")} value={rule.error} />
                ) : null}
              </DetailGrid>
            </Div>
          ))}
        </>
      ) : null}
    </WidgetShell>
  );
}
