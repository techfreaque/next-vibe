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

export default function ErrorPartitionWidget(): JSX.Element | null {
  const value = useWidgetValue<typeof endpoints.GET>();
  const t = useWidgetTranslation<typeof endpoints.GET>();
  const isMcp = useIsMcp();

  if (!value) {
    return null;
  }
  if (isMcp) {
    const { partitions, registers, deployedBaseline } = value;
    return (
      <Span>{JSON.stringify({ partitions, registers, deployedBaseline })}</Span>
    );
  }
  return (
    <Div className="flex flex-col gap-4">
      {value.dashboardView && <SenseDashboardWidget inline />}
      <Div className="flex flex-col gap-2">
        <Span className="font-semibold">{t("registers")}</Span>
        {value.registers === null ? (
          <Span>{t("unavailable")}</Span>
        ) : (
          <>
            {value.deployedBaseline ? (
              <Span>
                {t("baseline")} {value.deployedBaseline}
              </Span>
            ) : (
              <Span>{t("declared")}</Span>
            )}
            {value.registers.length === 0 && <Span>{t("empty")}</Span>}
            {value.registers.map((register) => (
              <Div key={register.name} className="flex flex-col gap-1">
                <Span>
                  {t("displayValue", {
                    label: t(register.partition),
                    value: register.name,
                  })}
                </Span>
                <Span className="break-all font-mono">
                  {register.ready.join(", ")}
                </Span>
              </Div>
            ))}
          </>
        )}
      </Div>
    </Div>
  );
}
