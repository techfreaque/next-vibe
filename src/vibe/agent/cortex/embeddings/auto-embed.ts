import "server-only";

import { and, eq, isNotNull, sql } from "drizzle-orm";
/**
 * Auto-Embed Hook
 * Fire-and-forget embedding after cortex write/edit operations.
 * Embeds path + content combined for better semantic search.
 * Skips redundant API calls via content hash comparison.
 * Optionally deducts credits for user-triggered operations.
 */
import { ApiProvider } from "next-vibe/agent/models/models";
import { isOwnerMetered } from "next-vibe/agent/usage-meter/policy";
import {
  rootlessToolExecutionContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { trackBackgroundWork } from "next-vibe/core/utils/background-work";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { cortexNodes } from "../db";
import type { CortexCreditFeatureValue } from "../enum";
import { CORTEX_CREDIT_FEATURE, CortexCreditFeature } from "../enum";
import { embedsPath } from "./chat-embedding";
import {
  computeEmbeddingHash,
  EMBEDDING_MODEL,
  embeddingAttribution,
  embeddingCreditsForCost,
  type EmbeddingResult,
  embeddingUpstreamCost,
  estimatedEmbeddingCredits,
  generateEmbeddingWithCost,
  MIN_EMBEDDING_CREDITS,
} from "./service";

/** Options for credit tracking on user-triggered embedding operations */
export interface EmbedOptions {
  /** Deduct credits for this embedding (user-triggered operations only) */
  billCredits?: boolean;
  /** User context for credit deduction */
  user?: JwtPayloadType;
  /** Locale for credit translation strings (only needed when billCredits) */
  locale?: CountryLanguage;
  /** Logger for credit deduction (only needed when billCredits) */
  logger: EndpointLogger;
  /** Feature name for usage history */
  feature?: CortexCreditFeatureValue;
  /** Fixture chain of the triggering execution — binds the embedding call. */
  toolExecutionContext: ToolExecutionContext;
}

/**
 * Per-user serialization queue for billed background embeddings.
 * Prevents a burst of parallel writes (e.g. 10+ files written in one turn)
 * from racing past the balance check and issuing unbillable OpenRouter calls.
 */
const billedEmbeddingQueues = new Map<string, Promise<void>>();

function billedQueueKey(options?: EmbedOptions): string | null {
  if (!options?.billCredits || !options.user) {
    return null;
  }
  return options.user.isPublic
    ? `lead:${options.user.leadId}`
    : `user:${options.user.id}`;
}

export function enqueueBilledEmbedding(
  queueKey: string,
  task: () => Promise<void>,
): Promise<void> {
  const previous = billedEmbeddingQueues.get(queueKey) ?? Promise.resolve();
  const next = previous.then(task, task);
  const tracked = next.finally(() => {
    if (billedEmbeddingQueues.get(queueKey) === tracked) {
      billedEmbeddingQueues.delete(queueKey);
    }
  });
  billedEmbeddingQueues.set(queueKey, tracked);
  return tracked;
}

/** Outcome of {@link reserveEmbeddingCredits}. */
export type EmbeddingCreditReservation =
  | { billed: false }
  | { billed: true; ownerMetered: true }
  | { billed: true; holdId: string | null; capId?: string };

/**
 * Hold the minimum embedding charge before the upstream call. A balance check
 * alone raced the user's own AI turn: the turn's debit drained the wallet
 * between the check and this charge, so the embedding ran unbilled and the
 * refused charge logged "Insufficient credits for tool/endpoint" (prod
 * Xs-ycU-N7JKmFLrf 2026-12-07: turn debit at 19:44:01, embedding charge
 * refused at 19:44:02 with 0 available). Live holds count against every other
 * reservation, and the debit consumes this one in the same commit.
 * `holdId: null`: the wallet cannot cover the charge (or the hold could not be
 * written; it fails closed), so no upstream call is made.
 */
export async function reserveEmbeddingCredits(
  options?: EmbedOptions,
  /** The text to embed: its estimated cost is held, not just the minimum. */
  text?: string,
): Promise<EmbeddingCreditReservation> {
  if (!options?.billCredits) {
    return { billed: false };
  }
  if (!options.user || !options.locale) {
    return { billed: true, holdId: null };
  }
  if (isOwnerMetered(options.user)) {
    return { billed: true, ownerMetered: true };
  }
  const { CreditRepository } = await import("@/credits/repository");
  const { scopedTranslation: creditsScopedTranslation } =
    await import("@/credits/i18n");
  const { t: tCredits } = creditsScopedTranslation.scopedT(options.locale);
  const required =
    text === undefined
      ? MIN_EMBEDDING_CREDITS
      : estimatedEmbeddingCredits(text);
  const reservation = await CreditRepository.reserveModelRequest(
    {
      user: options.user,
      model: EMBEDDING_MODEL,
      apiProvider: ApiProvider.OPENROUTER,
      desired: required,
      minimum: required,
    },
    options.logger,
    tCredits,
    options.locale,
  );
  const holdId = reservation.success ? reservation.data.holdId : null;
  if (!holdId || !reservation.success) {
    return { billed: true, holdId: null };
  }
  const cap = await CreditRepository.gateFreeTierCap(
    options.user,
    undefined,
    required,
    CORTEX_CREDIT_FEATURE[options.feature ?? CortexCreditFeature.EMBEDDING],
    options.logger,
    tCredits,
    options.locale,
    reservation.data.spendable,
    true,
    ApiProvider.OPENROUTER,
  ).catch((error: Error) => {
    options.logger.error("Could not reserve embedding allowance", {
      error: error.message,
    });
    return null;
  });
  if (!cap?.success) {
    await CreditRepository.releaseCreditHolds([holdId], options.logger);
    return { billed: true, holdId: null };
  }
  const capId = cap.data?.reservationId;
  return { billed: true, holdId, ...(capId ? { capId } : {}) };
}

/**
 * Hold wallet funds and daily allowance for all embedding chunks before
 * sending the first request. Settle the reported cost after all chunks finish.
 */
export async function generateBilledEmbedding(
  text: string,
  options: EmbedOptions,
): Promise<EmbeddingResult | null> {
  const reservation = await reserveEmbeddingCredits(options, text);
  if (!reservation.billed) {
    return await generateEmbeddingWithCost(text, options.toolExecutionContext, {
      systemEmbedding: true,
    });
  }
  if ("ownerMetered" in reservation) {
    const result = await generateEmbeddingWithCost(
      text,
      options.toolExecutionContext,
    );
    if (result) {
      await deductEmbeddingCredits(options, result);
    }
    return result;
  }
  if (!reservation.holdId) {
    options.logger.info("Embedding skipped - insufficient credits", {
      feature:
        CORTEX_CREDIT_FEATURE[options.feature ?? CortexCreditFeature.EMBEDDING],
      requiredCredits: estimatedEmbeddingCredits(text),
    });
    return null;
  }
  const holdIds = [reservation.holdId];
  const { capId } = reservation;
  const { CREDIT_HOLD_KEEPALIVE_MS, CreditRepository } =
    await import("@/credits/repository");
  const { PublicCapRepository } =
    await import("@/credits/public-cap/repository");
  const keepAlive = setInterval(() => {
    void CreditRepository.extendCreditHolds(holdIds, options.logger);
    if (capId) {
      void PublicCapRepository.extendReservation(capId, options.logger);
    }
  }, CREDIT_HOLD_KEEPALIVE_MS);
  try {
    const result = await generateEmbeddingWithCost(
      text,
      options.toolExecutionContext,
    );
    if (result) {
      await deductEmbeddingCredits(options, result, holdIds, capId);
    }
    return result;
  } finally {
    clearInterval(keepAlive);
    await CreditRepository.releaseCreditHolds(holdIds, options.logger);
    if (capId) {
      await PublicCapRepository.releaseUnusedReservation(capId, options.logger);
    }
  }
}

/**
 * Queue an embedding update for a cortex node.
 * Non-blocking: runs in background via setTimeout.
 * Safe to call on every write/edit - skips if content hash unchanged.
 */
export function queueEmbedding(
  nodeId: string,
  path: string,
  content: string,
  options?: EmbedOptions,
): void {
  const queueKey = billedQueueKey(options);
  // Fire and forget - don't block the response
  const pending = new Promise<void>((resolve) => {
    setTimeout(() => {
      const run = queueKey
        ? enqueueBilledEmbedding(queueKey, () =>
            embedNode(nodeId, path, content, options),
          )
        : embedNode(nodeId, path, content, options);
      void run.then(resolve, resolve);
    }, 0);
  });
  pendingEmbeddings.add(pending);
  // The search rows of a chat queue this while the process already waits for
  // its background work, so it has to be on the same list.
  trackBackgroundWork(pending);
  void pending.finally(() => pendingEmbeddings.delete(pending));
}

/** Embeddings queued by {@link queueEmbedding} that have not settled yet. */
const pendingEmbeddings = new Set<Promise<void>>();

/**
 * Wait for every queued embedding (and its credit charge) to settle. Short
 * lived processes (the CLI) call this before closing the database, or a
 * write's background embedding ran into a closed pool after the command
 * returned.
 */
export async function drainQueuedEmbeddings(): Promise<void> {
  while (pendingEmbeddings.size > 0) {
    await Promise.all([...pendingEmbeddings]);
  }
}

/**
 * Generate + store an embedding for a node and AWAIT completion.
 * Same logic as queueEmbedding, but synchronous — callers that must observe the
 * embedding (e.g. tests asserting relevance, or a backfill that needs to block)
 * use this instead of the fire-and-forget queue. Resolves true if an embedding
 * is present afterward (newly written or already current), false otherwise.
 */
export async function embedNodeNow(
  nodeId: string,
  path: string,
  content: string,
  options?: EmbedOptions,
): Promise<boolean> {
  const queueKey = billedQueueKey(options);
  if (queueKey) {
    await enqueueBilledEmbedding(queueKey, () =>
      embedNode(nodeId, path, content, options),
    );
  } else {
    await embedNode(nodeId, path, content, options);
  }
  const [row] = await db
    .select({ embedding: cortexNodes.embedding })
    .from(cortexNodes)
    .where(eq(cortexNodes.id, nodeId))
    .limit(1);
  return row?.embedding !== null && row?.embedding !== undefined;
}

/**
 * Generate and store embedding for a cortex node.
 * Skips if content hash matches and embedding already exists.
 */
async function embedNode(
  nodeId: string,
  path: string,
  content: string,
  options?: EmbedOptions,
): Promise<void> {
  try {
    // Embed path + content combined - path tokens (e.g. "projects/auth/decision-log")
    // are high-signal for retrieval, especially for sparse or newly-created files.
    // Re-embedding on rename/move is now meaningful since path changes the text.
    const textToEmbed = `${path}\n\n${content}`;
    const newHash = computeEmbeddingHash(path, content);

    if (!embedsPath(path)) {
      // The vector of an earlier text goes, so that it is computed again once
      // chats are embedded.
      await db
        .update(cortexNodes)
        .set({ embedding: null, contentHash: null })
        .where(
          and(
            eq(cortexNodes.id, nodeId),
            isNotNull(cortexNodes.embedding),
            sql`${cortexNodes.contentHash} IS DISTINCT FROM ${newHash}`,
          ),
        );
      return;
    }

    // Check if content hash matches - skip redundant API call
    const [existing] = await db
      .select({
        contentHash: cortexNodes.contentHash,
        hasEmbedding: cortexNodes.embedding,
      })
      .from(cortexNodes)
      .where(eq(cortexNodes.id, nodeId))
      .limit(1);

    if (existing?.contentHash === newHash && existing.hasEmbedding !== null) {
      return; // Content unchanged - skip
    }

    const result = options
      ? await generateBilledEmbedding(textToEmbed, options)
      : await generateEmbeddingWithCost(
          textToEmbed,
          rootlessToolExecutionContext(),
          {
            systemEmbedding: true,
          },
        );

    if (!result) {
      return; // API key missing or call failed - skip silently
    }
    const { embedding } = result;

    await db
      .update(cortexNodes)
      .set({ embedding, contentHash: newHash })
      // A delete that landed while the embedding call ran wins: never index
      // a tombstone (it would resurface in relevance search).
      .where(and(eq(cortexNodes.id, nodeId), eq(cortexNodes.isDeleted, false)));
  } catch (error) {
    // Best-effort - don't crash the server on embedding failures
    // eslint-disable-next-line no-console
    console.error(
      `[cortex-embed] Failed to embed node ${nodeId}:`,
      error instanceof Error ? error.message : String(error),
    );
  }
}

/**
 * Deduct credits for an embedding API call: its real upstream cost x markup,
 * recorded at ledger precision (embeddingCreditsForCost).
 * Fire-and-forget - failures are logged but don't block.
 */
export async function deductEmbeddingCredits(
  options: EmbedOptions,
  result: Pick<
    EmbeddingResult,
    "costUsd" | "reportedCostUsd" | "fallbackCostUsd" | "providerJobIds"
  >,
  /** The reservation from {@link reserveEmbeddingCredits}, consumed by the debit. */
  holdIds?: readonly string[],
  publicCapReservationId?: string,
): Promise<void> {
  try {
    const { CreditRepository } = await import("@/credits/repository");
    const { scopedTranslation: creditsScopedTranslation } =
      await import("@/credits/i18n");
    const { t: tCredits } = creditsScopedTranslation.scopedT(options.locale!);
    const featureKey = options.feature ?? CortexCreditFeature.EMBEDDING;
    const credits = embeddingCreditsForCost(result.costUsd);
    const attribution = embeddingAttribution(result);

    // Ledger stores a stable feature id; it is translated when shown.
    const debit = await CreditRepository.deductCreditsForFeature(
      options.user!,
      credits,
      CORTEX_CREDIT_FEATURE[featureKey],
      options.logger,
      tCredits,
      options.locale!,
      attribution,
      embeddingUpstreamCost(result),
      holdIds,
      publicCapReservationId,
    );
    if (!debit.success) {
      options.logger.error("Embedding charge was refused after generation", {
        feature: CORTEX_CREDIT_FEATURE[featureKey],
        errorKey: debit.errorType.errorKey,
        causeKey: debit.cause?.errorType.errorKey ?? null,
        causeStatus: debit.cause?.errorType.errorCode ?? null,
        credits,
        reportedCostUsd: result.reportedCostUsd,
        fallbackCostUsd: result.fallbackCostUsd,
        providerJobId: attribution.providerJobId ?? null,
        providerJobCount: result.providerJobIds?.length ?? 0,
        walletHoldCount: holdIds?.length ?? 0,
        reservedDailyAllowance: publicCapReservationId !== undefined,
      });
    }
  } catch (error) {
    // Best-effort credit deduction - don't fail the embedding
    // eslint-disable-next-line no-console
    console.error(
      "[cortex-embed] Credit deduction failed:",
      error instanceof Error ? error.message : String(error),
    );
  }
}
