import "server-only";

import { and, asc, eq, gte } from "drizzle-orm";
import { envAvailability } from "next-vibe/agent/availability/env-availability";
import { allModelDefinitions } from "next-vibe/agent/models/all-models";
import { isApiProviderAvailable } from "next-vibe/agent/models/models";
import { db } from "next-vibe/database";

import { FINANCE_CONFIG } from "../config";
import { financeProviderSnapshots } from "../db";
import type { FinanceSourceValue } from "../enum";
import { PROVIDER_ADAPTERS } from "../sources/providers";

export interface ProviderMoney {
  balanceUsd: number | null;
  readAt: Date;
  /** Spent in the last 24 hours. Null if no reading knows the spending. */
  daySpendUsd: number | null;
  /** An average day of the week before. Null without enough readings. */
  normalDayUsd: number | null;
}

/** What is left at a provider and how fast it goes, from the stored readings. */
export async function loadProviderMoney(
  provider: typeof FinanceSourceValue,
  now = new Date(),
): Promise<ProviderMoney | null> {
  const { dayMs } = FINANCE_CONFIG;
  const rows = await db
    .select({
      capturedAt: financeProviderSnapshots.capturedAt,
      balanceUsd: financeProviderSnapshots.balanceUsd,
      spendUsd: financeProviderSnapshots.spendUsd,
      elapsedHours: financeProviderSnapshots.elapsedHours,
    })
    .from(financeProviderSnapshots)
    .where(
      and(
        eq(financeProviderSnapshots.provider, provider),
        gte(
          financeProviderSnapshots.bucketAt,
          new Date(now.getTime() - 8 * dayMs),
        ),
      ),
    )
    .orderBy(asc(financeProviderSnapshots.bucketAt));
  const latest = rows.at(-1);
  if (!latest) {
    return null;
  }
  const dayStart = new Date(now.getTime() - dayMs);
  const total = (
    part: typeof rows,
    field: "spendUsd" | "elapsedHours",
  ): number => part.reduce((sum, row) => sum + (row[field] ?? 0), 0);
  const known = rows.filter(({ spendUsd }) => spendUsd !== null);
  const before = known.filter((row) => row.capturedAt < dayStart);
  const today = known.filter((row) => row.capturedAt >= dayStart);
  const hours = total(before, "elapsedHours");
  return {
    balanceUsd: latest.balanceUsd,
    readAt: latest.capturedAt,
    daySpendUsd: today.length > 0 ? total(today, "spendUsd") : null,
    normalDayUsd: hours >= 24 ? (total(before, "spendUsd") / hours) * 24 : null,
  };
}

/** Which models stop without this provider, and how many go elsewhere. */
export function modelsAtProvider(provider: typeof FinanceSourceValue): {
  stop: string[];
  moveCount: number;
} {
  const ids: readonly string[] =
    PROVIDER_ADAPTERS.find(({ source }) => source === provider)?.apiProviders ??
    [];
  const stop = new Set<string>();
  const move = new Set<string>();
  for (const model of allModelDefinitions) {
    if (model.enabled === false && model.enabledWithoutPrice !== true) {
      continue;
    }
    const routes = model.providers.filter(({ apiProvider }) =>
      isApiProviderAvailable(apiProvider, envAvailability),
    );
    if (routes.some(({ apiProvider }) => ids.includes(apiProvider))) {
      (routes.every(({ apiProvider }) => ids.includes(apiProvider))
        ? stop
        : move
      ).add(model.name);
    }
  }
  return { stop: [...stop].toSorted(), moveCount: move.size };
}
