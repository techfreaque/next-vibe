/**
 * Run heartbeat - liveness of `chat_threads.streaming_run_id` claims.
 *
 * Every process (any HA node, all sharing one DB) keeps a set of the run ids
 * it currently owns and stamps `streaming_heartbeat_at = now()` for them once
 * per CHAT_RUN_HEARTBEAT_MS, in ONE update per process. A claim whose
 * heartbeat stopped belongs to a process that died (deploy recreate, OOM,
 * crash): the stale-run reaper (`ai-stream/stale-runs`) takes those over.
 * A live run on the peer node keeps beating into the shared DB, so it is
 * never reaped.
 *
 * The owner also stops work when a successful update finds its claim gone.
 * This covers a missed replacement signal. A quiet provider still owns its claim.
 */

import "server-only";

import { inArray, sql } from "drizzle-orm";
import { registerRunHeartbeat } from "next-vibe/core/run-liveness";
import { allowProcessExit } from "next-vibe/core/utils/allow-process-exit";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatThreads } from "../../../chat/db";
import { CHAT_RUN_HEARTBEAT_MS } from "../../stale-runs/constants";
import { controlAbort } from "./constants";

interface OwnedRun {
  threadId: string;
  release: () => void;
  controller?: AbortController;
}

declare global {
  var __vibeChatRunHeartbeat:
    | {
        ownedRuns: Map<string, OwnedRun>;
        timer: ReturnType<typeof setInterval> | null;
        writing: boolean;
        logger: EndpointLogger | null;
      }
    | undefined;
}

// Claims, stream loops and finalizers can land in different Next.js bundles.
const heartbeat = (globalThis.__vibeChatRunHeartbeat ??= {
  ownedRuns: new Map<string, OwnedRun>(),
  timer: null,
  writing: false,
  logger: null,
});
const { ownedRuns } = heartbeat;

/** Start beating for a claim this process just took. */
export function registerOwnedRun(
  runId: string,
  threadId: string,
  logger: EndpointLogger,
): void {
  ownedRuns.get(runId)?.release();
  ownedRuns.set(runId, {
    threadId,
    release: registerRunHeartbeat(runId).release,
  });
  heartbeat.logger = logger;
  if (!heartbeat.timer) {
    heartbeat.timer = setInterval(() => {
      if (!heartbeat.writing) {
        heartbeat.writing = true;
        void beatOwnedRuns().finally(() => {
          heartbeat.writing = false;
        });
      }
    }, CHAT_RUN_HEARTBEAT_MS);
    allowProcessExit(heartbeat.timer);
  }
}

/** Bind the work (local or relayed) once the admitted run starts listening. */
export function bindOwnedRunController(
  runId: string,
  controller: AbortController,
): void {
  const run = ownedRuns.get(runId);
  if (run) {
    run.controller = controller;
  }
}

/** A replacement in this process can stop its predecessor without a hub hop. */
export function stopReplacedOwnedRun(runId: string): void {
  ownedRuns.get(runId)?.controller?.abort(controlAbort("replacement"));
}

/** Stop beating for a claim (its owner released it). */
export function releaseOwnedRun(runId: string): void {
  ownedRuns.get(runId)?.release();
  ownedRuns.delete(runId);
  if (ownedRuns.size === 0) {
    if (heartbeat.timer) {
      clearInterval(heartbeat.timer);
      heartbeat.timer = null;
    }
  }
}

/** Run ids this process currently beats for (diagnostics / tests). */
export function ownedRunIds(): string[] {
  return [...ownedRuns.keys()];
}

/** Stamp the claims this process still owns and drop any that ended. */
export async function beatOwnedRuns(now?: Date): Promise<number> {
  const snapshot = new Map(ownedRuns);
  const runIds = [...snapshot.keys()];
  if (runIds.length === 0) {
    return 0;
  }
  try {
    const rows = await db
      .update(chatThreads)
      .set({
        streamingHeartbeatAt: now ?? sql`clock_timestamp() AT TIME ZONE 'UTC'`,
        streamingHeartbeatRunId: chatThreads.streamingRunId,
      })
      .where(inArray(chatThreads.streamingRunId, runIds))
      .returning({ runId: chatThreads.streamingRunId });
    const stillOwned = new Set(rows.map(({ runId }) => runId));
    for (const [runId, registration] of snapshot) {
      if (!stillOwned.has(runId) && ownedRuns.get(runId) === registration) {
        releaseOwnedRun(runId);
        const { controller, threadId } = registration;
        if (controller && !controller.signal.aborted) {
          heartbeat.logger?.info(
            "[RunHeartbeat] Stopping work after claim loss",
            {
              runId,
              threadId,
            },
          );
          controller.abort(controlAbort("replacement"));
        }
      }
    }
    return rows.length;
  } catch (error) {
    // A missed beat is harmless (the reaper threshold spans many beats); log it
    // so a persistent failure is visible before it lets the reaper fire.
    heartbeat.logger?.error("[RunHeartbeat] Heartbeat update failed", {
      runs: runIds.length,
      threadIds: Array.from(snapshot.values(), ({ threadId }) => threadId),
      error: parseError(error).message,
    });
    return 0;
  }
}
