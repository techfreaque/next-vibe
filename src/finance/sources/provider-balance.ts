/**
 * The balance behind one provider key, for the screen that manages the keys.
 * Asks the provider when it has a free balance API. The other wallets are read
 * by the finance ingest, so their last reading is used.
 */
import "server-only";

import { desc, eq } from "drizzle-orm";
import { db } from "next-vibe/database";

import type { EnvKeyName } from "@/generated/env/keys";

import { lowBalanceLimit } from "../alert/state";
import { financeProviderSnapshots } from "../db";
import { FinanceSource, type FinanceSourceValue } from "../enum";
import {
  AUTO_TOP_UP_THRESHOLDS,
  CREDIT_BALANCE_THRESHOLDS,
  type Thresholds,
  USD_BALANCE_FLOOR_SOURCES,
} from "../logic";
import { defaultFinanceDeps, FinanceRepository } from "../repository";
import { PROVIDER_ADAPTERS } from "./providers";

interface BalanceSource {
  source: typeof FinanceSourceValue;
  /** The provider answers a free balance request made with the key itself. */
  live: boolean;
}

const BALANCE_SOURCES: Partial<Record<EnvKeyName, BalanceSource>> = {
  OPENROUTER_API_KEY: { source: FinanceSource.OPENROUTER, live: true },
  NANO_GPT_API_KEY: { source: FinanceSource.NANO_GPT, live: true },
  VENICE_AI_API_KEY: { source: FinanceSource.VENICE, live: true },
  GAB_AI_API_KEY: { source: FinanceSource.GAB, live: true },
  MODELSLAB_API_KEY: { source: FinanceSource.MODELSLAB, live: true },
  AIMLAPI_API_KEY: { source: FinanceSource.AIMLAPI, live: true },
  EDEN_AI_API_KEY: { source: FinanceSource.EDEN_AI, live: true },
  KAGI_API_KEY: { source: FinanceSource.KAGI, live: true },
  OPENUNCENSORED_API_KEY: {
    source: FinanceSource.OPEN_UNCENSORED,
    live: true,
  },
  UNCENSORED_AI_API_KEY: { source: FinanceSource.UNCENSORED_AI, live: false },
  FREEDOMGPT_API_KEY: { source: FinanceSource.FREEDOM_GPT, live: false },
  BRAVE_SEARCH_API_KEY: { source: FinanceSource.BRAVE, live: false },
  MOJEEK_API_KEY: { source: FinanceSource.MOJEEK, live: false },
  YEP_API_KEY: { source: FinanceSource.YEP, live: false },
};

export interface ProviderBalance {
  amount: number;
  unit: "usd" | "credits";
  /** Below this the balance counts as low. */
  lowBelow: number | null;
  readAt: string;
}

export type ProviderKeyReading =
  | { state: "working"; balance: ProviderBalance | null }
  | { state: "rejected" }
  | { state: "unreachable"; detail: string }
  /** This provider has no balance API to ask. */
  | { state: "unmeasured"; balance: ProviderBalance | null };

async function toBalance(
  source: typeof FinanceSourceValue,
  reading: {
    balanceUsd: number | null;
    balanceNative: number | null;
    spendableNative?: number;
    autoTopUp?: { failed: boolean };
  },
  thresholds: Thresholds,
  readAt: Date,
): Promise<ProviderBalance | null> {
  const usdKey =
    source === FinanceSource.UNCENSORED_AI
      ? "uncensoredAiLowBalanceUsd"
      : AUTO_TOP_UP_THRESHOLDS[source]?.floorUsd;
  const key = usdKey ?? CREDIT_BALANCE_THRESHOLDS[source];
  const floorInUsd =
    usdKey !== undefined || USD_BALANCE_FLOOR_SOURCES.has(source);
  const usd = reading.balanceUsd;
  const amount = usd ?? reading.spendableNative ?? reading.balanceNative;
  if (amount === null || !Number.isFinite(amount)) {
    return null;
  }
  const inUsd =
    usd !== null || (floorInUsd && source !== FinanceSource.UNCENSORED_AI);
  return {
    amount,
    unit: inUsd ? "usd" : "credits",
    lowBelow:
      key && inUsd === floorInUsd
        ? (
            await lowBalanceLimit(source, {
              amount: thresholds[key],
              fixed:
                AUTO_TOP_UP_THRESHOLDS[source] !== undefined ||
                reading.autoTopUp?.failed === false,
            })
          ).warning
        : null,
    readAt: readAt.toISOString(),
  };
}

/** `apiKey` may be a key that is not saved yet. */
export async function readProviderKey(
  envKey: EnvKeyName,
  apiKey: string,
  thresholds: Thresholds,
): Promise<ProviderKeyReading> {
  const entry = BALANCE_SOURCES[envKey];
  const adapter = PROVIDER_ADAPTERS.find(
    (candidate) => candidate.source === entry?.source,
  );
  if (!entry || !adapter) {
    return { state: "unmeasured", balance: null };
  }
  if (!entry.live) {
    const [snapshot] = await db
      .select()
      .from(financeProviderSnapshots)
      .where(eq(financeProviderSnapshots.provider, entry.source))
      .orderBy(desc(financeProviderSnapshots.capturedAt))
      .limit(1);
    return {
      state: "unmeasured",
      // Without a balance, some wallets report their call count.
      balance:
        snapshot && snapshot.unit !== "calls"
          ? await toBalance(
              entry.source,
              snapshot,
              thresholds,
              snapshot.capturedAt,
            )
          : null,
    };
  }
  const result = await adapter.fetchBalance(
    defaultFinanceDeps.http,
    apiKey,
    defaultFinanceDeps.usageLedger,
  );
  if (result.status === "ok") {
    return {
      state: "working",
      balance: await toBalance(entry.source, result, thresholds, new Date()),
    };
  }
  return /\bHTTP 40[13]\b/.test(result.reason)
    ? { state: "rejected" }
    : { state: "unreachable", detail: result.reason };
}

export function readBalanceThresholds(): Promise<Thresholds> {
  return FinanceRepository.loadThresholds();
}
