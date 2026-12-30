"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Upload } from "next-vibe/ui/components/icons/Upload";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { resolveEndpoint } from "next-vibe/unified-ui/hooks/resolve-endpoint";
import type { JSX } from "react";

import type definition from "./definition";

export function LeadsDashboardWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const embedded = interactive && responseOnly;
  const { push } = useWidgetNavigation();
  const open = ({
    alias,
    urlPathParams,
  }: {
    alias: string;
    urlPathParams?: Record<string, string>;
  }): void => {
    void resolveEndpoint(alias)
      .catch(() => null)
      .then((endpoint) => {
        if (endpoint) {
          push(endpoint, { urlPathParams });
        }
        return undefined;
      });
  };

  return (
    <WidgetShell
      layout={embedded ? "compact" : "page"}
      padding={embedded ? "none" : undefined}
    >
      {!embedded && (
        <WidgetHeader
          size="page"
          title={t("get.title")}
          subtitle={t("widget.dashboardContext")}
          actions={
            interactive && (
              <Div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="gap-1.5"
                  onClick={() => open({ alias: "leads_import_POST" })}
                >
                  <Upload className="size-4" />
                  {t("widget.importLeads")}
                </Button>
                <Button
                  type="button"
                  className="gap-1.5"
                  onClick={() => open({ alias: "leads_create_POST" })}
                >
                  <Plus className="size-4" />
                  {t("widget.newLead")}
                </Button>
              </Div>
            )
          }
        />
      )}
      <SenseDashboardWidget
        inline
        visibleBlock={(block) =>
          block.id !== "recentIdentifiedLeads" ||
          (data?.recentLeads.length ?? 0) > 0
        }
      />
      {!embedded && data?.totalLeadsCount === 0 && (
        <EmptyBlock
          title={t("widget.noLeadsYet")}
          message={t("widget.noLeadsHint")}
          action={
            interactive
              ? {
                  label: t("widget.createFirst"),
                  onClick: () => open({ alias: "leads_create_POST" }),
                }
              : undefined
          }
        />
      )}
    </WidgetShell>
  );
}
