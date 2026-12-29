/**
 * Turn admission: the one place that decides who runs a stored thread next.
 *
 * Under the thread's row lock a send either takes the thread or waits, and a
 * finished turn hands the thread to the oldest waiting message. Taking the
 * thread is the streaming claim itself, so no other request can pass between
 * the decision and the run it starts. Before, a send read the state here and
 * claimed the thread about a second later in setup: a send in the gap between
 * two turns saw an idle thread, started, and was then cancelled as "replaced"
 * by the queued message's own start (2026-12-27: stored, never answered).
 *
 * Every way into a stored thread ends here: a send waits or takes it
 * (admitSend), a retry, edit, confirmation or revival takes it over
 * (admitReplacing), an ending run passes it to its follow-up (passThread) or to
 * the next waiting message (takeNextQueued). A new thread is inserted with its
 * run's claim. A thread whose loop runs on another instance is admitted there.
 *
 * Three rules keep every message answered, in the order it was sent:
 * - A send never passes a message that already waits.
 * - Whoever stores a waiting message, or ends a run, calls
 *   processNextQueuedMessage afterwards. It takes the message only from a free
 *   thread, so either that call or the running turn's end starts it.
 * - A taken message keeps its queue data until its run is accepted, so a start
 *   that dies goes back to the queue (queued-start).
 */

import "server-only";

import { and, asc, eq, exists, isNull, type SQL, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { DbTransaction } from "next-vibe/database/utils/repository-helpers";
import type { EndpointLogger } from "next-vibe/logger/types";
import { backgroundAgentMains } from "next-vibe/tasks/background-agent/db";

import { DefaultFolderId } from "../../../../core/execution-context";
import {
  CHAT_MESSAGE_COLUMNS,
  type ChatMessage,
  chatMessages,
  chatThreads,
  type MessageMetadata,
} from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import { registerOwnedRun, releaseOwnedRun } from "../run-state/run-heartbeat";
import type { ThreadRunClaim } from "../run-state/streaming-state";
import { releaseQueuedRows } from "./queue-release";

/** The claim a request holds until its stream takes over the thread's state. */
export interface TurnLease {
  claim?: ThreadRunClaim;
  handedOff?: boolean;
  releaseStreamControl?: () => void;
}

/** A turn nothing can refuse any more. */
export interface AcceptedTurn {
  threadId: string;
  /** The message its run writes first. */
  messageId: string;
  /** The run that writes it on this server; absent when none does. */
  runId?: string;
}

interface LockedThread {
  rootFolderId: DefaultFolderId;
  folderId: string | null;
  state: ThreadStreamingState;
  runId: string | null;
}

async function lockThread(
  tx: DbTransaction,
  threadId: string,
): Promise<LockedThread | undefined> {
  const rows = await tx
    .select({
      rootFolderId: chatThreads.rootFolderId,
      folderId: chatThreads.folderId,
      state: chatThreads.streamingState,
      runId: chatThreads.streamingRunId,
    })
    .from(chatThreads)
    .where(eq(chatThreads.id, threadId))
    .for("no key update");
  return rows.at(0);
}

/** The main chat of a background agent, held to its own admission rules. */
export function isBackgroundMain(
  reader: Pick<DbTransaction, "select">,
  threadId: string,
): SQL | undefined {
  return and(
    eq(chatThreads.id, threadId),
    eq(chatThreads.rootFolderId, DefaultFolderId.BACKGROUND),
    isNull(chatThreads.parentThreadId),
    isNull(chatThreads.originInstanceId),
    isNull(chatThreads.loopInstanceId),
    eq(chatThreads.archived, false),
    exists(
      reader
        .select({ one: sql`1` })
        .from(backgroundAgentMains)
        .where(
          and(
            eq(backgroundAgentMains.threadId, chatThreads.id),
            eq(backgroundAgentMains.ownerId, chatThreads.userId),
          ),
        ),
    ),
  );
}

function isWaiting(threadId: string): SQL | undefined {
  return and(
    eq(chatMessages.threadId, threadId),
    eq(chatMessages.role, ChatMessageRole.USER),
    sql`${chatMessages.metadata}->>'isQueued' = 'true'`,
  );
}

/** Whether a stored message of this thread still waits for its turn. */
export async function hasWaitingMessage(
  reader: Pick<DbTransaction, "select">,
  threadId: string,
): Promise<boolean> {
  const rows = await reader
    .select({ id: chatMessages.id })
    .from(chatMessages)
    .where(isWaiting(threadId))
    .limit(1);
  return rows.length > 0;
}

async function takeThread(
  tx: DbTransaction,
  threadId: string,
  thread: LockedThread,
  runId: string = crypto.randomUUID(),
): Promise<ThreadRunClaim> {
  const now = new Date();
  const mains =
    thread.rootFolderId === DefaultFolderId.BACKGROUND
      ? await tx
          .select({ id: chatThreads.id })
          .from(chatThreads)
          .where(isBackgroundMain(tx, threadId))
      : [];
  await tx
    .update(chatThreads)
    .set({
      streamingState: ThreadStreamingState.STREAMING,
      streamingRunId: runId,
      streamingHeartbeatAt: now,
      streamingHeartbeatRunId: runId,
      updatedAt: now,
    })
    .where(eq(chatThreads.id, threadId));
  return {
    threadId,
    runId,
    rootFolderId: thread.rootFolderId,
    folderId: thread.folderId,
    backgroundMain: mains.length > 0,
    replacedRunId: thread.runId ?? undefined,
    restoreState:
      thread.state === ThreadStreamingState.WAITING
        ? ThreadStreamingState.WAITING
        : ThreadStreamingState.IDLE,
  };
}

/**
 * Take the thread for a send, or answer that it has to wait: a run holds the
 * thread, or an earlier message waits. A run that is aborting is replaced.
 */
export async function admitSend(
  threadId: string,
  logger: EndpointLogger,
): Promise<ThreadRunClaim | "wait"> {
  const admitted = await db.transaction(async (tx) => {
    const thread = await lockThread(tx, threadId);
    if (!thread) {
      return "wait";
    }
    const free =
      thread.state === ThreadStreamingState.ABORTING ||
      (thread.state === ThreadStreamingState.IDLE &&
        !(await hasWaitingMessage(tx, threadId)));
    return free ? takeThread(tx, threadId, thread) : "wait";
  });
  if (admitted !== "wait") {
    registerOwnedRun(admitted.runId, threadId, logger);
  }
  return admitted;
}

/**
 * Take the thread whatever runs on it. A retry, an edit, a confirmed tool call
 * or a revival continues from a message it names, so it does not wait behind
 * the running answer: it ends it. The replaced run is read under the same lock
 * that takes the thread, so exactly that run is told to stop.
 *
 * `unlessRunning` answers null while a run writes its answer. A request that
 * can still be refused, for credits or its model, takes only a free thread:
 * a refused retry must not cost the user the answer that was being written.
 */
export async function admitReplacing(
  threadId: string,
  logger: EndpointLogger,
  options: { runId?: string; unlessRunning?: boolean } = {},
): Promise<ThreadRunClaim | null> {
  const claim = await db.transaction(async (tx) => {
    const thread = await lockThread(tx, threadId);
    if (
      !thread ||
      (options.unlessRunning && thread.state === ThreadStreamingState.STREAMING)
    ) {
      return null;
    }
    return takeThread(tx, threadId, thread, options.runId);
  });
  if (claim) {
    registerOwnedRun(claim.runId, threadId, logger);
  }
  return claim;
}

/**
 * Hand the thread from a run that ends here to its own follow-up, without an
 * idle moment in which a new send could start and be cancelled by it. Null
 * when another run took the thread meanwhile.
 */
export async function passThread(params: {
  threadId: string;
  endedRunId: string;
  logger: EndpointLogger;
}): Promise<ThreadRunClaim | null> {
  const { threadId, endedRunId, logger } = params;
  const claim = await db.transaction(async (tx) => {
    const thread = await lockThread(tx, threadId);
    return thread?.runId === endedRunId &&
      thread.state === ThreadStreamingState.STREAMING
      ? takeThread(tx, threadId, { ...thread, runId: null })
      : null;
  });
  if (claim) {
    releaseOwnedRun(endedRunId);
    registerOwnedRun(claim.runId, threadId, logger);
  }
  return claim;
}

/**
 * The last message of the conversation a waiting message was sent into. Its
 * stored parent is where the sender's screen or the running turn's last write
 * left it: a message stored after that write still names the question whose
 * answer it waited for, and would start as a second branch beside the answer.
 */
export async function conversationTip(
  tx: Pick<DbTransaction, "select">,
  threadId: string,
  parentId: string | null,
): Promise<string | null> {
  const settled = sql`message.thread_id = ${threadId}
    AND message.metadata->>'isQueued' IS DISTINCT FROM 'true'`;
  const newestFirst = sql`ORDER BY message.created_at DESC, message.id DESC LIMIT 1`;
  const start = parentId
    ? sql`SELECT ${parentId}::uuid AS id, 0 AS depth`
    : sql`(SELECT message.id, 0 AS depth FROM chat_messages message
        WHERE ${settled} ${newestFirst})`;
  const [tip] = await tx
    .select({ id: chatMessages.id })
    .from(chatMessages)
    .where(
      sql`${chatMessages.id} = (
        WITH RECURSIVE path AS (
          ${start}
          UNION ALL
          SELECT child.id, path.depth + 1
          FROM path
          CROSS JOIN LATERAL (
            SELECT message.id FROM chat_messages message
            WHERE message.parent_id = path.id AND ${settled} ${newestFirst}
          ) child
          WHERE path.depth < 10000
        )
        SELECT id FROM path ORDER BY depth DESC LIMIT 1
      )`,
    );
  return tip?.id ?? null;
}

export interface NextQueuedTurn {
  claim: ThreadRunClaim;
  message: ChatMessage;
  parentId: string | null;
  /** The row's metadata as the chat shows it, without its queue fields. */
  metadata: MessageMetadata;
  startedAt: Date;
}

/**
 * Take the oldest waiting message together with the thread, so its run holds
 * the claim before anyone can see the thread idle with a message waiting.
 * `next` is null while a run holds the thread: that run's end takes it.
 */
export async function takeNextQueued(params: {
  threadId: string;
  logger: EndpointLogger;
  /**
   * The run that just ended here. It may leave the thread waiting for a
   * background result, which does not hold back the next message.
   */
  endedRunId?: string;
}): Promise<{
  released: Awaited<ReturnType<typeof releaseQueuedRows>>;
  next: NextQueuedTurn | null;
}> {
  const { threadId, logger, endedRunId } = params;
  const taken = await db.transaction(async (tx) => {
    const thread = await lockThread(tx, threadId);
    const free =
      thread?.state === ThreadStreamingState.IDLE ||
      (thread?.state === ThreadStreamingState.WAITING &&
        endedRunId !== undefined &&
        (thread.runId === null || thread.runId === endedRunId));
    if (!thread || !free) {
      return { released: [], next: null };
    }
    const startedAt = new Date();
    // A queued message the user already replied under is no longer waiting:
    // the conversation moved on below it. Starting a turn for it would answer
    // an old message nobody just sent and branch the thread off it (prod
    // 2026-12-06: two such ghost turns minutes after a stop).
    const released = await releaseQueuedRows(
      tx,
      threadId,
      "replied-under",
      startedAt,
    );
    const [message] = await tx
      .select(CHAT_MESSAGE_COLUMNS)
      .from(chatMessages)
      .where(isWaiting(threadId))
      .orderBy(asc(chatMessages.createdAt), asc(chatMessages.id))
      .limit(1);
    if (!message) {
      return { released, next: null };
    }
    const parentId = await conversationTip(tx, threadId, message.parentId);
    const claim = await takeThread(tx, threadId, thread);
    const starting: MessageMetadata = {
      ...message.metadata,
      // The reply ended before a next step read it: it runs as its own turn.
      queueDelivery: "after-reply",
      startingRunId: claim.runId,
      startAttempts: (message.metadata?.startAttempts ?? 0) + 1,
    };
    delete starting.isQueued;
    const metadata = { ...starting };
    delete metadata.queuedSettings;
    delete metadata.startingRunId;
    delete metadata.startAttempts;
    await tx
      .update(chatMessages)
      .set({
        parentId,
        metadata: starting,
        // The UI sorts by createdAt: place the message after the reply it
        // waited for, not at its original send time.
        createdAt: startedAt,
        updatedAt: startedAt,
      })
      .where(eq(chatMessages.id, message.id));
    return {
      released,
      next: { claim, message, parentId, metadata, startedAt },
    };
  });
  if (taken.next) {
    registerOwnedRun(taken.next.claim.runId, threadId, logger);
  }
  return taken;
}
