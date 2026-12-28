"use client";

import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import {
  useIsMcp,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import type endpoints from "./definition";

const nodeIds = ["s1", "s2"] as const;
const smokeIds = ["s1", "s2", "combined"] as const;

export default function DeployStatusWidget(): JSX.Element | null {
  const value = useWidgetValue<typeof endpoints.GET>();
  const t = useWidgetTranslation<typeof endpoints.GET>();
  const isMcp = useIsMcp();
  if (!value) {
    return null;
  }
  if (isMcp) {
    return <Span>{JSON.stringify(value)}</Span>;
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
        {value.testRun && (
          <Span className="break-all">
            {t("displayValue", {
              label: t("testRun"),
              value: value.testRun.url,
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
      <Div className="flex flex-col gap-2">
        <Span className="font-semibold">{t("nodes")}</Span>
        {nodeIds.map((id) => {
          const node = value.nodes[id];
          return (
            <Div key={id} className="flex flex-col gap-1">
              <Span className="break-all">
                {t("displayValue", {
                  label: t(id),
                  value: node?.revision ?? t("unavailable"),
                })}
              </Span>
              {node && (
                <Span>
                  {t("displayValue", {
                    label: t("pending"),
                    value: node.commitsPending ?? t("unavailable"),
                  })}
                </Span>
              )}
            </Div>
          );
        })}
      </Div>
      <Div className="flex flex-col gap-2">
        <Span className="font-semibold">{t("smoke")}</Span>
        {smokeIds.map((id) => {
          const report = value.smoke[id];
          if (id === "combined" && !report) {
            return null;
          }
          return (
            <Div key={id} className="flex flex-col gap-1">
              <Span>
                {t("displayValue", {
                  label: t(id),
                  value: report
                    ? t(report.ok ? "passed" : "failed")
                    : t("unavailable"),
                })}
              </Span>
              {report && (
                <Span>
                  {t("displayValue", {
                    label: t("checked"),
                    value: report.checkedAt,
                  })}
                </Span>
              )}
            </Div>
          );
        })}
      </Div>
    </Div>
  );
}
