"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Div } from "next-vibe/ui/components/div";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function WebVitalsReportWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  return (
    <SenseDashboardWidget
      filters={
        <Div className="grid gap-3 @sm:grid-cols-2 max-w-md">
          <NumberFieldWidget fieldName="days" field={field.children.days} />
          <SelectFieldWidget fieldName="device" field={field.children.device} />
        </Div>
      }
    />
  );
}

export function WebVitalsIngestWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const data = useWidgetValue<typeof definition.POST>();

  return (
    <WidgetShell>
      <WidgetHeader title={t("post.title")} subtitle={t("post.description")} />
      <FormAlertWidget field={{}} />
      {data && (
        <MetricCard label={t("post.recorded")} value={String(data.recorded)} />
      )}
    </WidgetShell>
  );
}
