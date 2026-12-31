"use client";

import { useWidgetNavigation } from "next-vibe/unified-ui/_shared/use-widget-context";

import type { PlanBlocker } from "./blockers";
import type { PlanRowOut } from "./endpoint-basics";

/** Opens the form or record where someone removes what blocks a bill. */
export function useSolveBlocker(): (
  blocker: PlanBlocker,
  bill: Pick<PlanRowOut, "billId" | "vendorId">,
) => void {
  const { push } = useWidgetNavigation();
  return (blocker, { billId, vendorId }) => {
    if (blocker === "noIban" && vendorId) {
      void import("@/contacts/partner/[partnerId]/update/definition").then(
        ({ default: supplier }) =>
          push(supplier.PATCH, {
            urlPathParams: { partnerId: vendorId },
            popNavigationOnSuccess: 1,
          }),
      );
      return;
    }
    if (blocker === "held") {
      void import("../schedule/definition").then(({ default: schedule }) =>
        push(schedule.POST, { data: { billId }, popNavigationOnSuccess: 1 }),
      );
      return;
    }
    void import("../../[billId]/get/definition").then(({ default: bill }) =>
      push(bill.GET, { urlPathParams: { billId } }),
    );
  };
}
