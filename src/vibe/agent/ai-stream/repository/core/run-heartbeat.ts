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
 * Claims are removed on release or when the next successful update shows
 * the run no longer owns a row. A quiet provider does not change ownership.
 */

import "server-only";

import { inArray } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatThreads } from "../../../chat/db";

/** How often a live owner stamps its claims. */
export const RUN_HEARTBEAT_INTERVAL_MS = 60_000;

declare global {
  var __vibeRunHeartbeat:
    | {
        ownedRuns: Map<string, { threadId: string }>;
        timer: ReturnType<typeof setInterval> | null;
        logger: EndpointLogger | null;
      }
    | undefined;
}

// Claims, stream loops and finalizers can land in different Next.js bundles.
const heartbeat = (globalThis.__vibeRunHeartbeat ??= {
  ownedRuns: new Map<string, { threadId: string }>(),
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
  ownedRuns.set(runId, { threadId });
  heartbeat.logger = logger;
  if (heartbeat.timer === null) {
    heartbeat.timer = setInterval(() => {
      void beatOwnedRuns();
    }, RUN_HEARTBEAT_INTERVAL_MS);
    // Never keep a process (draining server, CLI run) alive just to beat.
    unrefTimer(heartbeat.timer);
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

/** Stamp the claims this process still owns and drop any that ended. */
export async function beatOwnedRuns(now: Date = new Date()): Promise<number> {
  const snapshot = new Map(ownedRuns);
  const runIds = [...snapshot.keys()];
  if (runIds.length === 0) {
    return 0;
  }
  try {
    const rows = await db
      .update(chatThreads)
      .set({ streamingHeartbeatAt: now })
      .where(inArray(chatThreads.streamingRunId, runIds))
      .returning({ runId: chatThreads.streamingRunId });
    const stillOwned = new Set(rows.map(({ runId }) => runId));
    for (const [runId, registration] of snapshot) {
      if (!stillOwned.has(runId) && ownedRuns.get(runId) === registration) {
        releaseOwnedRun(runId);
      }
    }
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
