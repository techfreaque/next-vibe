"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { DateTimeFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/datetime-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { PerDiemDayTable } from "../../day-table";
import { money } from "../../widget-parts";
import type definition from "./definition";

export function TravelOrderCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const c = field.children;

  return (
    <AdminForm
      title={t("create.title")}
      description={t("create.description")}
      alert={
        <ResultBanner
          variant="warning"
          title={t("draft.title")}
          message={t("draft.notice")}
        />
      }
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "create.submit" }}
        />
      }
      result={
        data ? (
          <>
            <ResultBanner
              variant="success"
              title={`${data.order.orderNumber}: ${t(data.order.status)}`}
            />
            <DetailGrid columns={2}>
              <DetailField
                label={t("fields.perDiem")}
                value={money(
                  data.order.perDiemCents,
                  data.order.currency,
                  intlLocale,
                )}
              />
              <DetailField
                label={t("fields.mileage")}
                value={money(
                  data.order.mileageCents,
                  data.order.currency,
                  intlLocale,
                )}
              />
              <DetailField
                label={t("fields.legalBasis")}
                value={data.legalBasis}
              />
            </DetailGrid>
            <PerDiemDayTable
              days={data.days}
              currency={data.order.currency}
              intlLocale={intlLocale}
              labels={{
                title: t("fields.days"),
                day: t("fields.day"),
                hours: t("fields.hours"),
                allowance: t("fields.allowance"),
                mealCut: t("fields.mealCut"),
                amount: t("fields.amount"),
              }}
            />
          </>
        ) : undefined
      }
    >
      <AdminFormSection title={t("create.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <EntityPickerFieldWidget fieldName="employeeId" field={c.employeeId} />
        <TextFieldWidget fieldName="purpose" field={c.purpose} />
        <TextFieldWidget fieldName="destination" field={c.destination} />
        <TextFieldWidget
          fieldName="destinationCountry"
          field={c.destinationCountry}
        />
        <SelectFieldWidget fieldName="transport" field={c.transport} />
        <DateTimeFieldWidget fieldName="departAt" field={c.departAt} />
        <DateTimeFieldWidget fieldName="returnAt" field={c.returnAt} />
        <EntityPickerFieldWidget
          fieldName="vehicleAssetId"
          field={c.vehicleAssetId}
        />
        <IntFieldWidget
          fieldName="distanceKm"
          field={withValue(c.distanceKm, undefined, null)}
        />
        <IntFieldWidget
          fieldName="breakfasts"
          field={withValue(c.breakfasts, undefined, null)}
        />
        <IntFieldWidget
          fieldName="lunches"
          field={withValue(c.lunches, undefined, null)}
        />
        <IntFieldWidget
          fieldName="dinners"
          field={withValue(c.dinners, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="foreignDailyRate"
          field={withValue(c.foreignDailyRate, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="advance"
          field={withValue(c.advance, undefined, null)}
        />
      </AdminFormSection>
    </AdminForm>
  );
}
