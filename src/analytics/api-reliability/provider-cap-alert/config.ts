/**
 * Daily spend caps set on our own provider API keys (provider dashboards).
 * Keep in sync when a cap changes there: the alert compares today's ledger
 * spend for the provider with this number.
 */

import { ApiProvider } from "next-vibe/agent/models/models";

export interface ProviderDailyCap {
  apiProvider: ApiProvider;
  capUsd: number;
}

export const PROVIDER_DAILY_CAPS: readonly ProviderDailyCap[] = [
  // NanoGPT key cap: blocked models 2026-12-03 17:31-23:59 UTC at $30
  { apiProvider: ApiProvider.NANO_GPT, capUsd: 30 },
];

/** Percent of the cap that triggers a mail; 100 also fires on a cap 429. */
export const PROVIDER_CAP_THRESHOLDS = [80, 100] as const;
export const PROVIDER_CAP_EXHAUSTED_THRESHOLD = 100;
