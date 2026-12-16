"use client";

import { MetricCard } from "next-vibe/ui/components/metric-card";
import { MetricGrid } from "next-vibe/ui/components/metric-grid";
import { Span } from "next-vibe/ui/components/span";
import {
  useIsMcp,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import type endpoints from "./definition";

export default function ErrorCountsWidget(): JSX.Element | null {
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
    <MetricGrid columns={2}>
      <MetricCard label={t("open")} value={value.open} />
      <MetricCard label={t("recent")} value={value.recent} />
    </MetricGrid>
  );
}
