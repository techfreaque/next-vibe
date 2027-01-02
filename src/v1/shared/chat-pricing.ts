import {
  type ApiProvider,
  listedTokenRateToCredits,
  type PricedRoute,
} from "next-vibe/agent/models/models";
import type { PageAnswers } from "next-vibe/agent/models/pricing/answer-price";
import { paidPrices } from "next-vibe/agent/models/pricing/token-prices";
import {
  type TieredTokenRates,
  type TokenRates,
  tokenTariffs,
} from "next-vibe/agent/models/pricing/token-tariffs";

type CreditRates = Record<
  `${"input" | "output" | "cache_read" | "cache_write" | "cache_write_1h"}_credits_per_million_tokens`,
  number | null
>;
type CreditTier = CreditRates &
  ({ min_prompt_tokens: number } | { utc_start: number; utc_end: number });

function rate(usd: number | undefined, route: PricedRoute): number | null {
  return usd === undefined ? null : listedTokenRateToCredits(usd, route);
}

/** Customer credits per million at the base context tier. */
function creditRates(model: TokenRates, route: PricedRoute): CreditRates {
  return {
    input_credits_per_million_tokens: rate(model.inputTokenCost, route),
    output_credits_per_million_tokens: rate(model.outputTokenCost, route),
    cache_read_credits_per_million_tokens: rate(
      model.cacheReadTokenCost,
      route,
    ),
    cache_write_credits_per_million_tokens: rate(
      model.cacheWriteTokenCost,
      route,
    ),
    cache_write_1h_credits_per_million_tokens: rate(
      model.cacheWrite1hTokenCost,
      route,
    ),
  };
}

export function chatTokenPricing(
  model: TieredTokenRates & {
    id?: string;
    apiProvider: ApiProvider;
    providerModel?: string;
  },
  measured: PageAnswers,
): CreditRates & { tiers?: CreditTier[] } {
  const tiers = tokenTariffs(model);
  const route = {
    apiProvider: model.apiProvider,
    providerModel: model.providerModel,
  };
  const paid = paidPrices(model.id, measured);
  return {
    ...creditRates(model, route),
    ...(paid && {
      input_credits_per_million_tokens: paid.read,
      output_credits_per_million_tokens: paid.write,
      cache_read_credits_per_million_tokens: paid.again ?? null,
      cache_write_credits_per_million_tokens: paid.store ?? null,
    }),
    ...(tiers.length
      ? {
          tiers: tiers.map((tier) => ({
            ...("minPromptTokens" in tier
              ? { min_prompt_tokens: tier.minPromptTokens }
              : { utc_start: tier.utcStart, utc_end: tier.utcEnd }),
            ...creditRates(tier, route),
          })),
        }
      : {}),
  };
}
