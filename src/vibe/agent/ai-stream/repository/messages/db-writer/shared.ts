/**
 * Shared constants, types, and small pure helpers for the db-writer modules.
 */

import "server-only";

import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { databaseFailureName } from "next-vibe/database/error-diagnostics";
import { Environment } from "next-vibe/env/env-util";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";
import { LIVE_TEXT_WRITE_INTERVAL_MS } from "next-vibe/unified-ui/hooks/live-text";

import type { CreditsT } from "@/credits/i18n";

import type { ToolExecutionContext } from "../../../../../core/execution-context";
import { findDeletedThreadNamespaces } from "../../../../chat/storage/storage-purge/thread-deletion";
import type { MessagesWsEmit } from "../../../../chat/threads/[threadId]/messages/emitter";
import type { ParentWriteEvidence } from "../../../../chat/threads/[threadId]/messages/repository/missing-parent";
import type { AbortReason } from "../../run-state/constants";
import type { DeductAndEmitCreditsParams } from "./credits";

/** Callback for emitting thread-title-updated to sidebar channels. */
export type EmitThreadTitleFn = (threadId: string, title: string) => void;

/** The values every method reaches through `this.deps` (constructor args). */
export interface WriterDeps {
  readonly isIncognito: boolean;
  readonly logger: EndpointLogger;
  readonly creditsT: CreditsT;
  readonly locale: CountryLanguage;
  readonly wsEmit: MessagesWsEmit;
  readonly emitTitle: EmitThreadTitleFn;
}

/** The throttle-engine surface the db-writer modules reach through the writer state. */
export interface ThrottleEngineView {
  advanceQueuedMessages(threadId: string, newParentId: string): void;
  scheduleUpdate(messageId: string, content: string): void;
  flush(messageId: string): Promise<void>;
  /** What the chat still misses, by message, with the reason. */
  readonly unsaved: ReadonlyMap<string, string>;
  noteUnsaved(messageId: string, reason: string): void;
  noteSaved(messageId: string): void;
  writeContentAndTokens(
    messageId: string,
    content: string,
    tokens: {
      promptTokens: number | null;
      completionTokens: number | null;
      finishReason: string | null;
      cachedInputTokens?: number | null;
      cacheWriteTokens?: number | null;
      timeToFirstToken?: number | null;
      creditCost?: number | null;
      reasoningSignature?: string;
      reasoningRedactedData?: string;
    },
  ): Promise<void>;
}

/**
 * The mutable state/deps view of MessageDbWriter that the extracted db-writer
 * modules operate on. The class satisfies this structurally - method bodies
 * moved to db-writer/ modules take this view instead of `this`.
 */
export interface DbWriterState {
  readonly deps: WriterDeps;
  readonly engine: ThrottleEngineView;
  /** Tracks the last assistant message ID written - used by headless callers */
  lastAssistantMessageId: string | null;
  /** Tracks the final text content of the last assistant message - populated even in incognito */
  lastAssistantContent: string | null;
  /** Tracks the URL of the last generated media (image/audio/video) - used by headless callers */
  lastGeneratedMediaUrl: string | null;
  /** Running total of credits deducted during this stream - used by headless callers to report cost */
  totalCreditsDeducted: number;
  /** What the wallets lost of it: free credits keep the lower price. */
  totalCreditsCharged: number;
  /**
   * Live credit holds of this turn's model requests (one per provider call,
   * see loop/credit-holds.ts). The turn's model charge settles them in its
   * debit (settlesTurnHolds); whatever is left when the loop ends is released.
   */
  creditHoldIds: string[];
  /** Tracks the thread ID of the last assistant message - used for embedding sync */
  lastThreadId: string | null;
  /**
   * Count of DB writes this stream dropped because its thread no longer exists
   * (deleted mid-stream). See noteThreadGoneWrite.
   */
  threadGoneWrites: number;
  /**
   * Message rows this stream successfully wrote. Distinguishes "thread was
   * deleted mid-stream" (earlier writes landed) from "thread never existed /
   * wrong threadId" (nothing ever landed) when a write hits a missing thread.
   */
  landedWrites: number;
  /**
   * Message rows this run wrote (or the turn parent it started from), keyed by
   * id: which writer, the parent it asked for, and whether the insert landed.
   * parentWriteEvidence reads it when a later write cannot find its parent.
   */
  runMessages: Map<string, RunMessageWrite>;
  /**
   * Length of the text sent to pages so far, per message still being written.
   * The next delta starts there.
   */
  readonly sentLengths: Map<string, number>;
  /** 0-based step of the run, advanced at every finish-step. */
  stepIndex: number;
  /** 1-based provider attempt of the current step (a retry adds one). */
  stepAttempt: number;
  /**
   * Aborts the owning stream. Called on the first write that finds the thread
   * row gone: every later write would be dropped too, so the loop must not keep
   * calling (and billing) tools. Wired by the stream runner; this is the
   * guaranteed stop - the thread-delete cancel signal only reaches streams on
   * the deleting user's own control channel.
   */
  onThreadGone: (() => void) | null;
  /**
   * Set once a credit deduction failed even after a retry. The turn's output
   * already reached the user and cannot be taken back, so billing fails
   * closed by stopping the stream before any further billed step or tool.
   */
  billingFailed: boolean;
  /** Aborts the owning stream on billing failure (wired by the stream runner). */
  onBillingFailed: (() => void) | null;
  /**
   * Aborts the owning stream when the task guard trips (budget cap, turn /
   * tool-call ceiling). Only set for background-task streams (cronTaskId).
   */
  onTaskGuardTripped:
    | ((
        reason: AbortReason.BUDGET_EXCEEDED | AbortReason.TASK_WATCHDOG,
        detail: string,
      ) => void)
    | null;
  /**
   * In-flight embed of the just-written assistant message. Fired at content-done
   * (write time), awaited by the next step's cortex refresh so the mid-step
   * search sees this turn's assistant vector without re-embedding a query.
   * Best-effort: rejections are swallowed at the await site.
   */
  assistantEmbedPromise: Promise<void> | null;
  /** Stream context (its threadId) — binds the write-time embed to the fixture chain. */
  readonly toolExecutionContext: ToolExecutionContext;
  /**
   * Set for a background summary run: every charge is collected here instead
   * of debited, and the turn that uses the summary bills it (charge at use).
   */
  deferredCharges: DeductAndEmitCreditsParams[] | null;
  /** Every tool call of this turn that ended, for `deliveredBy`. */
  readonly finishedCalls: {
    toolName: string;
    targetToolName: string | undefined;
    succeeded: boolean;
  }[];
}

/** One row this run wrote (see DbWriterState.runMessages). */
export interface RunMessageWrite {
  kind: NonNullable<ParentWriteEvidence["parentWrittenThisRun"]>;
  parentId: string | null;
  landed: boolean | null;
}

/** Record a write of this run (landed: whether the insert succeeded). */
export function noteRunMessageWrite(
  w: Pick<DbWriterState, "runMessages">,
  messageId: string,
  write: RunMessageWrite,
): void {
  w.runMessages.set(messageId, write);
}

/** Deepest chain walk: a run never writes more rows than this. */
const MAX_RUN_ANCESTORS = 200;

/**
 * Everything the run knows about parentId, for the parent-miss log and the
 * same-branch fallback (MessagesRepository resolveMissingParent).
 */
export function parentWriteEvidence(
  w: DbWriterState,
  parentId: string | null,
): ParentWriteEvidence {
  const own = parentId ? w.runMessages.get(parentId) : undefined;
  const runAncestorIds: string[] = [];
  const seen = new Set<string>(parentId ? [parentId] : []);
  let cursor = own?.parentId ?? null;
  while (
    cursor &&
    !seen.has(cursor) &&
    runAncestorIds.length < MAX_RUN_ANCESTORS
  ) {
    seen.add(cursor);
    runAncestorIds.push(cursor);
    cursor = w.runMessages.get(cursor)?.parentId ?? null;
  }
  return {
    parentWrittenThisRun: own?.kind ?? null,
    parentLandedThisRun: own?.landed ?? null,
    runAncestorIds,
    stepIndex: w.stepIndex,
    providerAttempt: w.stepAttempt,
  };
}

/**
 * After this many dropped writes the stream is clearly still running against a
 * deleted thread - the thread delete should have cancelled it.
 */
const THREAD_GONE_RUNAWAY_THRESHOLD = 5;

async function wasThreadDeleted(
  w: DbWriterState,
  threadId: string,
): Promise<boolean> {
  try {
    return (await findDeletedThreadNamespaces(db, [threadId])).has(
      threadId.toLowerCase(),
    );
  } catch (err) {
    w.deps.logger.error("[MessageDbWriter] Thread tombstone lookup failed", {
      threadId,
      error: databaseFailureName(parseError(err)),
    });
    return false;
  }
}

/**
 * Record a write dropped because the stream's thread row does not exist.
 *
 * A delete leaves its tombstone in the same transaction that removes the
 * thread, so a tombstone proves that somebody deleted the chat and nothing
 * failed. Without one the first occurrence per stream is a warning whose
 * `reason` tells the bugs apart: "write-targets-other-thread" (error) when the
 * write's threadId is not the stream's own, else the row existed at setup
 * (ensureThread) and vanished since, "deleted-mid-stream" after a write of
 * THIS stream landed and "deleted-before-first-write" when none had yet.
 * The first drop also stops the stream (onThreadGone). Further drops (writes
 * already in flight) are counted (debug) and re-surfaced as a warning once the
 * count shows the stream kept running against the gone thread anyway.
 */
export async function noteThreadGoneWrite(
  w: DbWriterState,
  write: string,
  meta: {
    threadId: string;
    messageId: string;
    userId?: string;
    toolName?: string;
  },
): Promise<void> {
  w.threadGoneWrites++;
  // Setup verified (ensureThread) the stream's own thread row before the loop
  // started, so a miss on THAT id means the row vanished afterwards. A miss on
  // any other id is a routing bug in the caller, never a delete.
  const streamThreadId = w.toolExecutionContext.threadId;
  const reason =
    streamThreadId !== undefined && meta.threadId !== streamThreadId
      ? "write-targets-other-thread"
      : w.landedWrites > 0
        ? "deleted-mid-stream"
        : "deleted-before-first-write";
  const evidence = {
    ...meta,
    write,
    reason,
    streamThreadId: streamThreadId ?? null,
    landedWritesThisStream: w.landedWrites,
    runId: w.toolExecutionContext.streamRunId ?? null,
    alreadyAborted: w.toolExecutionContext.abortSignal.aborted,
    hasThreadGoneHandler: w.onThreadGone !== undefined,
    droppedWrites: w.threadGoneWrites,
    lastAssistantMessageId: w.lastAssistantMessageId,
    refusalDetail: {
      hasBoundStreamThread: streamThreadId !== undefined,
      hasBoundRun: w.toolExecutionContext.streamRunId !== undefined,
      hasParentToolCall: w.toolExecutionContext.callerToolCallId !== undefined,
      abortReasonType: w.toolExecutionContext.abortSignal.aborted
        ? typeof w.toolExecutionContext.abortSignal.reason
        : null,
    },
  };
  if (w.threadGoneWrites === 1) {
    if (reason === "write-targets-other-thread") {
      w.deps.logger.error(
        "[MessageDbWriter] Thread row missing mid-stream, dropping write - stopping stream",
        evidence,
      );
    }
    w.onThreadGone?.();
    if (reason !== "write-targets-other-thread") {
      if (await wasThreadDeleted(w, meta.threadId)) {
        w.deps.logger.info(
          OperationalOutcome.CHAT_DELETED_DURING_RUN_WRITE,
          evidence,
        );
      } else {
        w.deps.logger.warn(
          "[MessageDbWriter] Thread row missing mid-stream, dropping write - stopping stream",
          evidence,
        );
      }
    }
  } else if (w.threadGoneWrites === THREAD_GONE_RUNAWAY_THRESHOLD) {
    w.deps.logger.warn(
      "[MessageDbWriter] Stream still writing to a missing thread - it was not cancelled",
      evidence,
    );
  } else {
    w.deps.logger.debug(
      "[MessageDbWriter] Thread row missing mid-stream, dropping write",
      evidence,
    );
  }
}

/**
 * Throttle window in ms - coalesces content updates to same message so rapid
 * token deltas don't hammer the DB in prod. Collapses to 0 under `test` (fixture
 * replay): there is no DB-hammering concern in a test run, and the timer added
 * dead wall-clock to every replayed turn. The browser waits this long between
 * two reads for text its page lacks (unified-ui/hooks/live-text.ts).
 */
export const THROTTLE_MS =
  coreEnv.NODE_ENV === Environment.TEST ? 0 : LIVE_TEXT_WRITE_INTERVAL_MS;

export interface PendingWrite {
  messageId: string;
  content: string;
  timer: ReturnType<typeof setTimeout> | null;
  inflightPromise: Promise<void> | null;
}
