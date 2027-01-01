import "server-only";

import { and, asc, eq, gte } from "drizzle-orm";
import { envAvailability } from "next-vibe/agent/availability/env-availability";
import { allModelDefinitions } from "next-vibe/agent/models/all-models";
import { isApiProviderAvailable } from "next-vibe/agent/models/models";
import { SearchProvider } from "next-vibe/agent/tools/web-search/enum";
import { resolveSearchProviderChain } from "next-vibe/agent/tools/web-search/provider";
import { db } from "next-vibe/database";

import { FINANCE_CONFIG } from "../config";
import { financeProviderSnapshots } from "../db";
import type { FinanceSourceValue } from "../enum";
import { PROVIDER_ADAPTERS } from "../sources/providers";

/** Amounts are dollars, or credits where a provider shows nothing else. */
export interface ProviderMoney {
  unit: "usd" | "credits";
  balance: number | null;
  readAt: Date;
  /** Used in the last 24 hours. Null if no reading knows it. */
  daySpend: number | null;
  /** An average day of the week before. Null without enough readings. */
  normalDay: number | null;
}

/** A day at the current use, or a normal one if that is more. Null if unknown. */
export function dailyUse(money: ProviderMoney | null): number | null {
  const known = [money?.daySpend, money?.normalDay].filter(
    (value) => typeof value === "number",
  );
  return known.length > 0 ? Math.max(...known) : null;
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
      balanceNative: financeProviderSnapshots.balanceNative,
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
  const unit = latest.balanceUsd === null ? "credits" : "usd";
  const spending = rows.flatMap((row, index) => {
    if (unit === "usd") {
      return row.spendUsd === null
        ? []
        : [
            {
              at: row.capturedAt,
              amount: row.spendUsd,
              hours: row.elapsedHours ?? 0,
            },
          ];
    }
    // The dollar figure of a credit wallet is our estimate. What the wallet
    // lost is measured.
    const earlier = rows[index - 1];
    return earlier &&
      earlier.balanceNative !== null &&
      row.balanceNative !== null
      ? [
          {
            at: row.capturedAt,
            amount: Math.max(0, earlier.balanceNative - row.balanceNative),
            hours:
              (row.capturedAt.getTime() - earlier.capturedAt.getTime()) /
              FINANCE_CONFIG.hourMs,
          },
        ]
      : [];
  });
  const total = (part: typeof spending, field: "amount" | "hours"): number =>
    part.reduce((sum, entry) => sum + entry[field], 0);
  const before = spending.filter(({ at }) => at < dayStart);
  const today = spending.filter(({ at }) => at >= dayStart);
  const hours = total(before, "hours");
  return {
    unit,
    balance: unit === "usd" ? latest.balanceUsd : latest.balanceNative,
    readAt: latest.capturedAt,
    daySpend: today.length > 0 ? total(today, "amount") : null,
    normalDay: hours >= 24 ? (total(before, "amount") / hours) * 24 : null,
  };
}

export interface LowBalanceLimit {
  warning: number;
  critical: number;
  /** False when nobody knows the use, so that a fixed amount has to do. */
  byUse: boolean;
}

/**
 * Below which balance somebody has to pay. A wallet is low by the time it has
 * left, so a cheap provider does not warn a month early and a busy one does
 * not warn hours before its end. Zero use never empties a wallet.
 */
export async function lowBalanceLimit(
  provider: typeof FinanceSourceValue,
  /** In the unit of the wallet, for a provider whose use is unknown. */
  floor: {
    amount: number;
    criticalFraction?: number;
    /** The amount counts, whatever the use is. */
    fixed?: boolean;
  },
  now = new Date(),
): Promise<LowBalanceLimit> {
  const use = floor.fixed
    ? null
    : dailyUse(await loadProviderMoney(provider, now));
  return use === null
    ? {
        warning: floor.amount,
        critical:
          floor.amount *
          (floor.criticalFraction ??
            FINANCE_CONFIG.creditLowBalanceCriticalFraction),
        byUse: false,
      }
    : {
        warning: use * FINANCE_CONFIG.lowBalanceDays,
        critical: use * FINANCE_CONFIG.lowBalanceCriticalDays,
        byUse: true,
      };
}

/**
 * Whether web search goes on without this provider. Null if it is no search
 * engine.
 */
export function searchGoesOn(
  provider: typeof FinanceSourceValue,
): boolean | null {
  const ids: readonly string[] =
    PROVIDER_ADAPTERS.find(({ source }) => source === provider)?.apiProviders ??
    [];
  const engine = Object.entries(SearchProvider).find(([name]) =>
    ids.includes(name.toLowerCase()),
  )?.[1];
  return engine === undefined
    ? null
    : resolveSearchProviderChain().some(({ id }) => id !== engine);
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
