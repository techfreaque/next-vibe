/**
 * Finance Status Widget (web, CLI, MCP, AI, native)
 * Provider balances and ingest state, margin summary, recent alerts and the
 * threshold editor. One widget, all platforms.
 */

"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { RefreshCw } from "next-vibe/ui/components/icons/RefreshCw";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { useRelatedEntityNavigation } from "next-vibe/unified-ui/_shared/related-entities";
import {
  useWidgetEndpointMutations,
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import { AlertKind } from "@/messenger/alert-cases/enum";
import { OpenAlertCases } from "@/messenger/alert-cases/open-cases";

import { FINANCE_THRESHOLDS_SET_ALIAS } from "../constants";
import type definition from "./definition";

type StatusT = ReturnType<typeof useWidgetTranslation<typeof definition.GET>>;

export function FinanceStatusWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t: StatusT = useWidgetTranslation<typeof definition.GET>();
  const { push: navigate, pop, canGoBack } = useWidgetNavigation();
  const mutations = useWidgetEndpointMutations();
  const response = useWidgetResponse();
  const responseOnly = useWidgetResponseOnly();
  const isInteractive = useWidgetIsInteractive() && !responseOnly;
  const openRelated = useRelatedEntityNavigation();

  const runIngest = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../ingest/definition");
      navigate(def.default.POST, { renderInModal: true });
    })();
  };

  const editThreshold = (
    key: NonNullable<typeof data>["thresholds"][number]["key"],
    value: number,
    enabled: boolean,
    note: string | null,
  ): void => {
    void (async (): Promise<void> => {
      const def = await import("../thresholds/definition");
      navigate(def.default.POST, {
        renderInModal: true,
        popNavigationOnSuccess: 1,
        data: { key, value, enabled, note: note ?? undefined },
      });
    })();
  };

  if (!data) {
    return (
      <WidgetShell>
        <WidgetHeader title={t("status.widget.title")} />
        <FormAlertWidget field={{}} />
        {!response && <LoadingBlock message={t("status.widget.loading")} />}
      </WidgetShell>
    );
  }

  return (
    <WidgetShell className="min-w-0">
      <Div className="flex min-w-0 flex-col gap-5">
        <WidgetHeader
          title={t("status.widget.title")}
          className="flex-wrap"
          backButton={
            isInteractive && canGoBack ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => pop()}
                className="-ml-1"
                aria-label={t("status.widget.back")}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
            ) : undefined
          }
          actions={
            isInteractive && (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => void mutations?.read?.refetch?.()}
                  aria-label={t("status.widget.refresh")}
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
                <Button type="button" size="sm" onClick={runIngest}>
                  {t("status.widget.runIngest")}
                </Button>
              </>
            )
          }
        />
        <FormAlertWidget field={{}} />
        <OpenAlertCases kinds={[AlertKind.PROVIDER, AlertKind.FINANCE]} />
        {isInteractive && (
          <SectionGroup title={t("documents.heading")}>
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  openRelated(() =>
                    import("@/payment/invoice/list/definition").then(
                      (module) => module.default.GET,
                    ),
                  )
                }
              >
                {t("documents.invoices")}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  openRelated(() =>
                    import("@/payment/bill/list/definition").then(
                      (module) => module.default.GET,
                    ),
                  )
                }
              >
                {t("documents.bills")}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  openRelated(() =>
                    import("@/payment/estimate/list/definition").then(
                      (module) => module.default.GET,
                    ),
                  )
                }
              >
                {t("documents.estimates")}
              </Button>
            </Div>
          </SectionGroup>
        )}

        {data.view && (
          <SenseDashboardWidget
            inline
            visibleBlock={({ source }) =>
              source.figure !== "financeQuotas" || data.quotaRoutes.length > 0
            }
            onOpenLink={(link) => {
              if (link.tool !== FINANCE_THRESHOLDS_SET_ALIAS) {
                return false;
              }
              const threshold = data.thresholds.find(
                ({ key }) => key === link.data?.key,
              );
              if (!threshold) {
                return false;
              }
              editThreshold(
                threshold.key,
                threshold.value,
                true,
                threshold.note,
              );
              return true;
            }}
          />
        )}
      </Div>
    </WidgetShell>
  );
}
