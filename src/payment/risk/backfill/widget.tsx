"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetIsInteractive,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definitions from "./definition";

export function PaymentRiskBackfillWidget({
  field: { children },
}: {
  field: typeof definitions.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.POST>();
  const data = useWidgetValue<typeof definitions.POST>();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("post.title")}
        subtitle={t("post.description")}
      />
      {interactive && !responseOnly && (
        <Div className="flex max-w-xl flex-col gap-4">
          <NumberFieldWidget field={children.limit} fieldName="limit" />
          <SubmitButtonWidget<typeof definitions.POST>
            field={{ text: "post.submit" }}
          />
        </Div>
      )}
      <FormAlertWidget field={{}} />
      {data && (
        <DetailGrid columns={2}>
          <DetailField
            label={t("post.response.rulesVersion")}
            value={data.rulesVersion}
          />
          <DetailField label={t("post.response.scored")} value={data.scored} />
          <DetailField
            label={t("post.response.remaining")}
            value={data.remaining}
          />
          <DetailField label={t("post.response.low")} value={data.low} />
          <DetailField
            label={t("post.response.highUnclear")}
            value={data.highUnclear}
          />
          <DetailField label={t("post.response.clear")} value={data.clear} />
        </DetailGrid>
      )}
    </WidgetShell>
  );
}
