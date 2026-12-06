"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function JournalDraftContextWidget({
  field: { children },
}: {
  field: typeof definition.GET.fields;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const responseOnly = useWidgetResponseOnly();
  return (
    <WidgetShell layout="page">
      <WidgetHeader size="page" title={t("contextTitle")} />
      {!responseOnly && (
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={children.companyId}
        />
      )}
      <FormAlertWidget field={{}} />
      {data && (
        <DetailGrid columns={3}>
          <DetailField label={t("company")} value={data.name} />
          <DetailField label={t("currency")} value={data.currency} />
          <DetailField
            label={t("periods")}
            value={String(data.periods.length)}
          />
          <DetailField
            label={t("accounts")}
            value={String(data.accounts.length)}
          />
        </DetailGrid>
      )}
    </WidgetShell>
  );
}
