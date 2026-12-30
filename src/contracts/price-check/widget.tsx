"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminReport } from "next-vibe/unified-ui/widgets/containers/admin-form/report";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function PriceCheckWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const c = field.children;
  const [companyId, from, to, kind] = useWidgetForm<
    typeof definition.GET
  >().watch(["companyId", "from", "to", "kind"]);
  return (
    <AdminReport
      title={t("priceCheck.title")}
      description={t("priceCheck.description")}
      runFor={
        companyId
          ? [companyId, from, to, kind].map(String).join("|")
          : undefined
      }
      submit={null}
      filters={
        <>
          <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
          <SelectFieldWidget fieldName="kind" field={c.kind} />
          <TextFieldWidget fieldName="from" field={c.from} />
          <TextFieldWidget fieldName="to" field={c.to} />
        </>
      }
    >
      {data?.view && <SenseDashboardWidget inline />}
    </AdminReport>
  );
}
