/**
 * A server that must stop gives its unfinished turn away: it saves what was
 * written, charges the finished steps and leaves the claim expired, so the next
 * sweep of any server goes on with it exactly like after a crash
 * (revival/lost-run), only without waiting for the lease.
 */

import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";

import { chatThreads } from "../../../chat/db";
import { ThreadStreamingState } from "../../../chat/enum";
import { CHAT_RUN_LEASE_MS } from "../../stale-runs/constants";
import { billCompletedSteps } from "../billing/early-end-charge";
import { releaseOwnedRun } from "../run-state/run-heartbeat";
import { moveTurnRecord } from "../run-state/turn-record";
import type { StreamLoopState } from "./state";

export async function handOverTurn(
  state: StreamLoopState,
  shutdown: Error,
): Promise<boolean> {
  const { ctx, threadId, logger } = state.p;
  const { dbWriter } = ctx;
  const runId = dbWriter.engine.recordedRunId;
  if (!runId) {
    return false;
  }
  // A step whose tools were still running is finished for the provider.
  state.settleFinishedModelCall?.();
  await dbWriter.flushAll();
  await billCompletedSteps(
    state,
    shutdown,
    dbWriter.engine.lastReceiptMessageId,
  );
  ctx.tokensBilled = true;
  const nextRunId = crypto.randomUUID();
  const handedOver = await db
    .transaction(async (tx) => {
      const [claim] = await tx
        .update(chatThreads)
        .set({
          streamingRunId: nextRunId,
          streamingHeartbeatRunId: nextRunId,
          streamingHeartbeatAt: sql`(clock_timestamp() AT TIME ZONE 'UTC') - ${CHAT_RUN_LEASE_MS + 1_000} * interval '1 millisecond'`,
        })
        .where(
          and(
            eq(chatThreads.id, threadId),
            eq(chatThreads.streamingRunId, runId),
            eq(chatThreads.streamingState, ThreadStreamingState.STREAMING),
          ),
        )
        .returning({ id: chatThreads.id });
      if (!claim) {
        return false;
      }
      const moved = await moveTurnRecord(tx, {
        threadId,
        fromRunId: runId,
        toRunId: nextRunId,
        handsOver: true,
      });
      // Without its record nobody could go on: keep the claim, show the card.
      return moved ? true : tx.rollback();
    })
    .catch((error: Error) => {
      logger.error("[AI Stream] Could not hand the turn to another server", {
        threadId,
        runId,
        error: parseError(error).message,
      });
      return false;
    });
  if (handedOver) {
    releaseOwnedRun(runId);
    logger.info("[AI Stream] Turn handed over at shutdown", {
      threadId,
      runId,
      nextRunId,
    });
  }
  return handedOver;
}
