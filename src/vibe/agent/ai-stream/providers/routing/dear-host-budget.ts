/**
 * How much of the daily loss on hosts below our margin is left
 * (DEAR_HOST_MAX_LOSS_USD_PER_DAY). The loss is what the usage rows of the UTC
 * day carry above the price shown (`shownPriceCarriedUsd`), whoever used it
 * and whichever path chose the host, so nothing is counted twice or apart.
 */

import "server-only";

import { agentEnv } from "../../../env";
import { ProviderCostsRepository } from "../../provider-costs/repository";

/** An outage asks for every request: one sum serves them all this long. */
const SUM_MAX_AGE_MS = 15_000;

let latest:
  | { day: number; readAt: number; lossUsd: Promise<number> }
  | undefined;

/** Whether a host below our margin may still be asked today. */
export async function dearHostLossLeft(
  maxLossUsd = agentEnv.DEAR_HOST_MAX_LOSS_USD_PER_DAY,
  now = Date.now(),
): Promise<boolean> {
  if (maxLossUsd <= 0) {
    return false;
  }
  const day = Math.floor(now / 86_400_000) * 86_400_000;
  if (latest?.day !== day || now - latest.readAt >= SUM_MAX_AGE_MS) {
    latest = {
      day,
      readAt: now,
      lossUsd: ProviderCostsRepository.shownPriceLossUsd(new Date(day)),
    };
  }
  // Without a sum nobody knows what is left: the host is not asked.
  const lossUsd = await latest.lossUsd.catch(() => Number.POSITIVE_INFINITY);
  return lossUsd < maxLossUsd;
}

export function forgetDearHostLoss(): void {
  latest = undefined;
}
