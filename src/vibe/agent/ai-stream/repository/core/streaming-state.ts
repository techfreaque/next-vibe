/**
 * Thread streaming-state — the SINGLE owner of streaming-state transitions.
 *
 * A thread's `streamingState` (idle / streaming / waiting) is read by three
 * independent client views, each on its own WS channel keyed differently:
 *
 *   - messages-get     → the OPEN thread view (keyed by threadId + rootFolderId)
 *   - threads-get      → the sidebar LIST (keyed by rootFolderId + subFolderId)
 *   - folder-contents  → the folder tree (keyed by rootFolderId)
 *
 * Before this module, transitions were scattered (setup, clearStreamingState,
 * setStreamingStateWaiting, claimRevivalSlot, escalation, revival) and each
 * hand-rolled a partial emit — several skipped channels entirely and ALL of
 * them hardcoded `subFolderId: null`, so a thread living in a SUBFOLDER (e.g.
 * PRIVATE/cheap) never received its own state changes on the sidebar list.
 * That is the incoherence: the DB said "streaming" while the list showed idle,
 * or a finished thread stayed spinning forever in a subfolder view.
 *
 * `emitStreamingState` fixes it in ONE place: it fans the change out on all
 * three channels using the thread's REAL `folderId` as the list subFolderId, so
 * every subscribed view converges on the DB truth. `transitionStreamingState`
 * pairs the DB write with the emit for callers that own the write too.
 */

import "server-only";

import { and, eq, exists, isNull, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { ResolvedRelayContext } from "next-vibe/realtime/core/relay-context";
import { BACKGROUND_AGENT_RUN_PREFIX } from "next-vibe/tasks/background-agent/constants";
import {
  backgroundAgentDeliveries,
  backgroundAgentMains,
} from "next-vibe/tasks/background-agent/db";

import { DefaultFolderId } from "../../../../core/execution-context";
import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import { createFolderContentsEmitter } from "../../../chat/folder-contents/[rootFolderId]/emitter";
import { createMessagesGetEmitter } from "../../../chat/threads/[threadId]/messages/emitter";
import { createThreadsGetEmitter } from "../../../chat/threads/emitter";
import { registerOwnedRun, releaseOwnedRun } from "./run-heartbeat";

export interface BackgroundStreamClaim {
  threadId: string;
  runId: string;
  folderId: string | null;
  replacedRunId?: string;
  restoreState: ThreadStreamingState.IDLE | ThreadStreamingState.WAITING;
}

/**
 * Take or adopt the main's stream before intake has any side effects. An
 * adopted occurrence uses its attempt UUID as the normal stream run ID.
 * The scheduler's reservation, the thread claim and durable event are checked
 * together on the same thread row lock used by pulse.
 */
export async function claimBackgroundMainStream(params: {
  threadId: string;
  user: JwtPayloadType;
  logger: EndpointLogger;
  occurrence?: { attemptId: string; messageId: string };
  userMessageId?: string;
  fromQueue?: boolean;
  toolRevival?: boolean;
  canResumeWaiting?: boolean;
}): Promise<
  | {
      status: "unmanaged" | "busy" | "lost" | "duplicate";
    }
  | {
      status: "claimed";
      claim: BackgroundStreamClaim;
    }
> {
  const { threadId, user, logger, occurrence } = params;
  const expected = occurrence
    ? `${BACKGROUND_AGENT_RUN_PREFIX}${occurrence.attemptId}`
    : undefined;
  const result = await db.transaction(async (tx) => {
    const [thread] = await tx
      .select({
        ownerId: chatThreads.userId,
        folderId: chatThreads.folderId,
        streamingRunId: chatThreads.streamingRunId,
        state: chatThreads.streamingState,
      })
      .from(chatThreads)
      .where(
        and(
          eq(chatThreads.id, threadId),
          eq(chatThreads.rootFolderId, DefaultFolderId.BACKGROUND),
          isNull(chatThreads.parentThreadId),
          isNull(chatThreads.originInstanceId),
          isNull(chatThreads.loopInstanceId),
          eq(chatThreads.archived, false),
          exists(
            tx
              .select({ one: sql`1` })
              .from(backgroundAgentMains)
              .where(
                and(
                  eq(backgroundAgentMains.threadId, chatThreads.id),
                  eq(backgroundAgentMains.ownerId, chatThreads.userId),
                ),
              ),
          ),
        ),
      )
      .for("no key update");
    if (!thread) {
      return occurrence ? "lost" : "unmanaged";
    }
    if (params.userMessageId && !params.fromQueue && !occurrence) {
      const [existing] = await tx
        .select({ id: chatMessages.id })
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.id, params.userMessageId),
            eq(chatMessages.threadId, threadId),
            eq(chatMessages.role, ChatMessageRole.USER),
          ),
        );
      if (existing) {
        return "duplicate";
      }
    }

    let replacedRunId: string | undefined;
    if (occurrence) {
      if (
        user.isPublic ||
        thread.ownerId !== user.id ||
        thread.state !== ThreadStreamingState.STREAMING ||
        thread.streamingRunId !== expected
      ) {
        return "lost";
      }
      const [delivery] = await tx
        .select({ id: backgroundAgentDeliveries.id })
        .from(backgroundAgentDeliveries)
        .where(
          and(
            eq(backgroundAgentDeliveries.id, occurrence.messageId),
            eq(backgroundAgentDeliveries.threadId, threadId),
            eq(backgroundAgentDeliveries.ownerId, user.id),
            eq(backgroundAgentDeliveries.attemptId, occurrence.attemptId),
            isNull(backgroundAgentDeliveries.consumedAt),
          ),
        );
      if (!delivery) {
        return "lost";
      }
    } else if (
      thread.state !== ThreadStreamingState.IDLE &&
      !(
        thread.state === ThreadStreamingState.WAITING && params.canResumeWaiting
      )
    ) {
      // The tool revival repository can already own a separate revival slot.
      // Leave that path intact, but never let it adopt a scheduler's token.
      if (
        params.toolRevival &&
        thread.state === ThreadStreamingState.STREAMING &&
        thread.streamingRunId &&
        !thread.streamingRunId.startsWith(BACKGROUND_AGENT_RUN_PREFIX)
      ) {
        const [scheduled] = await tx
          .select({ id: backgroundAgentDeliveries.id })
          .from(backgroundAgentDeliveries)
          .where(
            and(
              eq(backgroundAgentDeliveries.threadId, threadId),
              sql`${backgroundAgentDeliveries.attemptId}::text = ${thread.streamingRunId}`,
              isNull(backgroundAgentDeliveries.consumedAt),
            ),
          );
        if (scheduled) {
          return "busy";
        }
        replacedRunId = thread.streamingRunId;
      } else {
        return "busy";
      }
    }

    const runId = occurrence?.attemptId ?? crypto.randomUUID();
    const now = new Date();
    const [claimed] = await tx
      .update(chatThreads)
      .set({
        streamingState: ThreadStreamingState.STREAMING,
        streamingRunId: runId,
        streamingHeartbeatAt: now,
        updatedAt: now,
      })
      .where(
        and(
          eq(chatThreads.id, threadId),
          eq(chatThreads.streamingState, thread.state),
          thread.streamingRunId === null
            ? isNull(chatThreads.streamingRunId)
            : eq(chatThreads.streamingRunId, thread.streamingRunId),
        ),
      )
      .returning({ id: chatThreads.id });
    if (!claimed) {
      return occurrence ? "lost" : "busy";
    }
    return {
      threadId,
      runId,
      folderId: thread.folderId,
      replacedRunId,
      restoreState:
        thread.state === ThreadStreamingState.WAITING
          ? ThreadStreamingState.WAITING
          : ThreadStreamingState.IDLE,
    } satisfies BackgroundStreamClaim;
  });
  if (typeof result === "string") {
    return { status: result };
  }
  registerOwnedRun(result.runId, threadId, logger);
  if (expected) {
    releaseOwnedRun(expected);
  }
  if (result.replacedRunId) {
    releaseOwnedRun(result.replacedRunId);
  }
  return { status: "claimed", claim: result };
}

/** Undo only our own early claim when intake or setup never reaches a turn. */
export async function releaseBackgroundMainStream(
  claim: BackgroundStreamClaim,
  user: JwtPayloadType,
  logger: EndpointLogger,
): Promise<ThreadStreamingState | null> {
  releaseOwnedRun(claim.runId);
  const [released] = await db
    .update(chatThreads)
    .set({
      streamingState: sql`CASE
      WHEN ${chatThreads.streamingState} = ${ThreadStreamingState.WAITING}
      THEN ${ThreadStreamingState.WAITING}
      ELSE ${claim.restoreState}
    END`,
      streamingRunId: null,
      streamingHeartbeatAt: null,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(chatThreads.id, claim.threadId),
        eq(chatThreads.streamingRunId, claim.runId),
      ),
    )
    .returning({ state: chatThreads.streamingState });
  if (released) {
    await emitStreamingState({
      threadId: claim.threadId,
      state: released.state,
      user,
      logger,
      rootFolderId: DefaultFolderId.BACKGROUND,
      subFolderId: claim.folderId,
    });
  }
  return released?.state ?? null;
}

/** Canonical finalization has already cleared ownership. Never touch a new run. */
export async function clearSettledBackgroundHeartbeat(
  threadId: string,
): Promise<void> {
  await db
    .update(chatThreads)
    .set({ streamingHeartbeatAt: null })
    .where(
      and(eq(chatThreads.id, threadId), isNull(chatThreads.streamingRunId)),
    );
}

/** Everything the 3-channel fan-out needs. When rootFolderId/subFolderId are
 *  omitted they are loaded from the thread row (one round-trip). */
export interface StreamingStateEmit {
  threadId: string;
  state: ThreadStreamingState;
  logger: EndpointLogger;
  user: JwtPayloadType;
  /** Root folder for channel routing — loaded from the thread when omitted. */
  rootFolderId?: DefaultFolderId | null;
  /** The thread's own folderId — the list channel's subFolderId. Loaded from
   *  the thread when omitted (`null` = a root-level thread). */
  subFolderId?: string | null;
  updatedAt?: Date;
  resolvedRelayContext?: ResolvedRelayContext;
}

/**
 * Fan a streaming-state change out on ALL three channels a client may watch,
 * routed to the thread's REAL folder so subfolder views converge too. Emit
 * only — the DB write is the caller's (or use transitionStreamingState).
 */
export async function emitStreamingState(
  params: StreamingStateEmit,
): Promise<void> {
  const { threadId, state, logger, user, resolvedRelayContext } = params;

  // Resolve channel routing from the thread when the caller didn't supply it.
  let rootFolderId = params.rootFolderId;
  let subFolderId = params.subFolderId;
  if (rootFolderId === undefined || subFolderId === undefined) {
    const [row] = await db
      .select({
        rootFolderId: chatThreads.rootFolderId,
        folderId: chatThreads.folderId,
      })
      .from(chatThreads)
      .where(eq(chatThreads.id, threadId))
      .limit(1);
    if (rootFolderId === undefined) {
      rootFolderId = row?.rootFolderId ?? null;
    }
    if (subFolderId === undefined) {
      subFolderId = row?.folderId ?? null;
    }
  }
  const effectiveRoot = rootFolderId ?? DefaultFolderId.PRIVATE;
  const updatedAt = params.updatedAt ?? new Date();

  // The list-row shape shared by threads-get + folder-contents.
  const listRow = {
    id: threadId,
    streamingState: state,
    updatedAt,
  };

  // 1. OPEN thread view (messages-get) — keyed by threadId + rootFolderId.
  createMessagesGetEmitter(logger, user, {
    threadId,
    rootFolderId: effectiveRoot,
    resolvedRelayContext,
  })("streaming-state-changed", {
    responseData: { streamingState: state },
  });

  // 2. Sidebar LIST (threads-get) — keyed by rootFolderId + subFolderId. The
  //    thread's REAL folderId is the subFolderId (was hardcoded null before).
  createThreadsGetEmitter(logger, user, {
    rootFolderId: effectiveRoot,
    subFolderId: subFolderId ?? null,
    resolvedRelayContext,
  })("streaming-state-changed", {
    responseData: { threads: [listRow] },
  });

  // 3. Folder tree (folder-contents) — target the thread's OWN folder channel
  //    (subFolderId) so a nested-folder viewer gets the update, and carry the
  //    `type`/`rootFolderId` discriminators so a not-yet-cached thread doesn't
  //    merge as a partial stub.
  if (rootFolderId) {
    createFolderContentsEmitter(logger, user, rootFolderId, {
      subFolderId: subFolderId ?? null,
      resolvedRelayContext,
    })("streaming-state-changed", {
      responseData: {
        items: [
          {
            ...listRow,
            type: "thread" as const,
            rootFolderId: effectiveRoot,
            folderId: subFolderId ?? null,
          },
        ],
      },
    });
  }
}

/**
 * Write the streaming state to the DB AND fan the change out (emitStreamingState).
 * The one call every transition owner uses so DB truth and every client view
 * never diverge. Returns the resolved channel routing for callers that reuse it.
 */
export async function transitionStreamingState(params: {
  threadId: string;
  state: ThreadStreamingState;
  logger: EndpointLogger;
  user: JwtPayloadType;
  /** Ownership token to stamp/clear alongside the state (streaming_run_id). */
  streamingRunId?: string | null;
  resolvedRelayContext?: ResolvedRelayContext;
}): Promise<{
  rootFolderId: DefaultFolderId | null;
  subFolderId: string | null;
}> {
  const {
    threadId,
    state,
    logger,
    user,
    streamingRunId,
    resolvedRelayContext,
  } = params;
  const updatedAt = new Date();
  // Taking a STREAMING claim: stamp its first heartbeat in the same write and
  // keep beating while this process owns it (see run-heartbeat.ts).
  const claimsRun =
    state === ThreadStreamingState.STREAMING &&
    typeof streamingRunId === "string";
  const [row] = await db
    .update(chatThreads)
    .set({
      streamingState: state,
      updatedAt,
      ...(streamingRunId !== undefined ? { streamingRunId } : {}),
      ...(claimsRun ? { streamingHeartbeatAt: updatedAt } : {}),
    })
    .where(eq(chatThreads.id, threadId))
    .returning({
      rootFolderId: chatThreads.rootFolderId,
      folderId: chatThreads.folderId,
    });

  const rootFolderId = row?.rootFolderId ?? null;
  const subFolderId = row?.folderId ?? null;
  if (claimsRun && row) {
    registerOwnedRun(streamingRunId, threadId, logger);
  }
  await emitStreamingState({
    threadId,
    state,
    logger,
    user,
    rootFolderId,
    subFolderId,
    updatedAt,
    resolvedRelayContext,
  });
  return { rootFolderId, subFolderId };
}
