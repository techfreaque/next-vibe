import { Text } from "ink";
import type { JSX } from "react";

import { formatMetricValue } from "../../../unified-ui/_shared/metric-value";
import { useIsMcp } from "../../../unified-ui/_shared/use-widget-context";
import type {
  MetricCardProps,
  MetricCardTrend,
  MetricCardVariant,
} from "../../web/components/metric-card";

export type {
  MetricCardDelta,
  MetricCardFormat,
  MetricCardProps,
  MetricCardTrend,
  MetricCardVariant,
} from "../../web/components/metric-card";

const VARIANT_COLOR: Record<MetricCardVariant, string | undefined> = {
  default: undefined,
  success: "green",
  warning: "yellow",
  danger: "red",
  info: "blue",
  muted: undefined,
  violet: "magenta",
};

const TREND_SYMBOL: Record<MetricCardTrend, string> = {
  up: "▲",
  down: "▼",
  neutral: "●",
};

const DELTA_COLOR = {
  positive: "green",
  negative: "red",
  neutral: undefined,
} as const;

function pad(value: string, width: number, end = false): string {
  if (value.length >= width) {
    return value;
  }
  return end ? value.padStart(width) : value.padEnd(width);
}

/** One aligned line per KPI: label, value, change, hint, drill-down alias. */
export function MetricCard({
  label,
  value,
  description,
  variant = "default",
  trend,
  trendValue,
  delta,
  format,
  loading = false,
  footer,
  drillHint,
}: MetricCardProps): JSX.Element {
  const isMcp = useIsMcp();
  const formatted = loading ? "..." : formatMetricValue(value, format);
  const trendText = trend
    ? `${TREND_SYMBOL[trend]}${trendValue ? ` ${trendValue}` : ""}`
    : "";
  const deltaText = delta
    ? [delta.label, delta.note].filter(Boolean).join(" ")
    : "";

  if (isMcp) {
    return (
      <Text>
        {label}: {formatted}
        {trendText ? ` (${trendText})` : ""}
        {deltaText ? ` (${deltaText})` : ""}
        {description ? ` - ${description}` : ""}
        {drillHint ? ` (-> ${drillHint})` : ""}
      </Text>
    );
  }

  const dim = variant === "muted" || value === null;
  return (
    <Text>
      <Text dimColor>{pad(label, 24)}</Text>
      <Text bold={!dim} dimColor={dim} color={VARIANT_COLOR[variant]}>
        {pad(formatted, 12, true)}
      </Text>
      {trendText ? (
        <Text
          color={
            trend === "up" ? "green" : trend === "down" ? "red" : undefined
          }
        >{`  ${trendText}`}</Text>
      ) : null}
      {deltaText && delta ? (
        <Text color={DELTA_COLOR[delta.tone]}>{`  ${deltaText}`}</Text>
      ) : null}
      {footer ? <Text>{"  "}</Text> : null}
      {footer ?? null}
      {description ? <Text dimColor>{`  · ${description}`}</Text> : null}
      {drillHint ? <Text color="cyan">{`  -> ${drillHint}`}</Text> : null}
    </Text>
  );
}
MetricCard.displayName = "MetricCard";
