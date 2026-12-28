import type { StatusPillVariant } from "next-vibe/ui/components/status-pill";

import { OpportunityStatus } from "../../enum";

/** Pill tone for an opportunity status. */
export function opportunityTone(status: string): StatusPillVariant {
  return status === OpportunityStatus.WON
    ? "success"
    : status === OpportunityStatus.LOST
      ? "danger"
      : "info";
}
