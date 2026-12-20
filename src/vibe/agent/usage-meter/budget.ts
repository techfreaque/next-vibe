import { CREDIT_VALUE_USD } from "@/products/constants";

import type { UsageMeterEntry } from "./schema";

/** Credits a metered step counts against a run's credit cap: the higher of
 * retail value and cash cost, so a cap covers API charges above the tariff.
 * Own-subscription usage (cash basis "subscription") counts 0: its limit is
 * the per-source pacing policy (window pace, overrides, owner reserve), never
 * a credit cap derived from list value. Counting list value there stopped
 * every coding-agent turn on the owner's subscriptions with budget_exceeded
 * (2026-12-20, d8bb14a4db). */
export function meteredBudgetCredits(
  measurement: Pick<UsageMeterEntry, "cashCost" | "listValue">,
  quotedCredits: number,
): number {
  const { cashCost, listValue } = measurement;
  if (cashCost.basis === "subscription") {
    return 0;
  }
  const cashUsd =
    cashCost.basis === "mixed"
      ? cashCost.reportedUsd + cashCost.estimatedUsd
      : cashCost.basis === "unavailable"
        ? undefined
        : cashCost.usd;
  const listedUsd =
    listValue.basis === "unavailable" ? undefined : listValue.usd;
  if (listedUsd === undefined && (cashUsd === undefined || cashUsd === 0)) {
    return quotedCredits;
  }
  return Math.max(cashUsd ?? 0, listedUsd ?? 0) / CREDIT_VALUE_USD;
}

/** Settled spend used by run limits. Wallet accounting uses its own counter. */
export function settledBudgetCredits(writer: {
  totalCreditsDeducted: number;
  totalCreditsMetered?: number;
}): number {
  return writer.totalCreditsDeducted + (writer.totalCreditsMetered ?? 0);
}
