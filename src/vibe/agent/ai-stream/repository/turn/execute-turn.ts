/**
 * A turn as work of this process: known to the deploy drain and to a Stop from
 * its first step until its thread is free again.
 */

import "server-only";

import { eq } from "drizzle-orm";
import { db, trackPendingDbWork } from "next-vibe/database";
import { runThroughPgOutages } from "next-vibe/database/query-context";

import { chatThreads } from "../../../chat/db";
import { syncThreadRows } from "../../../cortex/embeddings/sync-listed";
import { trackActiveRun } from "../run-state/active-loops";
import { AbortReason, StreamAbortError } from "../run-state/constants";
import { LocalStreamRuns } from "../run-state/local-stream-runs";
import { releaseOwnedRun } from "../run-state/run-heartbeat";
import { finishTurn } from "./finish-turn";
import { runTurn } from "./run-turn";
import type { Turn } from "./turn";

export function executeTurn(
  turn: Turn,
  kind: "headless" | "interactive",
): Promise<void> {
  const { data, runId, timing } = turn;
  const { logger, user } = turn.asked;
  const { isIncognito, threadId, streamAbortController, toolExecutionContext } =
    turn.ready;
  const claimRunId = toolExecutionContext.streamRunId;
  // Process-local run handle for the cancel path (core/local-stream-runs):
  // lets a cancel abort this run directly and tell whether it finalized.
  // Deregistered only after finishTurn (i.e. after stream-finished).
  let deregisterLocalRun: (() => void) | undefined;
  return trackActiveRun(
    {
      id: runId,
      kind,
      threadId,
      ...(user.isPublic ? { leadId: user.leadId } : { userId: user.id }),
      signal: streamAbortController.signal,
      where: () => timing.openPhases(),
      // Stored threads only: an incognito run holds no DB claim.
      ...(claimRunId && !isIncognito
        ? {
            claimHeld: async (): Promise<boolean> => {
              const [row] = await db
                .select({ runId: chatThreads.streamingRunId })
                .from(chatThreads)
                .where(eq(chatThreads.id, threadId))
                .limit(1);
              return row?.runId === claimRunId;
            },
            abortClaimLost: (): void => {
              if (!streamAbortController.signal.aborted) {
                streamAbortController.abort(
                  new StreamAbortError(
                    AbortReason.SUPERSEDED,
                    undefined,
                    "thread-gone",
                  ),
                );
              }
            },
          }
        : {}),
      onOrphan: (evidence): void => {
        // The run was told to stop and never left execution: whatever
        // it awaits ignores the abort. Its thread state is already
        // gone (cancel reap, reaper or a newer turn), so let go of its
        // handles; the deploy drain no longer waits for it.
        deregisterLocalRun?.();
        if (claimRunId) {
          releaseOwnedRun(claimRunId);
        }
        logger.error(
          "[AI Stream] Aborted run never unwound - released as orphan",
          {
            ...evidence,
            abortReason:
              streamAbortController.signal.reason instanceof StreamAbortError
                ? streamAbortController.signal.reason.reason
                : null,
            model: data.model,
          },
        );
      },
    },
    (setPhase, reportProgress) =>
      runThroughPgOutages(streamAbortController.signal, async () => {
        deregisterLocalRun = LocalStreamRuns.register({
          threadId,
          runId: toolExecutionContext.streamRunId ?? null,
          rootFolderId: data.rootFolderId,
          ownerKey: user.isPublic ? user.leadId : user.id,
          controller: streamAbortController,
        });
        try {
          if (kind === "interactive") {
            await runTurn(turn, reportProgress).catch((error: Error) => {
              logger.error("[AI Stream] Background stream failed", {
                error: error instanceof Error ? error.message : String(error),
                threadId,
              });
            });
          } else {
            await runTurn(turn, reportProgress);
          }
        } finally {
          try {
            await finishTurn(turn, kind, setPhase);
          } finally {
            deregisterLocalRun();
            if (!isIncognito && !user.isPublic) {
              trackPendingDbWork(
                syncThreadRows(threadId, {
                  toolExecutionContext,
                  logger,
                }),
              );
            }
          }
        }
      }),
  );
}
