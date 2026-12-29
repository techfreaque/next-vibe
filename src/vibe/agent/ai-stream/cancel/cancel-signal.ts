/**
 * Cancel delivery shared by every cancel branch (stored and incognito threads).
 *
 *   1. StreamControl.deliver: the cross-process / cross-instance signal (the
 *      running stream subscribes to it, in whatever process runs it).
 *   2. LocalStreamRuns.cancel: when THIS process owns the run, abort its
 *      controller directly. Confirmed abort, no hub hop, so a stream whose hub
 *      subscription was not live (or was lost) still stops.
 *
 * Plus the incognito fallback reap. Stored threads reap from the DB
 * streaming_state (repository.ts scheduleOrphanReap). Incognito threads have no
 * row, so the reap decides from the local run registry instead: a run that is
 * still registered ORPHAN_REAP_DELAY_MS after the cancel never finalized, and
 * nothing would ever emit the stream-finished the client is waiting for.
 */

import "server-only";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { messagesUseResourceChannel } from "../../chat/threads/[threadId]/messages/constants";
import {
  type LocalCancelResult,
  type LocalStreamRun,
  LocalStreamRuns,
} from "../repository/run-state/local-stream-runs";
import { StreamControl } from "../repository/run-state/stream-control";

/** How long a cancelled stream gets to finalize itself before the cancel
 *  path treats it as orphaned. Below the client's 15s safety timeout. */
export const ORPHAN_REAP_DELAY_MS = 8000;

/** Deliver a cancel to a thread's stream: hub signal + direct local abort. */
export function deliverStreamCancel(
  threadId: string,
  user: JwtPayloadType,
  logger: EndpointLogger,
  options: {
    deliver?: typeof StreamControl.deliver;
    ownerKey?: string;
    runId?: string;
  } = {},
): LocalCancelResult {
  const { deliver = (...args): void => StreamControl.deliver(...args) } =
    options;
  deliver(threadId, "cancel", user, logger, undefined, {
    source: "cancel-request",
    targetRunId: options.runId,
  });
  const local = LocalStreamRuns.cancel(
    threadId,
    options.ownerKey,
    options.runId,
  );
  if (local.run) {
    const requesterKey = user.isPublic ? user.leadId : user.id;
    logger.info("[Cancel] Local run aborted directly", {
      threadId,
      runId: local.run.runId,
      abortedNow: local.abortedNow,
      // A mismatch means the hub signal (user-scoped channel) could never
      // have reached the run: the direct abort is what stopped it.
      ownerMatches: local.run.ownerKey === requesterKey,
    });
  }
  return local;
}

/** Whether this process had the run at signal delivery or at reap time. */
export function localCancelEvidence(
  local: LocalCancelResult,
  current: LocalStreamRun | null,
  cancelledAt: number,
): {
  registeredAtCancel: boolean;
  abortedNow: boolean;
  signalAbortedAtReap: boolean | null;
  registeredAgeAtCancelMs: number | null;
  registeredAfterCancel: boolean | null;
} {
  return {
    registeredAtCancel: local.run !== null,
    abortedNow: local.abortedNow,
    signalAbortedAtReap: current?.controller.signal.aborted ?? null,
    registeredAgeAtCancelMs: local.run
      ? Math.max(0, cancelledAt - local.run.registeredAt)
      : null,
    registeredAfterCancel: current
      ? current !== local.run && current.registeredAt >= cancelledAt
      : null,
  };
}

/** What the incognito reap should do once the delay has passed. */
export type IncognitoReapDecision =
  /** The cancelled run finalized and emitted stream-finished itself. */
  | "finalized"
  /** A newer stream is live on the thread: its own events drive the UI. */
  | "newer-stream"
  /** The cancelled local run is still registered: it never finalized. */
  | "stuck-local"
  /** No local run: the stream (if any) lived in another process/instance. */
  | "no-local-run";

/**
 * Decide the reap outcome. `cancelled` is the run found at cancel time,
 * `current` the run registered for the thread now.
 */
export function decideIncognitoReap(params: {
  cancelled: LocalStreamRun | null;
  current: LocalStreamRun | null;
  cancelledAt: number;
}): IncognitoReapDecision {
  const { cancelled, current, cancelledAt } = params;
  if (cancelled) {
    return current === cancelled ? "stuck-local" : "finalized";
  }
  if (!current) {
    return "no-local-run";
  }
  // Registered after the cancel. Aborted = the cancelled stream itself (the
  // cancel landed while it was still setting up and its finalization is
  // hanging). Not aborted = the user already started a new turn.
  return current.registeredAt >= cancelledAt &&
    !current.controller.signal.aborted
    ? "newer-stream"
    : "stuck-local";
}

/**
 * Cancel a stream without a thread row, then after the reap delay
 * emit stream-finished unless the run finalized or a newer stream took over.
 */
export function cancelRowlessStream(params: {
  threadId: string;
  user: JwtPayloadType;
  logger: EndpointLogger;
  emitFinished: (rootFolderId: DefaultFolderId) => void;
  deliver?: typeof StreamControl.deliver;
  reapDelayMs?: number;
}): LocalCancelResult {
  const { threadId, user, logger, emitFinished } = params;
  const reapDelayMs = params.reapDelayMs ?? ORPHAN_REAP_DELAY_MS;
  const cancelledAt = Date.now();
  const ownerKey = user.isPublic ? user.leadId : user.id;
  const local = deliverStreamCancel(threadId, user, logger, {
    deliver: params.deliver,
    ownerKey,
  });
  logger.info("[Cancel] Rowless cancel signal delivered", {
    threadId,
    localRun: local.run !== null,
  });

  setTimeout(() => {
    try {
      const current = LocalStreamRuns.get(threadId);
      const owned = current?.ownerKey === ownerKey ? current : null;
      const rootFolderId = owned?.rootFolderId ?? DefaultFolderId.INCOGNITO;
      // Without an owned local run the cancel names only the thread id. A
      // stored thread still pending creation (private, background, remote:
      // its row is written after the stream POST was accepted) listens on
      // its own root's channel, not incognito's: unlock every account-scoped
      // root of the requester. Shared/public channels are resource channels
      // other viewers share, never unlocked from a rowless cancel. Prod
      // e3IQmtPa/M8jsmzA1: rowless non-incognito threads, cancel acknowledged,
      // stream-finished never arrived and the client's safety timeout fired.
      const fallbackRoots = owned
        ? [owned.rootFolderId]
        : Object.values(DefaultFolderId).filter(
            (root) => !messagesUseResourceChannel(root),
          );
      const decision = decideIncognitoReap({
        cancelled: local.run,
        current: owned,
        cancelledAt,
      });
      if (decision === "finalized" || decision === "newer-stream") {
        return;
      }
      if (decision === "stuck-local") {
        logger.warn(
          "[Cancel] Rowless run did not finalize after cancel - emitting stream-finished",
          {
            threadId,
            runId: owned?.runId ?? null,
            rootFolderId,
            registeredAtCancel: local.run !== null,
            streamFailureEvidence: localCancelEvidence(
              local,
              owned,
              cancelledAt,
            ),
            elapsedMs: Date.now() - cancelledAt,
            reapDelayMs,
          },
        );
      } else {
        // Most cancels land here only when the run lived elsewhere; its own
        // finalizer already emitted, and a second stream-finished is a no-op
        // on the client. When it did NOT (signal missed), this unlocks the UI.
        logger.debug(
          "[Cancel] Incognito cancel with no local run - emitting fallback stream-finished",
          { threadId, reapDelayMs },
        );
      }
      for (const root of fallbackRoots) {
        emitFinished(root);
      }
    } catch (error) {
      logger.error("[Cancel] Rowless reap failed", {
        threadId,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }, reapDelayMs);

  return local;
}
