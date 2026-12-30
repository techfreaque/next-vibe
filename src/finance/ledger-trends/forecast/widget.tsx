"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminReport } from "next-vibe/unified-ui/widgets/containers/admin-form/report";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function LedgerForecastWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;
  const companyId = useWidgetForm<typeof definition.POST>().watch("companyId");

  return (
    <AdminReport
      title={t("forecast.title")}
      description={t("forecast.description")}
      runFor={companyId}
      filters={
        <>
          <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
          <NumberFieldWidget
            fieldName="historyMonths"
            field={c.historyMonths}
          />
          <NumberFieldWidget
            fieldName="horizonMonths"
            field={c.horizonMonths}
          />
        </>
      }
      more={{
        title: t("fields.moreOptions"),
        content: (
          <>
            <CurrencySelectFieldWidget
              fieldName="currency"
              field={c.currency}
            />
            {companyId && (
              <EntityPickerFieldWidget
                fieldName="dimensionId"
                field={c.dimensionId}
                listData={{ companyId }}
              />
            )}
          </>
        ),
      }}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "forecast.submit" }}
        />
      }
    >
      {data?.view && <SenseDashboardWidget inline />}
    </AdminReport>
  );
}
