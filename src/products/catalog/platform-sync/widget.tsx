/**
 * Platform catalog sync - Widget
 * Web: run button and counts. CLI/MCP: one summary line.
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
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function PlatformCatalogSyncWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const platform = useWidgetPlatform();
  const responseOnly = useWidgetResponseOnly();
  const result = useWidgetValue<typeof definition.POST>();

  if (responseOnly && (isCliPlatform(platform) || platform === Platform.MCP)) {
    return (
      <Pre>
        {result
          ? t("post.widget.summary", {
              companies: result.companies,
              created: result.created,
              updated: result.updated,
              prices: result.prices,
              deactivated: result.deactivated,
            })
          : ""}
      </Pre>
    );
  }

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("post.title")}
        subtitle={t("post.widget.hint")}
        actions={
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "post.widget.submit" as const }}
          />
        }
      />
      <FormAlertWidget field={{}} />
      {result && (
        <MetricGrid columns={4}>
          <MetricCard
            label={t("post.response.created")}
            value={result.created}
            variant="success"
          />
          <MetricCard
            label={t("post.response.updated")}
            value={result.updated}
            variant="info"
          />
          <MetricCard
            label={t("post.response.prices")}
            value={result.prices}
            variant="muted"
          />
          <MetricCard
            label={t("post.response.deactivated")}
            value={result.deactivated}
            variant="muted"
          />
        </MetricGrid>
      )}
    </WidgetShell>
  );
}
