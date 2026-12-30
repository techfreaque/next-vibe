"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import {
  useIsMcp,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import type endpoints from "./definition";

export default function DeployStatusWidget(): JSX.Element | null {
  const value = useWidgetValue<typeof endpoints.GET>();
  const t = useWidgetTranslation<typeof endpoints.GET>();
  const isMcp = useIsMcp();
  if (!value) {
    return null;
  }
  if (isMcp) {
    const { head, nodes, activity, smoke } = value;
    return <Span>{JSON.stringify({ head, nodes, activity, smoke })}</Span>;
  }
  return (
    <Div className="flex flex-col gap-4">
      <Div className="flex flex-col gap-1">
        <Span className="font-semibold">{t("activity")}</Span>
        <Span>
          {t(
            value.activity.stage === "smoke"
              ? "smokeRunning"
              : value.activity.stage === "tests"
                ? "testsRunning"
                : value.activity.stage,
          )}
        </Span>
        {value.activity.target && (
          <Span className="break-all">
            {t("displayValue", {
              label: t("target"),
              value: value.activity.target,
            })}
          </Span>
        )}
        <Span className="break-all">
          {t("displayValue", {
            label: t("head"),
            value: value.head ?? t("unavailable"),
          })}
        </Span>
      </Div>
      {value.dashboardView && <SenseDashboardWidget inline />}
    </Div>
  );
}
