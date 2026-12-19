/**
 * Favorites Batch-Create - Widget
 * Web: favorites JSON input, submit, then the added count and the skill ids
 * that could not be added. CLI/MCP/AI: one summary line plus the failed ids.
 */

"use client";

import { isCliPlatform, Platform } from "next-vibe/platforms/platforms";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { MetricGrid } from "next-vibe/ui/components/metric-grid";
import { Pre } from "next-vibe/ui/components/pre";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { JsonFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/json-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";
import type { FavoritesCreateBatchResponseOutput } from "./definition";

type CreateBatchT = ReturnType<
  typeof useWidgetTranslation<typeof definition.POST>
>;

function summaryText(
  result: FavoritesCreateBatchResponseOutput,
  t: CreateBatchT,
): string {
  const summary = t("post.widget.summary", {
    created: result.created.length,
    failed: result.failed.length,
  });
  return result.failed.length > 0
    ? `${summary}\n${t("post.widget.failed")}: ${result.failed.join(", ")}`
    : summary;
}

export function FavoritesCreateBatchWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const platform = useWidgetPlatform();
  const responseOnly = useWidgetResponseOnly();
  const result = useWidgetValue<typeof definition.POST>();

  if (responseOnly && (isCliPlatform(platform) || platform === Platform.MCP)) {
    return <Pre>{result ? summaryText(result, t) : ""}</Pre>;
  }

  return (
    <WidgetShell>
      <WidgetHeader
        title={t("post.title")}
        subtitle={t("post.description")}
        actions={
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "post.widget.submit" as const }}
          />
        }
      />
      <FormAlertWidget field={{}} />
      {!responseOnly && (
        <JsonFieldWidget
          fieldName="favorites"
          field={field.children.favorites}
        />
      )}
      {result && (
        <>
          <MetricGrid columns={2}>
            <MetricCard
              label={t("post.widget.created")}
              value={result.created.length}
              variant="success"
            />
            <MetricCard
              label={t("post.widget.failed")}
              value={result.failed.length}
              variant={result.failed.length > 0 ? "warning" : "muted"}
            />
          </MetricGrid>
          {result.failed.length > 0 && <Pre>{result.failed.join("\n")}</Pre>}
        </>
      )}
    </WidgetShell>
  );
}
