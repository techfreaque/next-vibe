import { CREDIT_VALUE_USD } from "@/products/constants";

import type { UsageMeterEntry } from "./schema";

/** Account for provider cash spend or a remote wallet's actual debit.
 * The owner's subscriptions use the per-source pacing policy. */
export function meteredBudgetCredits(
  measurement: Pick<UsageMeterEntry, "source" | "cashCost">,
): number {
  const { source, cashCost } = measurement;
  if (source.kind === "subscription" || cashCost.basis === "subscription") {
    return 0;
  }
  if (cashCost.basis === "remote-wallet") {
    return cashCost.credits;
  }
  if (cashCost.basis === "unavailable") {
    return 0;
  }
  const cashUsd =
    cashCost.basis === "mixed"
      ? cashCost.reportedUsd + cashCost.estimatedUsd
      : cashCost.usd;
  return cashUsd / CREDIT_VALUE_USD;
}

/** Settled spend used by run limits. Wallet accounting uses its own counter. */
export function settledBudgetCredits(writer: {
  totalCreditsDeducted: number;
  totalCreditsMetered?: number;
}): number {
  return writer.totalCreditsDeducted + (writer.totalCreditsMetered ?? 0);
}
