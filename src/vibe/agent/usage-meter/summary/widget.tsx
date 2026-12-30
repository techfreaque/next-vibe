"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Span } from "next-vibe/ui/components/span";
import {
  useIsMcp,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import type definition from "./definition";

export function AgentUsageSummaryWidget(): JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const isMcp = useIsMcp();
  if (isMcp && value) {
    return <Span>{JSON.stringify({ sources: value.sources })}</Span>;
  }
  return <SenseDashboardWidget />;
}

AgentUsageSummaryWidget.cliWidget = true;
