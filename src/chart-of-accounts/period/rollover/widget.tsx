"use client";

import { Badge } from "next-vibe/ui/components/badge";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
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

import type definitions from "./definition";

export function CoaPeriodRolloverWidget({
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
          <BooleanFieldWidget field={children.dryRun} fieldName="dryRun" />
          <SubmitButtonWidget<typeof definitions.POST>
            field={{ text: "post.submit" }}
          />
        </Div>
      )}
      <FormAlertWidget field={{}} />
      {data && (
        <Div className="flex flex-col gap-3">
          {data.dryRunApplied && (
            <Badge variant="outline" className="self-start">
              {t("post.response.dryRun")}
            </Badge>
          )}
          {data.opened.length === 0 && <Span>{t("post.response.none")}</Span>}
          {data.opened.map((period) => (
            <DetailGrid
              key={`${period.companyName} ${period.name}`}
              columns={2}
            >
              <DetailField
                label={t("post.response.company")}
                value={period.companyName}
              />
              <DetailField
                label={t("post.response.period")}
                value={period.name}
              />
              <DetailField
                label={t("post.response.startDate")}
                value={period.startDate}
              />
              <DetailField
                label={t("post.response.endDate")}
                value={period.endDate}
              />
            </DetailGrid>
          ))}
          {data.failedCount > 0 && (
            <DetailField
              label={t("post.response.failedCount")}
              value={String(data.failedCount)}
            />
          )}
        </Div>
      )}
    </WidgetShell>
  );
}
