"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Span } from "next-vibe/ui/components/span";
import {
  useIsMcp,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import type endpoints from "./definition";

export default function ErrorCountsWidget(): JSX.Element | null {
  const value = useWidgetValue<typeof endpoints.GET>();
  const isMcp = useIsMcp();

  if (!value) {
    return null;
  }
  if (isMcp) {
    return (
      <Span>{JSON.stringify({ open: value.open, recent: value.recent })}</Span>
    );
  }
  return <SenseDashboardWidget />;
}
