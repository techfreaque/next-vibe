import { toDayKey, utcDay } from "next-vibe/unified-ui/analytics/window";

export const CHECKOUT_CONVERSION_HOURS = 2;

export const REVENUE_REPORT_ALIAS = "revenue-report" as const;

/** Inclusive UTC calendar days, including the current day. */
export function rollingRevenueDays(
  days: number,
  now = new Date(),
): {
  from: string;
  to: string;
} {
  const today = utcDay(now);
  const from = new Date(today);
  from.setUTCDate(from.getUTCDate() - days + 1);
  return { from: toDayKey(from), to: toDayKey(today) };
}
