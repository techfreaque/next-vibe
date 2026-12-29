import "server-only";

import { DrizzleQueryError } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import { formatDatabase } from "next-vibe/logger/formatters";
import type { EndpointLogger } from "next-vibe/logger/types";

export const priority = 10; // low — runs after core data seeds

const KV_EMBEDDING_MODEL = "embedding_model";

/**
 * Read the stored embedding model from platform_kv.
 * Returns null if the key doesn't exist yet.
 */
async function getStoredModel(): Promise<string | null> {
  const { db } = await import("next-vibe/database");
  const { eq } = await import("drizzle-orm");
  const { platformKv } = await import("../db");
  const [row] = await db
    .select({ value: platformKv.value })
    .from(platformKv)
    .where(eq(platformKv.key, KV_EMBEDDING_MODEL))
    .limit(1);
  return row?.value ?? null;
}

/**
 * Persist the current embedding model to platform_kv.
 */
async function setStoredModel(model: string): Promise<void> {
  const { db } = await import("next-vibe/database");
  const { platformKv } = await import("../db");
  await db
    .insert(platformKv)
    .values({ key: KV_EMBEDDING_MODEL, value: model })
    .onConflictDoUpdate({
      target: platformKv.key,
      set: { value: model, updatedAt: new Date() },
    });
}

/**
 * Fire-and-forget embedding backfill on startup.
 * If the stored embedding model differs from EMBEDDING_MODEL, all existing
 * embeddings are cleared first so the backfill re-embeds at platform cost
 * (no user credit deduction). Otherwise only missing embeddings are filled.
 */
async function runBackfill(logger: EndpointLogger): Promise<void> {
  const startedAt = performance.now();
  try {
    const { EMBEDDING_MODEL } = await import("./service");
    const stored = await getStoredModel();
    const modelChanged = stored !== null && stored !== EMBEDDING_MODEL;
    if (modelChanged) {
      logger.info("[cortex] embedding model changed, clearing all embeddings", {
        from: stored,
        to: EMBEDDING_MODEL,
      });
    }
    const { backfillEmbeddings, backfillMessageEmbeddings } =
      await import("./backfill/missing");
    const [nodes, messages] = await Promise.all([
      backfillEmbeddings(logger, modelChanged),
      backfillMessageEmbeddings(logger, modelChanged),
    ]);
    const total = nodes.processed + messages.processed;
    const elapsedMs = Math.round(performance.now() - startedAt);
    logger.info(
      formatDatabase(
        `Embeddings: ${total} indexed in ${elapsedMs} ms${modelChanged ? " (model changed)" : ""}. ` +
          `Nodes ${nodes.processed} indexed, ${nodes.failed} failed, ${nodes.skipped} skipped. ` +
          `Messages ${messages.processed} indexed, ${messages.failed} failed, ${messages.skipped} skipped.`,
        "🔍",
      ),
    );
    const { isDatabaseClosing } = await import("next-vibe/database");
    // Stopped early because the process is closing the pool: the next start
    // finishes the backfill, so the stored model stays as it was.
    if (!isDatabaseClosing()) {
      await setStoredModel(EMBEDDING_MODEL);
    }
  } catch (error) {
    logger.warn(
      "[cortex] embedding backfill failed",
      error instanceof DrizzleQueryError
        ? databaseFailureDiagnostics(error)
        : parseError(error),
    );
  }
}

/**
 * Detached from the seed run, but tracked: a short-lived process (vibe build,
 * vibe seed) drains it before closing the pool instead of ending the pool
 * under an in-flight embedding call and its provider-attempt write.
 */
async function startBackfill(logger: EndpointLogger): Promise<void> {
  const { trackPendingDbWork } = await import("next-vibe/database");
  trackPendingDbWork(runBackfill(logger));
}

export function dev(logger: EndpointLogger): void {
  void startBackfill(logger);
}

export function prod(logger: EndpointLogger): void {
  void startBackfill(logger);
}

export function test(): void {
  // no-op: tests use fixture embeddings, never live API
}
