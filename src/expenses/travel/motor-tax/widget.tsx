"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminReport } from "next-vibe/unified-ui/widgets/containers/admin-form/report";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { useCurrentYear } from "@/tax/advanced/use-current-year";

import { carName } from "../shared/car-name";
import { money } from "../shared/format";
import type definition from "./definition";

export function MotorTaxWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const c = field.children;
  const [companyId, taxYear] = useWidgetForm<typeof definition.POST>().watch([
    "companyId",
    "taxYear",
  ]);
  useCurrentYear("taxYear");

  return (
    <AdminReport
      title={t("motorTax.title")}
      description={t("motorTax.description")}
      runFor={taxYear ? companyId : undefined}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "motorTax.submit" }}
        />
      }
      filters={
        <>
          <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
          <IntFieldWidget
            fieldName="taxYear"
            field={withValue(c.taxYear, undefined, null)}
          />
          <NumberFieldWidget
            fieldName="advancesPaid"
            presentation="money"
            field={withValue(c.advancesPaid, undefined, null)}
          />
        </>
      }
      notice={
        <ResultBanner
          variant="warning"
          title={t("draft.title")}
          message={t("draft.notice")}
        />
      }
    >
      {data ? (
        <>
          {data.rows.some((row) => row.missingBase) ? (
            <ResultBanner variant="warning" title={t("motorTax.missingBase")} />
          ) : null}
          {data.incomplete.length > 0 ? (
            <ResultBanner
              variant="warning"
              title={t("motorTax.incomplete", {
                names: data.incomplete.join(", "),
              })}
            />
          ) : null}
          <RecordTable
            label={t("fields.vehicleName")}
            empty={{
              title: t("motorTax.noVehicles"),
            }}
            compact={
              <DetailGrid columns={1}>
                {data.rows.map((row) => (
                  <DetailField
                    key={row.id}
                    label={carName(row)}
                    value={money(row.taxCents, data.currency, intlLocale)}
                  />
                ))}
              </DetailGrid>
            }
            columns={[
              { id: "vehicle", label: t("fields.vehicleName") },
              { id: "months", label: t("fields.months"), numeric: true },
              { id: "base", label: t("fields.annualTaxBase"), numeric: true },
              { id: "age", label: t("fields.agePercent"), numeric: true },
              { id: "fuel", label: t("fields.fuelPercent"), numeric: true },
              { id: "tax", label: t("fields.tax"), numeric: true },
            ]}
            rows={data.rows.map((row) => ({
              id: row.id,
              cells: {
                vehicle: carName(row),
                months: String(row.months),
                base: row.missingBase
                  ? t("fields.missingBase")
                  : money(row.annualTaxBaseCents, data.currency, intlLocale),
                age: String(row.agePercent),
                fuel: row.exempt ? t("fields.exempt") : String(row.fuelPercent),
                tax: money(row.taxCents, data.currency, intlLocale),
              },
            }))}
          />
          <DetailGrid columns={2}>
            <DetailField
              label={t("fields.totalTax")}
              value={money(data.totalCents, data.currency, intlLocale)}
            />
            <DetailField
              label={t("fields.advancesPaid")}
              value={money(data.advancesPaidCents, data.currency, intlLocale)}
            />
            <DetailField
              label={t("fields.balance")}
              value={money(data.balanceCents, data.currency, intlLocale)}
            />
            <DetailField
              label={t("fields.dueDate")}
              value={formatDocDate(data.dueDate, locale)}
            />
            <DetailField
              label={t("fields.frequency")}
              value={t(`frequency.${data.nextYearFrequency}`)}
            />
            <DetailField
              label={t("fields.legalBasis")}
              value={data.legalBasis}
            />
          </DetailGrid>
          {data.nextYearInstalments.length > 0 ? (
            <DetailGrid columns={2}>
              {data.nextYearInstalments.map((instalment) => (
                <DetailField
                  key={instalment.number}
                  label={`${instalment.number}. ${formatDocDate(instalment.dueDate, locale)}`}
                  value={money(
                    instalment.amountCents,
                    data.currency,
                    intlLocale,
                  )}
                />
              ))}
            </DetailGrid>
          ) : null}
        </>
      ) : null}
    </AdminReport>
  );
}
