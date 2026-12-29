/**
 * Tariffs of the exact OpenRouter hosts a request is pinned to. Each request
 * carries our copy as the most the host may ask, so a host that raised its
 * price refuses us with a 404 until the copy is right again.
 */

import { verifiedModelEndpoints } from "../../ai-stream/providers/openrouter/verified-endpoints";
import type { CatalogPriceChange } from "../model-catalog-scan/schema";
import { ApiProvider } from "../models";
import type { HostTariffUpdate } from "./providers/base";

const RATES = [
  ["input", "inputTokenCost"],
  ["output", "outputTokenCost"],
  ["cached", "cacheReadTokenCost"],
] as const;

/** A rate this many percent off is read wrong, not a price. */
const SUSPECT_PERCENT = 500;

export interface HostTariffChange {
  model: string;
  slug: string;
  rate: (typeof RATES)[number][0];
  field: (typeof RATES)[number][1];
  oldValue: number;
  newValue: number;
  changePercent: number;
  suspect: boolean;
  source: string;
}

export function planHostTariffChanges(
  updates: readonly HostTariffUpdate[],
): HostTariffChange[] {
  return updates.flatMap((update) => {
    const ours = verifiedModelEndpoints(update.model)?.endpoints.find(
      (endpoint) => endpoint.slug === update.slug,
    );
    if (!ours) {
      return [];
    }
    return RATES.flatMap(([rate, field]) => {
      const oldValue = ours[rate];
      const newValue = update[rate];
      if (oldValue === newValue) {
        return [];
      }
      const changePercent =
        oldValue === 0
          ? 100
          : Math.round(((newValue - oldValue) / oldValue) * 10_000) / 100;
      return [
        {
          model: update.model,
          slug: update.slug,
          rate,
          field,
          oldValue,
          newValue,
          changePercent,
          suspect: Math.abs(changePercent) >= SUSPECT_PERCENT,
          source: update.source,
        },
      ];
    });
  });
}

/** Patch the rates in verified-endpoints.ts. Suspect changes are never written. */
export function applyHostTariffChanges(
  content: string,
  changes: readonly HostTariffChange[],
): { content: string; applied: number } {
  let next = content;
  let applied = 0;
  for (const change of changes) {
    const modelAt = next.indexOf(`"${change.model}",`);
    const slugAt = next.indexOf(`slug: "${change.slug}"`, modelAt);
    if (change.suspect || modelAt === -1 || slugAt === -1) {
      continue;
    }
    const end = next.indexOf("}", slugAt);
    const block = next.slice(slugAt, end);
    const patched = block.replace(
      new RegExp(`(\\b${change.rate}: )[\\d.]+`),
      `$1${change.newValue}`,
    );
    if (patched !== block) {
      next = next.slice(0, slugAt) + patched + next.slice(end);
      applied += 1;
    }
  }
  return { content: next, applied };
}

/** The same changes as rows of the catalog scan, each naming its host. */
export function hostTariffCatalogChanges(
  updates: readonly HostTariffUpdate[],
): CatalogPriceChange[] {
  return planHostTariffChanges(updates).map((change) => ({
    modelId: change.model,
    apiProvider: ApiProvider.OPENROUTER,
    providerModel: `${change.model} @ ${change.slug}`,
    field: change.field,
    oldValue: change.oldValue,
    newValue: change.newValue,
    changePercent: change.changePercent,
    suspect: change.suspect,
    source: change.source,
  }));
}
