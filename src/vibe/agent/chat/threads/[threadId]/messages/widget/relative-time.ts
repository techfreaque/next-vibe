import { scopedTranslation as chatScopedTranslation } from "next-vibe/agent/chat/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

/**
 * Format timestamp as relative time (e.g., "5m ago", "2h ago")
 *
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Formatted relative time string
 */
export function formatRelativeTime(
  timestamp: number,
  locale: CountryLanguage,
): string {
  const { t } = chatScopedTranslation.scopedT(locale);
  const now = Date.now();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (days > 0) {
    return t("timestamp.daysAgo", { count: days });
  }
  if (hours > 0) {
    return t("timestamp.hoursAgo", { count: hours });
  }
  if (minutes > 0) {
    return t("timestamp.minutesAgo", { count: minutes });
  }
  return t("timestamp.justNow");
}
