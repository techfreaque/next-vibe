/**
 * Platform-agnostic value formatting for MetricCard (web, native, CLI).
 */

/** Chevron shown on clickable cards. */
export const METRIC_CHEVRON_GLYPH = "\u203A";

export type MetricCardFormat = "number" | "percentage" | "currency" | "compact";

/** Longest number that fits a half-width card on a phone at the full size. */
const FULL_SIZE_LENGTH = 11;

/** A longer number gets a smaller type on a phone instead of a line break. */
export function isLongMetricValue(formatted: string): boolean {
  return formatted.split(" ").some((part) => part.length > FULL_SIZE_LENGTH);
}

export function formatMetricValue(
  value: string | number | null,
  format?: MetricCardFormat,
  /** Tag for Intl. Pages must pass it: server and browser defaults differ. */
  intlLocale?: string,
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
      return `$${value.toLocaleString(intlLocale)}`;
    case "compact": {
      if (value >= 1_000_000) {
        return `${(value / 1_000_000).toFixed(1)}M`;
      }
      if (value >= 1_000) {
        return `${(value / 1_000).toFixed(1)}K`;
      }
      return value.toLocaleString(intlLocale);
    }
    case "number":
    default:
      return value.toLocaleString(intlLocale);
  }
}
