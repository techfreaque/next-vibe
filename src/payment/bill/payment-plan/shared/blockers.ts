/**
 * What keeps a planned bill out of a payment run. One rule for the server
 * that creates the run and for every screen that says why. Client-safe.
 */

import { PlanStatus } from "../enum";
import type { PlanRowOut } from "./endpoint-basics";

export const PLAN_BLOCKERS = [
  "alreadyPaid",
  "held",
  "notApproved",
  "noIban",
] as const;
export type PlanBlocker = (typeof PLAN_BLOCKERS)[number];

export const PLAN_BLOCKER_KEYS = {
  alreadyPaid: "release.reasons.alreadyPaid",
  held: "release.reasons.held",
  notApproved: "release.reasons.notApproved",
  noIban: "release.reasons.noIban",
} as const satisfies Record<PlanBlocker, string>;

/** The reasons in the order someone has to solve them; empty means payable. */
export function planBlockers(
  row: Pick<PlanRowOut, "status" | "approved" | "hasIban">,
): PlanBlocker[] {
  if (row.status === PlanStatus.IN_BATCH) {
    return [];
  }
  if (row.status === PlanStatus.AWAITING_BANK) {
    return ["alreadyPaid"];
  }
  return PLAN_BLOCKERS.filter(
    (blocker) =>
      ({
        alreadyPaid: false,
        held: row.status === PlanStatus.HELD,
        notApproved: !row.approved,
        noIban: !row.hasIban,
      })[blocker],
  );
}

/** A bill the form can pay: a missing bank account can be entered there. */
export function canGoIntoRun(
  row: Pick<PlanRowOut, "status" | "approved" | "hasIban">,
): boolean {
  return (
    row.status !== PlanStatus.IN_BATCH &&
    planBlockers(row).every((blocker) => blocker === "noIban")
  );
}
