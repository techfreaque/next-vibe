import type { TimeRange } from "next-vibe/dataflow/shared/fields";

import { FINANCE_CONFIG } from "../config";
import { startOfUtcDay } from "../logic";

export function financeStatusRange(
  now: Date,
  requested?: TimeRange,
): TimeRange {
  const today = startOfUtcDay(now);
  return {
    from:
      requested?.from ?? new Date(today.getTime() - 6 * FINANCE_CONFIG.dayMs),
    to: requested?.to && requested.to < now ? requested.to : now,
  };
}
