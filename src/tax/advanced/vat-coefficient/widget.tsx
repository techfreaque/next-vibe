"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { useCurrentYear } from "../use-current-year";
import type definition from "./definition";

export function VatCoefficientWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const intlLocale = toIntlLocale(useWidgetLocale());
  const c = field.children;
  useCurrentYear("taxYear");
  const money = (amount: number, currency: string): string =>
    formatMoney(amount, currency, intlLocale);

  return (
    <AdminForm
      title={t("coefficient.title")}
      description={t("coefficient.description")}
      notice={
        <ResultBanner
          variant="warning"
          title={t("draft.title")}
          message={t("draft.notice")}
        />
      }
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "coefficient.calculate" }}
        />
      }
      result={
        data ? (
          <>
            <ResultBanner
              variant={data.adjustment < 0 ? "warning" : "success"}
              title={
                data.adjustment > 0
                  ? t("coefficient.deductMore", {
                      amount: money(data.adjustment, data.currency),
                    })
                  : data.adjustment < 0
                    ? t("coefficient.payBack", {
                        amount: money(-data.adjustment, data.currency),
                      })
                    : t("coefficient.noChange")
              }
            />
            <DetailGrid columns={2}>
              <DetailField
                label={t("fields.finalPercent")}
                value={`${data.finalPercent} %`}
              />
              <DetailField
                label={t("fields.rawPercent")}
                value={`${data.rawPercent} %`}
              />
              <DetailField
                label={t("fields.provisionalDeduction")}
                value={money(data.provisionalDeduction, data.currency)}
              />
              <DetailField
                label={t("fields.finalDeduction")}
                value={money(data.finalDeduction, data.currency)}
              />
              <DetailField
                label={t("fields.adjustment")}
                value={money(data.adjustment, data.currency)}
              />
              <DetailField
                label={t("fields.legalBasis")}
                value={data.legalBasis}
              />
            </DetailGrid>
          </>
        ) : undefined
      }
    >
      <AdminFormSection title={t("coefficient.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <IntFieldWidget
          fieldName="taxYear"
          field={withValue(c.taxYear, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="taxableSupplies"
          presentation="money"
          field={withValue(c.taxableSupplies, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="exemptSupplies"
          presentation="money"
          field={withValue(c.exemptSupplies, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="provisionalPercent"
          presentation="quantity"
          field={withValue(c.provisionalPercent, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="mixedInputVat"
          presentation="money"
          field={withValue(c.mixedInputVat, undefined, null)}
        />
      </AdminFormSection>
    </AdminForm>
  );
}
