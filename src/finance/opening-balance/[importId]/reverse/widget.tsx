"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetIsInteractive,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export default function OpeningReverseWidget({
  field: { children },
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const result = useWidgetValue<typeof definition.POST>()?.result;
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("reverseTitle")}
        subtitle={t("reverseDescription")}
      />
      <FormAlertWidget field={{}} />
      {result ? (
        <>
          <ResultBanner
            variant="success"
            title={t("result.label")}
            message={t("result.help")}
          />
          <DetailGrid>
            <DetailField
              label={t("result.entry")}
              value={result.reversalEntryNumber}
            />
            <DetailField
              label={t("result.voidedInvoices")}
              value={String(result.voidedInvoices)}
            />
            <DetailField
              label={t("result.removedBills")}
              value={String(result.removedBills)}
            />
          </DetailGrid>
        </>
      ) : (
        interactive &&
        !responseOnly && (
          <>
            <BooleanFieldWidget
              fieldName="confirmed"
              field={children.confirmed}
            />
            <SubmitButtonWidget<typeof definition.POST>
              field={{ text: "reverseConfirm", variant: "destructive" }}
            />
          </>
        )
      )}
    </WidgetShell>
  );
}
