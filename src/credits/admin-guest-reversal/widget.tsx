"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { isAgentPlatform, isCliPlatform } from "next-vibe/platforms/platforms";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Pre } from "next-vibe/ui/components/pre";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetLocale,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { UuidFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/uuid-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { CREDIT_DECIMAL_PLACES } from "../precision";
import type definition from "./definition";

export function GuestReversalWidget({
  field: { children },
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const platform = useWidgetPlatform();
  const responseOnly = useWidgetResponseOnly();
  const result = useWidgetValue<typeof definition.POST>();
  const amount = new Intl.NumberFormat(stableIntlLocale(locale), {
    maximumFractionDigits: CREDIT_DECIMAL_PLACES,
  });
  const resultTitle = t(result?.replayed ? "result.replayed" : "success.title");

  if (responseOnly && (isCliPlatform(platform) || isAgentPlatform(platform))) {
    return (
      <Pre>
        {result
          ? [
              resultTitle,
              `${t("fields.debitId")}: ${result.originalDebitId}`,
              `${t("result.restored")}: ${amount.format(result.restored)}`,
              `${t("result.periodId")}: ${result.periodId}`,
            ].join("\n")
          : ""}
      </Pre>
    );
  }

  return (
    <AdminForm
      title={t("title")}
      description={t("description")}
      primaryAction={<SubmitButtonWidget field={children.submit} />}
      result={
        result ? (
          <ResultBanner
            variant={result.replayed ? "info" : "success"}
            title={resultTitle}
          >
            <DetailGrid>
              <DetailField
                label={t("fields.debitId")}
                value={result.originalDebitId}
                mono
              />
              <DetailField
                label={t("result.restored")}
                value={amount.format(result.restored)}
              />
              <DetailField
                label={t("result.periodId")}
                value={result.periodId}
              />
            </DetailGrid>
          </ResultBanner>
        ) : undefined
      }
    >
      <UuidFieldWidget
        fieldName="debitId"
        field={withValue(children.debitId, undefined, null)}
      />
      <UuidFieldWidget
        fieldName="spendingLeadId"
        field={withValue(children.spendingLeadId, undefined, null)}
      />
      <TextFieldWidget
        fieldName="caseReference"
        field={withValue(children.caseReference, undefined, null)}
      />
    </AdminForm>
  );
}
