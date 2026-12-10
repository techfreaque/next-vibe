/**
 * Platform-agnostic value formatting for MetricCard (web, native, CLI).
 */

/** Chevron shown on clickable cards. */
export const METRIC_CHEVRON_GLYPH = "\u203A";

export type MetricCardFormat = "number" | "percentage" | "currency" | "compact";

export function formatMetricValue(
  value: string | number | null,
  format?: MetricCardFormat,
): string {
  if (value === null) {
    return "-";
  }
  if (typeof value === "string") {
    return value;
  }

  switch (format) {
    case "percentage":
      return `${value}%`;
    case "currency":
      return `$${value.toLocaleString()}`;
    case "compact": {
      if (value >= 1_000_000) {
        return `${(value / 1_000_000).toFixed(1)}M`;
      }
      if (value >= 1_000) {
        return `${(value / 1_000).toFixed(1)}K`;
      }
      return value.toLocaleString();
    }
    case "number":
    default:
      return value.toLocaleString();
  }
}
