/**
 * Net margin per provider (Max 2026-12-06: always >= 30% net profit on every
 * provider). provider-margin.test.ts fails when any provider drops below the
 * target, so a markup, settlement or funding change that breaks the rule
 * cannot ship unnoticed.
 *
 *   revenue per listed tariff USD = settlement x funding x (1 + markup)
 *                                   x net cash per paid credit / credit value
 *   cost per listed tariff USD    = measured wallet cash per tariff USD
 *   net margin                    = 1 - cost / revenue
 *
 * Net cash per paid credit is $0.008909 per $0.01 credit: the 30-day payment
 * mix ending 2026-12-04 after Whop/NOWPayments fees and plan bonus credits
 * (a 10.91% haircut; dbc0fbc033, scratchpad/agy/margin-1205/REPORT.md). The
 * 1.6035x markup is exactly what turns that into 30% at 1:1 provider cost.
 *
 * Wallet evidence comes from finance_provider_snapshots (balance deltas or
 * usage counters on hours without top-ups) against the ledger's recorded
 * upstream/fallback cost for the same hours. Providers without evidence are
 * assumed to debit exactly their tariff times their funding factor.
 */

import {
  CREDIT_VALUE_USD,
  STANDARD_MARKUP_PERCENTAGE,
} from "@/products/constants";

import {
  ApiProvider,
  getProviderFundingFactor,
  getProviderSettlementFactor,
} from "./models";

export const TARGET_NET_MARGIN = 0.3;

/** Net cash per paid credit after payment fees and plan bonus credits (USD). */
export const PAID_NET_CASH_PER_CREDIT_USD = 0.008909;

export interface ProviderWalletEvidence {
  /** Real cash the provider costs per USD of its listed tariff (funding fees included). */
  readonly cashPerTariffUsd: number;
  readonly source: string;
}

export const PROVIDER_WALLET_EVIDENCE: Readonly<
  Partial<Record<ApiProvider, ProviderWalletEvidence>>
> = {
  [ApiProvider.OPENUNCENSORED]: {
    // Ledger recorded tariff x 1.065; the wallet debited 1.120x that.
    cashPerTariffUsd: 1.065 * 1.12,
    source:
      "balance delta $52.06 vs ledger $46.49 at the 1.065 factor, 42 clean hours 2026-12-04 13:00..12-06 13:00 UTC (margin-1205: 1.109x over 27 h)",
  },
  [ApiProvider.OPENROUTER]: {
    cashPerTariffUsd: 1.134,
    source:
      "1.134x funding fee; chat and image usage match the key counter (margin-1205). Moderation-rejected video jobs are billed by OpenRouter but not to users: a per-job leak, not a provider factor",
  },
  [ApiProvider.NANO_GPT]: {
    cashPerTariffUsd: 0.999,
    source:
      "balance delta $28.19 vs ledger $28.21, 43 clean hours 2026-12-04 13:00..12-06 13:00 UTC",
  },
  [ApiProvider.VENICE_AI]: {
    cashPerTariffUsd: 1.0046,
    source:
      "balance delta $19.72 vs ledger $19.63, 30 clean hours 2026-12-04 13:00..12-05 21:00 UTC",
  },
  [ApiProvider.UNCENSORED_AI]: {
    cashPerTariffUsd: 1.019,
    source:
      "usage counter $80.20 vs ledger $78.70, 115 hours 2026-12-01 16:00..12-06 13:00 UTC (48 h: 1.0095x)",
  },
  [ApiProvider.EDEN_AI_TTS]: {
    cashPerTariffUsd: 1,
    source:
      "balance delta $0.88 vs ledger $0.93 (TTS + STT), 48 hours 2026-12-04 13:00..12-06 13:00 UTC",
  },
  [ApiProvider.EDEN_AI_STT]: {
    cashPerTariffUsd: 1,
    source: "shares the Eden AI wallet with TTS (see EDEN_AI_TTS)",
  },
};

/** Revenue (net cash) the platform keeps per USD of listed provider tariff. */
export function revenuePerTariffUsd(apiProvider: ApiProvider): number {
  return (
    (getProviderSettlementFactor(apiProvider) *
      getProviderFundingFactor(apiProvider) *
      (1 + STANDARD_MARKUP_PERCENTAGE) *
      PAID_NET_CASH_PER_CREDIT_USD) /
    CREDIT_VALUE_USD
  );
}

/** Net margin on paid usage served by one provider. */
export function providerNetMargin(apiProvider: ApiProvider): number {
  const cost =
    PROVIDER_WALLET_EVIDENCE[apiProvider]?.cashPerTariffUsd ??
    getProviderFundingFactor(apiProvider);
  return 1 - cost / revenuePerTariffUsd(apiProvider);
}

/** Every provider whose net margin is below TARGET_NET_MARGIN. */
export function providersBelowMarginTarget(): Array<{
  apiProvider: ApiProvider;
  netMargin: number;
}> {
  return Object.values(ApiProvider)
    .map((apiProvider) => ({
      apiProvider,
      netMargin: providerNetMargin(apiProvider),
    }))
    .filter(({ netMargin }) => netMargin < TARGET_NET_MARGIN);
}
