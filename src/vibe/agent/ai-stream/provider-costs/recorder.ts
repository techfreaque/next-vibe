/**
 * Persists OpenRouter generation attempts (provider_generation_attempts).
 * Called from the fetch layer; never blocks or fails the request.
 */

import "server-only";

import { and, eq, isNull, sql } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db, trackPendingDbWork } from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import {
  keepWrite,
  type KeptWrite,
  type KeptWriteResult,
} from "next-vibe/database/kept-writes";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { ApiProvider } from "../../models/models";
import {
  type GenerationAttemptRecord,
  type GenerationAttemptRecorder,
  OpenRouterGenerationAttempts,
} from "../providers/openrouter/generation-attempts";
import {
  PROVIDER_ATTEMPT_JITTER_MS,
  PROVIDER_ATTEMPT_SETTLE_DELAY_MS,
} from "./constants";
import {
  type NewProviderGenerationAttempt,
  providerGenerationAttempts,
} from "./db";

/** First time the task may look at an attempt: settle delay + jitter. */
export function firstLookupAt(
  from: Date,
  random: () => number = Math.random,
): Date {
  return new Date(
    from.getTime() +
      PROVIDER_ATTEMPT_SETTLE_DELAY_MS +
      Math.floor(random() * PROVIDER_ATTEMPT_JITTER_MS),
  );
}

/** The row an attempt record maps to. */
export function attemptRow(
  record: Readonly<GenerationAttemptRecord>,
  random: () => number = Math.random,
  absorptionReason?: NewProviderGenerationAttempt["absorptionReason"],
): NewProviderGenerationAttempt & { id: string } {
  const costKnown = record.reportedCostUsd !== null;
  return {
    id: record.id,
    apiProvider: ApiProvider.OPENROUTER,
    generationId: record.generationId,
    modelId: record.modelId,
    providerModel: record.providerModel,
    upstreamProvider: record.upstreamProvider,
    threadId: record.threadId,
    messageId: record.messageId,
    attempt: record.attempt,
    httpStatus: record.httpStatus,
    endedBy: record.endedBy,
    finishReason: record.finishReason,
    reportedCostUsd: record.reportedCostUsd,
    providerCostUsd: record.reportedCostUsd,
    costSource: costKnown ? "stream-usage" : null,
    absorptionReason,
    ledgered: absorptionReason ? false : null,
    // Without an id there is nothing to look up or to match in the ledger.
    lookupState: record.generationId ? "pending" : "no-id",
    lastLookupFailure: record.generationId
      ? undefined
      : record.receiptUnavailableReason,
    settledAt: record.generationId || !record.endedAt ? null : record.endedAt,
    nextLookupAt: firstLookupAt(record.endedAt ?? record.startedAt, random),
    startedAt: record.startedAt,
    endedAt: record.endedAt,
  };
}

type AttemptRow = NewProviderGenerationAttempt & { id: string };

async function upsertAttempt(
  row: AttemptRow,
  /** A kept row never overwrites one whose end or id was already written. */
  keptEarlier = false,
): Promise<void> {
  const nanoGptProvider: string = ApiProvider.NANO_GPT;
  if (row.apiProvider === nanoGptProvider) {
    const insert = db.insert(providerGenerationAttempts).values(row);
    if (!row.endedBy) {
      await insert.onConflictDoNothing({
        target: providerGenerationAttempts.id,
      });
      return;
    }
    const refund = row.costSource === "provider-refund";
    await insert.onConflictDoUpdate({
      target: providerGenerationAttempts.id,
      set: {
        endedBy: row.endedBy,
        finishReason: row.finishReason,
        endedAt: sql`coalesce(${providerGenerationAttempts.endedAt}, excluded.ended_at)`,
        // A refund records net cost. A supplier lookup reports the gross charge.
        ...(refund
          ? {
              providerCostUsd: row.providerCostUsd,
              costSource: row.costSource,
              ledgered: row.ledgered,
              lookupState: row.lookupState,
              lastLookupFailure: row.lastLookupFailure,
              settledAt: row.settledAt,
            }
          : row.reportedCostUsd === undefined
            ? {}
            : {
                reportedCostUsd: row.reportedCostUsd,
                providerCostUsd: sql`coalesce(${providerGenerationAttempts.providerCostUsd}, excluded.provider_cost_usd)`,
                costSource: sql`coalesce(${providerGenerationAttempts.costSource}, excluded.cost_source)`,
              }),
      },
      setWhere: sql`${providerGenerationAttempts.costSource} is distinct from 'provider-refund'
        and (${!keptEarlier || refund} or ${providerGenerationAttempts.endedBy} is null)`,
    });
    return;
  }
  const receiptSettled = sql`${providerGenerationAttempts.lookupState} = 'settled' and ${providerGenerationAttempts.costSource} = 'generation-lookup'`;
  await db
    .insert(providerGenerationAttempts)
    .values(row)
    .onConflictDoUpdate({
      target: providerGenerationAttempts.id,
      set: {
        generationId: row.generationId,
        upstreamProvider: row.upstreamProvider,
        endedBy: row.endedBy,
        finishReason: row.finishReason,
        reportedCostUsd: row.reportedCostUsd,
        // A receipt can settle while the provider's end write is still queued.
        providerCostUsd: sql`case when ${receiptSettled} then ${providerGenerationAttempts.providerCostUsd} else excluded.provider_cost_usd end`,
        costSource: sql`case when ${receiptSettled} then ${providerGenerationAttempts.costSource} else excluded.cost_source end`,
        lookupState: sql`case when ${receiptSettled} then ${providerGenerationAttempts.lookupState} else excluded.lookup_state end`,
        ...(row.lastLookupFailure && {
          lastLookupFailure: sql`coalesce(${providerGenerationAttempts.lastLookupFailure}, excluded.last_lookup_failure)`,
        }),
        settledAt: sql`case when ${receiptSettled} then ${providerGenerationAttempts.settledAt} else excluded.settled_at end`,
        // A known uncharged request keeps its early lookup.
        nextLookupAt: sql`case when ${providerGenerationAttempts.ledgered} = false then ${providerGenerationAttempts.nextLookupAt} else excluded.next_lookup_at end`,
        endedAt: row.endedAt,
      },
      setWhere: keptEarlier
        ? and(
            isNull(providerGenerationAttempts.endedAt),
            row.generationId
              ? undefined
              : isNull(providerGenerationAttempts.generationId),
          )
        : undefined,
    });
}

const keptAttemptDates = z.object({
  nextLookupAt: z.coerce.date(),
  startedAt: z.coerce.date(),
  endedAt: z.coerce.date().nullish(),
  settledAt: z.coerce.date().nullish(),
});
// Written by this file and by nothing else.
const keptAttempt = z.custom<
  Omit<AttemptRow, keyof z.infer<typeof keptAttemptDates>>
>((value) => typeof value === "object" && value !== null && "id" in value);

/** Cost rows the database refused earlier (database/kept-writes.ts). */
export async function writeKeptAttempt(
  entry: KeptWrite,
  logger: EndpointLogger,
): Promise<KeptWriteResult> {
  const row = {
    ...keptAttempt.parse(entry.payload),
    ...keptAttemptDates.parse(entry.payload),
  };
  try {
    await upsertAttempt(row, true);
    return "written";
  } catch (error) {
    logger.warn("[ProviderCosts] A kept cost row is still waiting", {
      attemptId: entry.id,
      error: parseError(error).message,
    });
    return "unavailable";
  }
}

function keepFailedAttempt(
  row: AttemptRow,
  key: string,
  failure: Error,
  logger: EndpointLogger,
): {
  kept: boolean;
  error: string;
  checkoutFailure: ReturnType<
    typeof databaseFailureDiagnostics
  >["checkoutFailure"];
  occurrenceEvidence: {
    kept: boolean;
    databaseCode: string | null;
    driverFailure: string | null;
  };
} {
  const { databaseCode, driverFailure, checkoutFailure } =
    databaseFailureDiagnostics(failure);
  const kept = keepWrite("provider-attempt", key, JSON.stringify(row), logger);
  return {
    kept,
    error: failure.message,
    checkoutFailure,
    occurrenceEvidence: {
      kept,
      databaseCode: databaseCode ?? null,
      driverFailure: driverFailure ?? null,
    },
  };
}

/** Keep a NanoGPT start or terminal row through a database outage. */
export async function writeNanoGptAttempt(
  row: AttemptRow,
  logger: EndpointLogger,
): Promise<void> {
  try {
    await upsertAttempt(row);
  } catch (error) {
    logger.error(
      row.endedBy
        ? "[ProviderCosts] Failed to record a NanoGPT request end"
        : "[ProviderCosts] Failed to record NanoGPT request receipt",
      {
        generationId: row.generationId,
        endedBy: row.endedBy,
        // A replay of the start can already be in progress when the end is kept.
        ...keepFailedAttempt(
          row,
          `${row.id}:${row.endedBy ? "end" : "start"}`,
          parseError(error),
          logger,
        ),
      },
    );
  }
}

export function createDbGenerationAttemptRecorder(
  logger: EndpointLogger,
  absorptionReason?: NewProviderGenerationAttempt["absorptionReason"],
): GenerationAttemptRecorder {
  const write = async (
    stage: "started" | "ended",
    record: Readonly<GenerationAttemptRecord>,
  ): Promise<void> => {
    const row = attemptRow(record, Math.random, absorptionReason);
    try {
      await upsertAttempt(row);
    } catch (error) {
      logger.error(
        "[ProviderCosts] Failed to record an OpenRouter generation attempt",
        {
          stage,
          generationId: record.generationId,
          attempt: record.attempt,
          httpStatus: record.httpStatus,
          endedBy: record.endedBy,
          reportedCostUsd: record.reportedCostUsd,
          ...keepFailedAttempt(row, row.id, parseError(error), logger),
        },
      );
    }
  };
  // The writes run behind the provider call. Tracking them lets a short-lived
  // process (vibe build, vibe seed, a CLI call) finish them before it closes
  // the pool instead of failing with "Cannot use a pool after calling end".
  const tracked = (
    stage: "started" | "ended",
    record: Readonly<GenerationAttemptRecord>,
  ): Promise<void> => {
    const pending = write(stage, record);
    trackPendingDbWork(pending);
    return pending;
  };
  return {
    started: (record) => tracked("started", record),
    ended: (record) => tracked("ended", record),
  };
}

/**
 * A confirmed uncharged request does not need the turn-billing delay. Read
 * its supplier cost on the next settle run and preserve an existing retry
 * schedule.
 */
export async function scheduleUnchargedProviderReceipt(
  request: {
    apiProvider: ApiProvider;
    generationId: string;
    reason?: NewProviderGenerationAttempt["absorptionReason"];
    afterAttemptRecorded?: Promise<void>;
  },
  logger: EndpointLogger,
): Promise<void> {
  const { apiProvider, generationId, reason, afterAttemptRecorded } = request;
  try {
    await afterAttemptRecorded;
    await db
      .update(providerGenerationAttempts)
      // Due since it started: sorts ahead of any backlog of later rows.
      .set({
        ledgered: false,
        ...(reason ? { absorptionReason: reason } : {}),
        nextLookupAt: sql`case when ${providerGenerationAttempts.lookupAttempts} = 0 then ${providerGenerationAttempts.startedAt} else ${providerGenerationAttempts.nextLookupAt} end`,
      })
      .where(
        and(
          eq(providerGenerationAttempts.apiProvider, apiProvider),
          eq(providerGenerationAttempts.generationId, generationId),
          eq(providerGenerationAttempts.lookupState, "pending"),
          sql`${providerGenerationAttempts.ledgered} is distinct from true`,
        ),
      );
  } catch (error) {
    logger.error(
      "[ProviderCosts] Failed to schedule an uncharged request's cost lookup",
      {
        apiProvider,
        generationId,
        error: parseError(error).message,
      },
    );
  }
}

export function settleRefusedJobSoon(
  generationId: string,
  logger: EndpointLogger,
): Promise<void> {
  return scheduleUnchargedProviderReceipt(
    { apiProvider: ApiProvider.OPENROUTER, generationId },
    logger,
  );
}

/**
 * A request the provider billed that charged no user and reports no cost of
 * its own: stored settled and unledgered at its catalog price, so the hourly
 * drain check counts it as absorbed cost. For example, Venice bills a
 * prompt-refused edit (HTTP 422) at the full edit price even when wallet
 * settlement fails.
 */
export async function recordAbsorbedProviderCharge(
  charge: {
    apiProvider: ApiProvider;
    modelId: string;
    providerModel: string;
    providerJobId: string | null;
    httpStatus: number;
    costUsd: number;
    startedAt: Date;
    /** Default "catalog-price". */
    costSource?: "catalog-price" | "provider-reported" | "estimate";
    /** Default "http-error". */
    endedBy?: "body" | "cancelled" | "body-error" | "http-error";
    finishReason?: string | null;
    threadId?: string;
    messageId?: string;
    /**
     * Leave the row pending so the settle task decides after the turn
     * billed: a cut-off step the normal path charged (fallback cost on a
     * ledger row of the same message) is covered, not absorbed.
     */
    deferLedgerCheck?: boolean;
    /**
     * Keep the row at 0 USD: the provider's price rule charges nothing for
     * this request (no receipt, no usage), and the absorbed count still
     * shows it so a reconcile can tell whether the provider billed it.
     */
    keepZeroCost?: boolean;
    /** Why the provider refused it (formatProviderFailureDetail). */
    failure?: string;
    absorptionReason?: NewProviderGenerationAttempt["absorptionReason"];
  },
  logger: EndpointLogger,
): Promise<void> {
  if (
    !Number.isFinite(charge.costUsd) ||
    charge.costUsd < 0 ||
    (charge.costUsd === 0 && !charge.keepZeroCost)
  ) {
    return;
  }
  const now = new Date();
  const row: AttemptRow = {
    id: crypto.randomUUID(),
    apiProvider: charge.apiProvider,
    generationId: charge.providerJobId,
    modelId: charge.modelId,
    providerModel: charge.providerModel,
    httpStatus: charge.httpStatus,
    endedBy: charge.endedBy ?? "http-error",
    finishReason: charge.finishReason ?? null,
    threadId: charge.threadId,
    messageId: charge.messageId,
    providerCostUsd: charge.costUsd,
    costSource: charge.costSource ?? "catalog-price",
    lastLookupFailure: charge.failure,
    absorptionReason: charge.absorptionReason,
    ...(charge.deferLedgerCheck
      ? {
          lookupState: "pending" as const,
          ledgered: null,
          nextLookupAt: firstLookupAt(now),
          settledAt: null,
        }
      : {
          lookupState: "settled" as const,
          ledgered: false,
          nextLookupAt: now,
          settledAt: now,
        }),
    startedAt: charge.startedAt,
    endedAt: now,
  };
  try {
    await db.insert(providerGenerationAttempts).values(row);
  } catch (error) {
    logger.error(
      "[ProviderCosts] Failed to record an absorbed provider charge",
      {
        apiProvider: charge.apiProvider,
        modelId: charge.modelId,
        providerJobId: charge.providerJobId,
        costUsd: charge.costUsd,
        kept: keepWrite(
          "provider-attempt",
          row.id,
          JSON.stringify(row),
          logger,
        ),
        error: parseError(error).message,
      },
    );
  }
}

/** Injected into providers so their tests stay free of the database. */
export type AbsorbedChargeRecorder = (
  charge: Parameters<typeof recordAbsorbedProviderCharge>[0],
) => Promise<void>;

/**
 * Fetch for one OpenRouter media or embedding operation (image, video job,
 * music, embedding): every billed call through it is recorded like a chat
 * attempt, with its generation id and reported cost. Pass it only to the
 * provider call; downloads and other hosts pass through untouched.
 */
export function trackOpenRouterFetch(
  fetchImpl: typeof globalThis.fetch,
  options: {
    logger: EndpointLogger;
    /** Our model id (image/video/music/embedding model). */
    modelId: string;
    threadId?: string;
    messageId?: string;
    absorptionReason?: NewProviderGenerationAttempt["absorptionReason"];
  },
): typeof globalThis.fetch {
  return new OpenRouterGenerationAttempts({
    recorder: createDbGenerationAttemptRecorder(
      options.logger,
      options.absorptionReason,
    ),
    modelId: options.modelId,
    context: () => ({
      threadId: options.threadId,
      messageId: options.messageId,
    }),
  }).scope(fetchImpl);
}
