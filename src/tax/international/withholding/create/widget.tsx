"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { CountrySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/country-select-field/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function WithholdingCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const c = field.children;
  const record = data?.record;

  return (
    <AdminForm
      title={t("withholdingCreate.title")}
      description={t("withholdingCreate.description")}
      notice={
        <ResultBanner
          variant="warning"
          title={t("draft.title")}
          message={t("draft.notice")}
        />
      }
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "withholdingCreate.submit" }}
        />
      }
      saved={record !== undefined}
      result={
        record ? (
          <DetailGrid columns={2}>
            <DetailField label={t("fields.basis")} value={t(record.basis)} />
            <DetailField
              label={t("fields.appliedRate")}
              value={`${(record.appliedRatePpm / 10_000).toFixed(3)} %`}
            />
            <DetailField
              label={t("fields.withheld")}
              value={formatMoney(
                record.withheldCents / 100,
                record.currency,
                intlLocale,
              )}
            />
            <DetailField
              label={t("fields.netPaid")}
              value={formatMoney(
                record.netCents / 100,
                record.currency,
                intlLocale,
              )}
            />
            <DetailField
              label={t("fields.dueDate")}
              value={
                record.dueDate ? formatDocDate(record.dueDate, locale) : "-"
              }
            />
            <DetailField
              label={t("fields.legalBasis")}
              value={data?.legalBasis ?? "-"}
            />
          </DetailGrid>
        ) : undefined
      }
    >
      <AdminFormSection title={t("withholdingCreate.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <SelectFieldWidget fieldName="direction" field={c.direction} />
        <TextFieldWidget fieldName="payeeName" field={c.payeeName} />
        <CountrySelectFieldWidget
          fieldName="counterpartyCountry"
          field={c.counterpartyCountry}
        />
        <SelectFieldWidget fieldName="incomeType" field={c.incomeType} />
        <DateFieldWidget fieldName="paymentDate" field={c.paymentDate} />
        <NumberFieldWidget
          fieldName="gross"
          presentation="money"
          field={withValue(c.gross, undefined, null)}
        />
        <CurrencySelectFieldWidget
          emptyIsCompanyCurrency
          fieldName="currency"
          field={c.currency}
        />
        <NumberFieldWidget
          fieldName="treatyRatePercent"
          presentation="quantity"
          field={withValue(c.treatyRatePercent, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="manualRatePercent"
          presentation="quantity"
          field={withValue(c.manualRatePercent, undefined, null)}
        />
        <TextFieldWidget fieldName="certificateRef" field={c.certificateRef} />
        <BooleanFieldWidget fieldName="exempt" field={c.exempt} />
        <BooleanFieldWidget
          fieldName="nonCooperative"
          field={c.nonCooperative}
        />
      </AdminFormSection>
    </AdminForm>
  );
}
