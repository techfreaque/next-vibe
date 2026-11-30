/**
 * Run heartbeat - liveness of `chat_threads.streaming_run_id` claims.
 *
 * Every process (any HA node, all sharing one DB) keeps a set of the run ids
 * it currently owns and stamps `streaming_heartbeat_at = now()` for them once
 * per RUN_HEARTBEAT_INTERVAL_MS, in ONE update per process. A claim whose
 * heartbeat stopped belongs to a process that died (deploy recreate, OOM,
 * crash): the stale-run reaper (`ai-stream/stale-runs`) takes those over.
 * A live run on the peer node keeps beating into the shared DB, so it is
 * never reaped.
 *
 * Registration happens where a claim is taken (transitionStreamingState with a
 * run id, claimRevivalSlot); release happens in the owner-guarded
 * clearStreamingState. Paths that drop a claim without a run id (parking to
 * 'waiting') leave the entry behind: it matches no row any more, and it expires
 * after RUN_HEARTBEAT_MAX_AGE_MS. Agent loops can exceed that age while they
 * keep making progress. Expire only after a full window without progress so
 * the reaper can catch a hung run without cutting off a long, active turn.
 */

import "server-only";

import { inArray } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatThreads } from "../../../chat/db";

/** How often a live owner stamps its claims. */
export const RUN_HEARTBEAT_INTERVAL_MS = 60_000;

/** An owner without progress for this long stops beating. */
export const RUN_HEARTBEAT_MAX_AGE_MS = 30 * 60_000;

interface OwnedRun {
  threadId: string;
  registeredAt: number;
  lastProgressAt: number;
}

declare global {
  var __vibeRunHeartbeat:
    | {
        ownedRuns: Map<string, OwnedRun>;
        timer: ReturnType<typeof setInterval> | null;
        logger: EndpointLogger | null;
      }
    | undefined;
}

// Claims, stream loops and finalizers can land in different Next.js bundles.
const heartbeat = (globalThis.__vibeRunHeartbeat ??= {
  ownedRuns: new Map<string, OwnedRun>(),
  timer: null,
  logger: null,
});
const { ownedRuns } = heartbeat;

/** Start beating for a claim this process just took. */
export function registerOwnedRun(
  runId: string,
  threadId: string,
  logger: EndpointLogger,
): void {
  const registeredAt = Date.now();
  ownedRuns.set(runId, {
    threadId,
    registeredAt,
    lastProgressAt: registeredAt,
  });
  heartbeat.logger = logger;
  if (heartbeat.timer === null) {
    heartbeat.timer = setInterval(() => {
      void beatOwnedRuns();
    }, RUN_HEARTBEAT_INTERVAL_MS);
    // Never keep a process (draining server, CLI run) alive just to beat.
    unrefTimer(heartbeat.timer);
  }
}

/** Refresh the inactivity window only for a run still registered here. */
export function recordOwnedRunProgress(
  runId: string | undefined,
  now = Date.now(),
): void {
  if (runId === undefined) {
    return;
  }
  const run = ownedRuns.get(runId);
  if (run) {
    run.lastProgressAt = Math.max(run.lastProgressAt, now);
  }
}

/**
 * Node/Bun timers are objects with unref(). Taken as a parameter so the union
 * survives (a typed const narrows to whichever setInterval overload the active
 * lib picked).
 */
function unrefTimer(handle: number | { unref?: () => void }): void {
  if (typeof handle === "object") {
    handle.unref?.();
  }
}

/** Stop beating for a claim (its owner released it). */
export function releaseOwnedRun(runId: string): void {
  ownedRuns.delete(runId);
  if (ownedRuns.size === 0 && heartbeat.timer !== null) {
    clearInterval(heartbeat.timer);
    heartbeat.timer = null;
  }
}

/** Run ids this process currently beats for (diagnostics / tests). */
export function ownedRunIds(): string[] {
  return [...ownedRuns.keys()];
}

/**
 * One heartbeat tick: expire inactive registrations, then stamp every claim
 * this process still owns. Exported for tests; production runs it on the timer.
 */
export async function beatOwnedRuns(now: Date = new Date()): Promise<number> {
  for (const [runId, run] of ownedRuns) {
    const sinceProgressMs = now.getTime() - run.lastProgressAt;
    if (sinceProgressMs > RUN_HEARTBEAT_MAX_AGE_MS) {
      heartbeat.logger?.warn(
        "[RunHeartbeat] Run registered for too long - no longer beating",
        {
          runId,
          threadId: run.threadId,
          streamFailureEvidence: {
            runAgeMs: now.getTime() - run.registeredAt,
            sinceProgressMs,
          },
        },
      );
      releaseOwnedRun(runId);
    }
  }
  const runIds = ownedRunIds();
  if (runIds.length === 0) {
    return 0;
  }
  try {
    const rows = await db
      .update(chatThreads)
      .set({ streamingHeartbeatAt: now })
      .where(inArray(chatThreads.streamingRunId, runIds))
      .returning({ id: chatThreads.id });
    return rows.length;
  } catch (error) {
    // A missed beat is harmless (the reaper threshold spans many beats); log it
    // so a persistent failure is visible before it lets the reaper fire.
    heartbeat.logger?.error("[RunHeartbeat] Heartbeat update failed", {
      runs: runIds.length,
      error: parseError(error).message,
    });
    return 0;
  }
}
