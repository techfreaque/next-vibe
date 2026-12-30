"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminReport } from "next-vibe/unified-ui/widgets/containers/admin-form/report";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function BreakEvenReportWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const companyId = form.watch("companyId");
  const c = field.children;

  return (
    <AdminReport
      title={t("report.title")}
      description={t("report.description")}
      runFor={companyId}
      filters={
        <>
          <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
          <DateFieldWidget fieldName="from" field={c.from} />
          <DateFieldWidget fieldName="to" field={c.to} />
        </>
      }
      more={{
        title: t("fields.moreOptions"),
        content: (
          <>
            <NumberFieldWidget fieldName="unitsSold" field={c.unitsSold} />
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
          field={{ text: "report.submit" }}
        />
      }
    >
      {data?.view && <SenseDashboardWidget inline />}
    </AdminReport>
  );
}
