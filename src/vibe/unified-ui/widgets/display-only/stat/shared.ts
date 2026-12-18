/**
 * Stat Widget Logic
 * Shared data extraction and processing for STAT widget
 * Used by both React and CLI implementations
 */

import { stableIntlLocale } from "../../../../core/i18n/core/language-utils";
import type { StatFormat } from "./types";

/**
 * Format stat value based on format type and locale
 * Provides consistent number formatting across platforms
 *
 * @param value - Numeric value to format
 * @param format - Format type (number, percentage, currency, compact)
 * @param locale - Locale string for formatting
 * @returns Formatted string representation
 */
export function formatStatValue(
  value: number,
  format: StatFormat | undefined,
  locale: string,
): string {
  if (format === "percentage") {
    // Assume value is 0-1 range, convert to percentage
    return new Intl.NumberFormat(stableIntlLocale(locale), {
      style: "percent",
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }).format(value);
  }

  if (format === "currency") {
    return new Intl.NumberFormat(stableIntlLocale(locale), {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  }

  if (format === "compact") {
    return new Intl.NumberFormat(stableIntlLocale(locale), {
      notation: "compact",
      compactDisplay: "short",
    }).format(value);
  }

  // Default number formatting with locale
  return new Intl.NumberFormat(stableIntlLocale(locale), {
    maximumFractionDigits: 2,
  }).format(value);
}
