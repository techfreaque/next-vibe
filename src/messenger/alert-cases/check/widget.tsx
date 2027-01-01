"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import type definitions from "./definition";

export function AlertCasesCheckWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.POST>();
  const result = useWidgetValue<typeof definitions.POST>();
  return (
    <WidgetShell>
      <WidgetHeader
        title={t("check.title")}
        subtitle={t("check.description")}
      />
      <FormAlertWidget field={{}} />
      {result && (
        <DetailGrid>
          <DetailField label={t("check.closed")} value={result.closed} />
          <DetailField label={t("check.waiting")} value={result.waiting} />
        </DetailGrid>
      )}
    </WidgetShell>
  );
}
