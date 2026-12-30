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
import type { JSX } from "react";

import type definition from "./definition";

export function ContractProfitabilityWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const c = field.children;
  const [companyId, kind, status] = useWidgetForm<
    typeof definition.GET
  >().watch(["companyId", "kind", "status"]);
  return (
    <AdminReport
      title={t("profitability.title")}
      description={t("profitability.description")}
      runFor={
        companyId ? [companyId, kind, status].map(String).join("|") : undefined
      }
      submit={null}
      filters={
        <>
          <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
          <SelectFieldWidget fieldName="kind" field={c.kind} />
          <SelectFieldWidget fieldName="status" field={c.status} />
        </>
      }
    >
      {data?.view && <SenseDashboardWidget inline />}
    </AdminReport>
  );
}
