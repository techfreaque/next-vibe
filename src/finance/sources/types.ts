/**
 * Finance source result types (client+server safe, no imports with side effects).
 */

import type { FinanceSourceValue, RevenueEventKindValue } from "../enum";

export type SourceOutcome =
  | { status: "ok"; note: string | null }
  | { status: "skipped"; reason: string }
  | { status: "failed"; reason: string };

export interface ProviderReadingOk {
  status: "ok";
  /** Remaining balance in USD, null when the provider reports other units */
  balanceUsd: number | null;
  balanceNative: number | null;
  /**
   * Part of balanceNative the monitored API key can actually spend, when that
   * is less than the account total (e.g. unassigned wallet credits). Low-balance
   * floors judge this figure instead of balanceNative.
   */
  spendableNative?: number;
  unit: string;
  /** Provider-reported cumulative spend in USD, when it has one */
  cumulativeUsageUsd: number | null;
  /** Provider-reported spend for the last completed UTC day, in native credits. */
  previousDaySpendNative?: number;
  autoTopUp?: { triggerUsd: number; failed: boolean };
  /** How the figure was obtained when it is not a plain provider balance. */
  note?: string;
}

export type ProviderResult =
  | ProviderReadingOk
  | { status: "skipped"; reason: string }
  | { status: "failed"; reason: string };

export interface RevenueEventInput {
  source: typeof FinanceSourceValue;
  kind: typeof RevenueEventKindValue;
  externalId: string;
  amountUsd: number;
  feeUsd: number;
  currency: string;
  occurredAt: Date;
}
