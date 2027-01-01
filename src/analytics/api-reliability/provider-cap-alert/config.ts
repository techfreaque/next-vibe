/**
 * Daily spend caps set on our own provider API keys (provider dashboards).
 * Keep in sync when a cap changes there: the alert compares today's ledger
 * spend for the provider with this number. Empty means no key has a cap: a
 * real provider spend-cap 429 still opens a case (notifyExhausted).
 */

import type { ApiProvider } from "next-vibe/agent/models/models";

export interface ProviderDailyCap {
  apiProvider: ApiProvider;
  capUsd: number;
}

// NanoGPT's $30/day key cap (hit 2026-12-03) was removed: Max decided on
// 2026-12-06 that the key runs without a daily limit. Never re-add one here
// unless the cap is set on the provider dashboard again.
export const PROVIDER_DAILY_CAPS: readonly ProviderDailyCap[] = [];

/** From here a case warns. At the cap itself it gets worse. */
export const PROVIDER_CAP_WARNING_SHARE = 0.8;
export const PROVIDER_OUTAGE_WINDOW_HOURS = 3;
export const PROVIDER_OUTAGE_WINDOW_MS =
  PROVIDER_OUTAGE_WINDOW_HOURS * 60 * 60_000;
export const PROVIDER_OUTAGE_MIN_SPAN_MS = 60 * 60_000;
export const PROVIDER_OUTAGE_MIN_FAILURES = 3;
