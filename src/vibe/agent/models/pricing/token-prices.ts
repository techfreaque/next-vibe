/**
 * Credits per million tokens of a chat model: the one source for every place
 * that names them. The listed price, unless the ledger shows that it is not
 * what people pay: a host bills less than it lists, or a model has several
 * hosts and each request goes to the cheapest one for its length. Then the
 * rates that explain the real charges (credits/paid-rates.ts).
 *
 * For display only. What a charge may cost at most stays the listed price
 * (ai-stream/providers/routing/shown-price.ts).
 */

import { listedTokenRateToCredits, type RetailPriceRoute } from "../models";
import type { PageAnswers } from "./answer-price";
import { activeTokenRates, type TieredTokenRates } from "./token-tariffs";

/** Credits per million tokens. */
export interface TokenPrices {
  read: number;
  /** Text the model has read before; absent where the host names no price. */
  again?: number;
  store?: number;
  storeHour?: number;
  write: number;
}

export type PaidTokenPrices = Omit<TokenPrices, "storeHour">;

export function listedTokenPrices(
  route: TieredTokenRates & RetailPriceRoute,
  /** Picks the step of a price list that depends on length. */
  promptTokens?: number,
): TokenPrices {
  const rates =
    promptTokens === undefined ? route : activeTokenRates(route, promptTokens);
  const credits = (usd: number | undefined): number | undefined =>
    usd === undefined ? undefined : listedTokenRateToCredits(usd, route);
  return {
    read: credits(rates.inputTokenCost) ?? 0,
    again: credits(rates.cacheReadTokenCost),
    store: credits(rates.cacheWriteTokenCost),
    storeHour: credits(rates.cacheWrite1hTokenCost),
    write: credits(rates.outputTokenCost) ?? 0,
  };
}

/** What people pay, where the listed price of the model does not say it. */
export function paidPrices(
  id: string | undefined,
  measured: PageAnswers,
): PaidTokenPrices | undefined {
  return id === undefined ? undefined : measured?.tokenPrices?.[id];
}

export function tokenPrices(
  route: TieredTokenRates & RetailPriceRoute & { id?: string },
  measured: PageAnswers,
  promptTokens?: number,
): TokenPrices {
  return {
    ...listedTokenPrices(route, promptTokens),
    ...paidPrices(route.id, measured),
  };
}
