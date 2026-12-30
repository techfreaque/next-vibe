/** Cap each token-priced request at the price the person was shown.
 * Keep the serving cost for reconciliation. */
import {
  calculateCreditCost,
  calculateTokenCostUsd,
  getListedSettlementFactor,
  type ModelOptionBase,
  PRICE_REFERENCE_INPUT_TOKENS,
  PRICE_REFERENCE_OUTPUT_TOKENS,
} from "../../../models/models";
import {
  cashPerTariffUsd,
  paidUsageMargin,
} from "../../../models/pricing/provider-margin";

/** Tokens of one request, the full input with its cached part. */
export interface PricedTokens {
  inputTokens: number;
  outputTokens: number;
  cachedInputTokens: number;
  cacheWriteTokens: number;
  hourWriteTokens?: number;
  requestStartedAt?: number;
  promptCountKnown?: boolean;
  imageOutputTokens?: number;
}

/** Provider USD of these tokens at the route's listed price, no markup. */
export function listedTokenCostUsd(
  route: ModelOptionBase,
  tokens: PricedTokens,
): number {
  return (
    calculateTokenCostUsd(
      route,
      tokens.inputTokens,
      tokens.outputTokens,
      tokens.cachedInputTokens,
      tokens.cacheWriteTokens,
      tokens.imageOutputTokens ?? 0,
      tokens.hourWriteTokens ?? 0,
      tokens.requestStartedAt,
      tokens.promptCountKnown,
    ) * getListedSettlementFactor(route.apiProvider)
  );
}

/** What a request may cost the person, and the provider cost they don't pay. */
export function capAtShownPrice(
  route: Pick<ModelOptionBase, "id" | "creditCost">,
  shown: ModelOptionBase | undefined,
  tokens: PricedTokens | undefined,
  charge: { credits: number; costUsd: number },
): { credits: number; carriedUsd: number } {
  if (
    !shown ||
    shown.id !== route.id ||
    typeof shown.creditCost === "number" ||
    typeof route.creditCost === "number" ||
    charge.credits <= 0 ||
    !tokens ||
    tokens.inputTokens + tokens.outputTokens <= 0
  ) {
    return { credits: charge.credits, carriedUsd: 0 };
  }
  const ceiling = calculateCreditCost(
    shown,
    tokens.inputTokens,
    tokens.outputTokens,
    tokens.cachedInputTokens,
    tokens.cacheWriteTokens,
    tokens.imageOutputTokens,
    tokens.hourWriteTokens,
    tokens.requestStartedAt,
    tokens.promptCountKnown,
  );
  return ceiling < charge.credits
    ? {
        credits: ceiling,
        carriedUsd: charge.costUsd * (1 - ceiling / charge.credits),
      }
    : { credits: charge.credits, carriedUsd: 0 };
}

/** A model's next route, and whether a broken answer goes there first. */
export type NextRoute = ModelOptionBase & {
  /** Too dear at the shown price: the host that broke off is asked first. */
  readonly sameHostFirst?: boolean;
  readonly fallbackRoutes?: readonly NextRoute[];
};

/** Estimate one request before usage arrives, assuming a cold cache. */
export function routingTokens(
  inputTokens = PRICE_REFERENCE_INPUT_TOKENS,
): PricedTokens {
  return {
    inputTokens,
    outputTokens: PRICE_REFERENCE_OUTPUT_TOKENS,
    cachedInputTokens: 0,
    cacheWriteTokens: 0,
    promptCountKnown: true,
  };
}

/** Compare funded request costs using the applicable token tiers. */
export function compareRouteRequestCost(tokens: PricedTokens) {
  return (a: ModelOptionBase, b: ModelOptionBase): number =>
    typeof a.creditCost === "number" || typeof b.creditCost === "number"
      ? Number(typeof b.creditCost === "number") -
        Number(typeof a.creditCost === "number")
      : listedTokenCostUsd(a, tokens) * cashPerTariffUsd(a.apiProvider) -
        listedTokenCostUsd(b, tokens) * cashPerTariffUsd(b.apiProvider);
}

/** Rank routes that can fund the request under the same customer quote first. */
export function compareRouteMargin(
  shown: ModelOptionBase,
  tokens = routingTokens(),
) {
  const funded = new Map<ModelOptionBase, boolean>();
  const keepsMargin = (route: ModelOptionBase): boolean => {
    const cached = funded.get(route);
    if (cached !== undefined) {
      return cached;
    }
    const keeps = keepsMarginAtShownPrice(route, shown, tokens);
    funded.set(route, keeps);
    return keeps;
  };
  return (a: ModelOptionBase, b: ModelOptionBase): number =>
    Number(keepsMargin(b)) - Number(keepsMargin(a));
}

/** Whether the request keeps its net margin under the displayed ceiling. */
export function keepsMarginAtShownPrice(
  next: ModelOptionBase,
  shown: ModelOptionBase,
  tokens = routingTokens(),
): boolean {
  if (
    typeof next.creditCost === "number" ||
    typeof shown.creditCost === "number"
  ) {
    return true;
  }
  const costUsd = listedTokenCostUsd(next, tokens);
  const { credits } = capAtShownPrice(next, shown, tokens, {
    credits: calculateCreditCost(
      next,
      tokens.inputTokens,
      tokens.outputTokens,
      tokens.cachedInputTokens,
      tokens.cacheWriteTokens,
      tokens.imageOutputTokens,
      tokens.hourWriteTokens,
      tokens.requestStartedAt,
      tokens.promptCountKnown,
    ),
    costUsd,
  });
  return paidUsageMargin(next.apiProvider, credits, costUsd).shortfallUsd <= 0;
}
