"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definitions from "./definition";

export function WhopHoldSweepWidget({
  field,
}: {
  field: (typeof definitions.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.POST>();
  const result = useWidgetValue<typeof definitions.POST>();
  return (
    <WidgetShell>
      <WidgetHeader title={t("title")} subtitle={t("description")} />
      <FormAlertWidget field={{}} />
      <BooleanFieldWidget fieldName="dryRun" field={field.children.dryRun} />
      <SubmitButtonWidget field={field.children.submit} />
      {result ? (
        <DetailGrid columns={3}>
          <DetailField label={t("matched")} value={String(result.matched)} />
          <DetailField label={t("handled")} value={String(result.handled)} />
          <DetailField label={t("overdue")} value={String(result.overdue)} />
        </DetailGrid>
      ) : null}
    </WidgetShell>
  );
}
