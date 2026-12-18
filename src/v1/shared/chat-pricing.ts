import { customerTariffRoute } from "next-vibe/agent/ai-stream/models";
import {
  type ApiProvider,
  listedTokenRateToCredits,
  type PricedRoute,
} from "next-vibe/agent/models/models";
import {
  type TieredTokenRates,
  type TokenRates,
  tokenTariffs,
} from "next-vibe/agent/models/token-tariffs";

type CreditRates = Record<
  `${"input" | "output" | "cache_read" | "cache_write" | "cache_write_1h"}_credits_per_million_tokens`,
  number | null
>;
type CreditTier = CreditRates &
  ({ min_prompt_tokens: number } | { utc_start: number; utc_end: number });

function rate(usd: number | undefined, route: PricedRoute): number | null {
  return usd === undefined ? null : listedTokenRateToCredits(usd, route);
}

/** Customer credits per million at the base context tier, before per-request rounding. */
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
): CreditRates & { tiers?: CreditTier[] } {
  // A route that serves first at a sibling's price (servesFirstPricedAs)
  // publishes the tariff the caller is billed, as TokenAccumulator charges it.
  const customerRoute =
    model.id !== undefined && model.providerModel !== undefined
      ? customerTariffRoute({
          id: model.id,
          apiProvider: model.apiProvider,
          providerModel: model.providerModel,
        })
      : null;
  if (customerRoute) {
    return chatTokenPricing(customerRoute);
  }
  const tiers = tokenTariffs(model);
  const route = {
    apiProvider: model.apiProvider,
    providerModel: model.providerModel,
  };
  return {
    ...creditRates(model, route),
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
