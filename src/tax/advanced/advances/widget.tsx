"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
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
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { AdvanceFrequency } from "../enum";
import { useCurrentYear } from "../use-current-year";
import type definition from "./definition";

export function TaxAdvancesWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const c = field.children;
  useCurrentYear("taxYear");

  return (
    <AdminForm
      title={t("advances.title")}
      description={t("advances.description")}
      notice={
        <ResultBanner
          variant="warning"
          title={t("draft.title")}
          message={t("draft.notice")}
        />
      }
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "advances.calculate" }}
        />
      }
      result={
        data ? (
          <>
            {data.frequency === AdvanceFrequency.NONE ? (
              <ResultBanner variant="info" title={t("advances.noAdvances")} />
            ) : (
              <RecordTable
                label={t("fields.instalments")}
                compact={
                  <DetailGrid columns={2}>
                    {data.instalments.map((instalment) => (
                      <DetailField
                        key={instalment.number}
                        label={`${instalment.number}. ${formatDocDate(instalment.dueDate, locale)}`}
                        value={formatMoney(
                          instalment.amount,
                          data.currency,
                          intlLocale,
                        )}
                      />
                    ))}
                  </DetailGrid>
                }
                columns={[
                  { id: "number", label: t("fields.number") },
                  { id: "dueDate", label: t("fields.dueDate") },
                  { id: "amount", label: t("fields.amount") },
                ]}
                rows={data.instalments.map((instalment) => ({
                  id: String(instalment.number),
                  cells: {
                    number: String(instalment.number),
                    dueDate: formatDocDate(instalment.dueDate, locale),
                    amount: formatMoney(
                      instalment.amount,
                      data.currency,
                      intlLocale,
                    ),
                  },
                }))}
              />
            )}
            <DetailGrid columns={2}>
              <DetailField
                label={t("fields.frequency")}
                value={t(data.frequency)}
              />
              <DetailField
                label={t("fields.annualAdvance")}
                value={formatMoney(
                  data.annualAdvance,
                  data.currency,
                  intlLocale,
                )}
              />
              <DetailField
                label={t("fields.upliftPercent")}
                value={String(data.upliftPercent)}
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
      <AdminFormSection title={t("advances.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <IntFieldWidget
          fieldName="taxYear"
          field={withValue(c.taxYear, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="baseTax"
          presentation="money"
          field={withValue(c.baseTax, undefined, null)}
        />
        <IntFieldWidget
          fieldName="baseYear"
          field={withValue(c.baseYear, undefined, null)}
        />
      </AdminFormSection>
    </AdminForm>
  );
}
