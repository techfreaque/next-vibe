import "server-only";

import type { UsageExecutionLoad } from "next-vibe/agent/usage-meter/policy";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  keepWrite,
  type KeptWrite,
  type KeptWriteResult,
} from "next-vibe/database/kept-writes";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import type {
  UsageAttribution,
  UsageCacheTokens,
  UsageUpstreamCost,
} from "./db";
import {
  currentLedgerUsage,
  type LedgerUsageContext,
  runWithLedgerUsage,
} from "./usage-channel-context";

/**
 * The answer this charge pays for already reached its reader, so the charge
 * must not get lost with a database failure. `id` becomes the ledger's
 * message id and is what makes a second attempt safe.
 */
export interface DeliveredCharge {
  id: string;
  /** An earlier attempt failed and may have committed: look before debiting. */
  attemptedSince?: Date;
  /** Booked after the database came back: the ledger row keeps this date. */
  deliveredAt?: Date;
}

/** A charge older than this is reported, never booked. */
export const KEPT_CHARGE_MAX_AGE_MS = 24 * 60 * 60_000;

/**
 * Everything a debit needs, as it was when the answer was delivered: the
 * wallet owner's ids and what the ledger row itself records. Never any text
 * of the chat.
 */
export interface KeptCharge {
  user: JwtPayloadType;
  locale: CountryLanguage;
  cost: number;
  modelId?: UsageAttribution["modelId"];
  feature?: string;
  upstreamCost?: UsageUpstreamCost;
  apiProvider?: UsageAttribution["apiProvider"];
  tokenUsage?: UsageCacheTokens;
  providerJob?: { providerJobId?: string; providerJobIds?: string[] };
  publicCapReservationId?: string | null;
  holdIds?: readonly string[];
  executionLoad?: UsageExecutionLoad;
  assistantMessageId?: string;
}

interface StoredCharge {
  charge: KeptCharge;
  usage: LedgerUsageContext;
}

// Written by keepCharge below and by nothing else.
const storedCharge = z.custom<StoredCharge>(
  (value) =>
    typeof value === "object" &&
    value !== null &&
    "charge" in value &&
    "usage" in value,
);

export function keepCharge(
  id: string,
  charge: KeptCharge,
  logger: EndpointLogger,
  deliveredAt: Date,
): boolean {
  const stored: StoredCharge = { charge, usage: currentLedgerUsage() };
  return keepWrite(
    "credit-charge",
    id,
    JSON.stringify(stored),
    logger,
    deliveredAt,
  );
}

export async function writeKeptCharge(
  entry: KeptWrite,
  logger: EndpointLogger,
): Promise<KeptWriteResult> {
  const { charge, usage } = storedCharge.parse(entry.payload);
  const { CreditRepository } = await import("./repository");
  const now = new Date();
  // Last month's usage must not draw on this month's free allowance.
  const bookable =
    now.getTime() - entry.at.getTime() <= KEPT_CHARGE_MAX_AGE_MS &&
    now.getMonth() === entry.at.getMonth();
  if (!bookable) {
    return CreditRepository.reportUnbookedCharge(
      { id: entry.id, deliveredAt: entry.at },
      charge,
      logger,
    );
  }
  return runWithLedgerUsage(usage, () =>
    CreditRepository.settleKeptCharge(
      { id: entry.id, attemptedSince: entry.at, deliveredAt: entry.at },
      charge,
      logger,
    ),
  );
}
