/** Cap a substituted token-priced route or host at the original tariff.
 * Keep the serving cost for reconciliation. */
import {
  ApiProvider,
  calculateCreditCost,
  calculateTokenCostUsd,
  getListedSettlementFactor,
  type ModelOptionBase,
} from "../../../models/models";
import {
  differentUpstreamHosts,
  getOpenRouterTariffHost,
} from "../openrouter/routing";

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
  route: Pick<
    ModelOptionBase,
    "id" | "creditCost" | "apiProvider" | "providerModel"
  >,
  shown: ModelOptionBase | undefined,
  tokens: PricedTokens | undefined,
  charge: {
    credits: number;
    costUsd: number;
    servingHost?: string | null;
    switchedHost?: boolean;
  },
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
  const switchedRoute =
    route.apiProvider !== shown.apiProvider ||
    route.providerModel !== shown.providerModel;
  const switchedFromOpenRouterTariffHost =
    shown.apiProvider === ApiProvider.OPENROUTER &&
    differentUpstreamHosts(
      getOpenRouterTariffHost(shown.providerModel),
      charge.servingHost,
    );
  if (
    !switchedRoute &&
    !charge.switchedHost &&
    !switchedFromOpenRouterTariffHost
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
