import { CREDIT_VALUE_USD } from "@/products/constants";

import type { UsageMeterEntry } from "./schema";

/** Use the higher of retail value and cash cost so a cap covers both API
 * charges above the tariff and usage paid through a subscription. */
export function meteredBudgetCredits(
  measurement: Pick<UsageMeterEntry, "cashCost" | "listValue">,
  quotedCredits: number,
): number {
  const { cashCost, listValue } = measurement;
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
