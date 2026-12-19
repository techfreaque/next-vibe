/**
 * Deletes idempotency claims older than IDEMPOTENT_RETENTION_MS in batches
 * of IDEMPOTENT_CLEANUP_BATCH_SIZE with a pause between them, so a run never
 * holds a long lock or streams one huge transaction to the replica. The
 * request path never deletes (one indexed insert per keyed write).
 */

import "server-only";

import { lt, sql } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  IDEMPOTENT_CLEANUP_BATCH_SIZE,
  IDEMPOTENT_CLEANUP_MAX_BATCHES,
  IDEMPOTENT_CLEANUP_PAUSE_MS,
  IDEMPOTENT_RETENTION_MS,
} from "../constants";
import { idempotentRequests } from "../db";
import type { IdempotencyT } from "../i18n";
import type { IdempotencyCleanupResponseOutput } from "./definition";

export class IdempotencyCleanupRepository {
  static async cleanup(
    logger: EndpointLogger,
    t: IdempotencyT,
    options: {
      now?: Date;
      batchSize?: number;
      pauseMs?: number;
      signal?: AbortSignal;
    } = {},
  ): Promise<ResponseType<IdempotencyCleanupResponseOutput>> {
    const now = options.now ?? new Date();
    const batchSize = options.batchSize ?? IDEMPOTENT_CLEANUP_BATCH_SIZE;
    const pauseMs = options.pauseMs ?? IDEMPOTENT_CLEANUP_PAUSE_MS;
    const cutoff = new Date(now.getTime() - IDEMPOTENT_RETENTION_MS);
    let deleted = 0;
    let batches = 0;
    try {
      while (
        batches < IDEMPOTENT_CLEANUP_MAX_BATCHES &&
        !options.signal?.aborted
      ) {
        const rows = await db
          .delete(idempotentRequests)
          .where(
            sql`${idempotentRequests.id} in (${db
              .select({ id: idempotentRequests.id })
              .from(idempotentRequests)
              .where(lt(idempotentRequests.createdAt, cutoff))
              .limit(batchSize)})`,
          )
          .returning({ id: idempotentRequests.id });
        batches += 1;
        deleted += rows.length;
        if (rows.length < batchSize) {
          break;
        }
        await new Promise<void>((resolve) => {
          setTimeout(resolve, pauseMs);
        });
      }
      if (deleted > 0) {
        logger.info("[Idempotency] Deleted expired claims", {
          deleted,
          batches,
          cutoff: cutoff.toISOString(),
        });
      }
      return success({
        deleted,
        batches,
        retentionHours: Math.round(IDEMPOTENT_RETENTION_MS / 3_600_000),
      });
    } catch (error) {
      logger.error("[Idempotency] Claim cleanup failed", {
        deleted,
        batches,
        error: parseError(error).message,
      });
      return fail({
        message: t("cleanup.errors.server.description"),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
    }
  }
}
