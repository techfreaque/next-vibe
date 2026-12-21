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
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definitions from "./definition";

export function CaptureRetryWidget({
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
          <TextFieldWidget
            field={children.whopPaymentId}
            fieldName="whopPaymentId"
          />
          <BooleanFieldWidget field={children.dryRun} fieldName="dryRun" />
          <SubmitButtonWidget<typeof definitions.POST>
            field={{ text: "post.submit" }}
          />
        </Div>
      )}
      <FormAlertWidget field={{}} />
      {data && (
        <DetailGrid columns={2}>
          <DetailField
            label={t("post.response.dueCount")}
            value={data.dueCount}
          />
          <DetailField
            label={t("post.response.postedCount")}
            value={data.postedCount}
          />
          <DetailField
            label={t("post.response.pendingCount")}
            value={data.pendingCount}
          />
          <DetailField
            label={t("post.response.abandonedCount")}
            value={data.abandonedCount}
          />
          <DetailField
            label={t("post.response.dryRun")}
            value={data.dryRunApplied ? t("post.yes") : t("post.no")}
          />
        </DetailGrid>
      )}
    </WidgetShell>
  );
}
