/**
 * AI Stream revival — the whole async-result delivery + finalize story, in
 * narrative order: wake-up channel → live-stream injection → deferred insert →
 * post-stream revival batch → stream-finished emit.
 */

import "server-only";

import type { ModelMessage } from "ai";
import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import type { WidgetData } from "next-vibe/core/utils/json";
import { db } from "next-vibe/database";
import { noteFollowUpTurn } from "next-vibe/execute-tool/repository/background-calls";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { ResolvedRelayContext } from "next-vibe/realtime/core/relay-context";
import type { EmitResult } from "next-vibe/realtime/core/structured-events";

import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "../../../../core/execution-context";
import { chatMessages, chatThreads, type ToolCall } from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import { createFolderContentsEmitter } from "../../../chat/folder-contents/[rootFolderId]/emitter";
import { chatMediaNames } from "../../../chat/storage/chat-media-names";
import {
  createMessagesEmitter,
  createMessagesGetEmitter,
} from "../../../chat/threads/[threadId]/messages/emitter";
import { createThreadsGetEmitter } from "../../../chat/threads/emitter";
import type { FavoriteConfig } from "../../../skills/favorites/db";
import type { ChatModelId, ChatModelOption } from "../../models";
import type { AiStreamPostRequestOutput } from "../../stream/definition";
import type { AiStreamT } from "../../stream/i18n";
import { createFixtureFetch } from "../../testing/fetch-cache";
import { withCreditsLeft } from "../context/live-tool-output";
import {
  buildToolResultOutput,
  toolOutputForModel,
} from "../context/tool-output";
import { walkToLeafMessage } from "../context/tree-walk";
import { noteRunMessageWrite } from "../messages/db-writer/shared";
import { buildSseMessageRow } from "../messages/db-writer/sse-row";
import { type ToolExecutionContextImpl } from "../run-state/stream";
import {
  releaseThreadRun,
  type ThreadRunClaim,
} from "../run-state/streaming-state";
import type { HeadlessAiStreamResult } from "../setup/setup";
import { deliverRemoteWakeUp, listenForRemoteWakeUps } from "./wake-up-signal";

/**
 * Wake-up signal helpers.
 *
 * resume-stream calls publishWakeUpSignal() when a wakeUp tool result is ready.
 * The live AI stream subscribes via subscribeWakeUpSignal() during execution.
 * On signal it stores the payload and yields after the current step finishes.
 * The live stream then inserts the deferred message itself in its finally block —
 * this prevents concurrent-insertion race conditions since only one live stream
 * runs per thread.
 *
 * Across processes and HA nodes the wake-up rides the keyed signal
 * transport with an ack (wake-up-signal.ts); this process's handlers are
 * called directly.
 */

export interface WakeUpPayload {
  toolMessageId: string;
  authorId: string | null;
  originalSequenceId: string | null;
  originalToolCall: ToolCall;
  wakeUpResult: WidgetData | undefined;
  wakeUpStatus: string | undefined;
  resolvedModel: ChatModelId;
  resolvedSkill: string;
  leafMessageId: string | undefined;
  favoriteId: string | undefined;
}

/** This process's live streams: threadId → handler. */
const wakeUpHandlers = new Map<string, (payload: WakeUpPayload) => void>();

/**
 * Subscribe this live stream to wake-up signals for the given thread, from
 * this process and from every other one. Returns an unsubscribe function -
 * MUST be called when the stream ends.
 */
export function subscribeWakeUpSignal(
  threadId: string,
  user: JwtPayloadType,
  logger: EndpointLogger,
  handler: (payload: WakeUpPayload) => void,
): () => void {
  wakeUpHandlers.set(threadId, handler);
  const stopRemote = listenForRemoteWakeUps({
    threadId,
    user,
    logger,
    handler,
  });
  return () => {
    if (wakeUpHandlers.get(threadId) === handler) {
      wakeUpHandlers.delete(threadId);
    }
    stopRemote();
  };
}

/**
 * Publish a wake-up signal for the given thread.
 * Called by resume-stream when a wakeUp deferred result is ready and isStreaming=true.
 * The live stream handles deferred insertion - no insertion happens here.
 * True when a live stream took it (here, or acked from another process or
 * node); false sends the caller to the dead-stream revival.
 */
export async function publishWakeUpSignal(
  threadId: string,
  payload: WakeUpPayload,
  user: JwtPayloadType,
  logger: EndpointLogger,
): Promise<boolean> {
  const handler = wakeUpHandlers.get(threadId);
  if (handler) {
    handler(payload);
    return true;
  }
  return deliverRemoteWakeUp({ threadId, payload, user, logger });
}
/**
 * Live-stream wakeUp result injection — the spec's "stream still running:
 * result injected into current turn as next step" path.
 *
 * When a wakeUp task completes while the dispatching stream is STILL RUNNING,
 * the result must reach the model inside the SAME agent loop — not via a fresh
 * headless revival turn. A fresh turn re-presents the original user
 * instruction as the active prompt, and a tool-primed model re-dispatches the
 * tool in a loop (the relay wakeUp cascade). Injection instead:
 *
 *   1. Inserts the deferred TOOL message into the DB chain at the live tip
 *      (single-writer guarantee holds: the stream is the only inserter) and
 *      emits the usual message-created WS event with the finished call.
 *   2. Appends the converter-shaped assistant(tool-call)+tool(result) pair to
 *      the in-flight ModelMessage list via prepareStep, so the model sees the
 *      result as the natural next step and acknowledges it in-context.
 *   3. Marks the payload's tool message as suppressed so the post-stream
 *      revival batch (the dead-stream fallback) never double-fires.
 *
 * Payloads that arrive after the final step (loop already ending) are NOT
 * drained here — they fall through to the existing post-stream
 * handleWakeUpRevivalBatch, which inserts the deferred and runs ONE revival.
 * Local and relay run this identical code — the loop just lives elsewhere.
 */

/**
 * Drain all pending wakeUp payloads into the live message list.
 * Returns the extended message list when at least one payload was injected,
 * or null when there was nothing to drain (caller keeps its list untouched).
 */
export async function injectPendingWakeUpResults(params: {
  messages: ModelMessage[];
  payloads: WakeUpPayload[];
  ctx: ToolExecutionContextImpl;
  toolExecutionContext: ToolExecutionContext;
  threadId: string;
  modelConfig: ChatModelOption;
  user: JwtPayloadType;
  logger: EndpointLogger;
}): Promise<ModelMessage[] | null> {
  const {
    messages,
    payloads,
    ctx,
    toolExecutionContext,
    threadId,
    modelConfig,
    user,
    logger,
  } = params;
  if (payloads.length === 0) {
    return null;
  }

  const extended = [...messages];
  // All injected results of one drain share a sequenceId so the UI groups
  // them with the assistant's in-stream acknowledgement.
  const batchSequenceId = crypto.randomUUID();

  for (const payload of payloads) {
    // 1. Persist the deferred TOOL message at the live chain tip.
    const { deferredId, parentId } = await insertDeferredWakeUpMessage(
      threadId,
      payload,
      logger,
      user,
      batchSequenceId,
    );

    // Advance the live chain: the next assistant message (the model's
    // acknowledgement) must parent under the deferred result — same pattern
    // as queued-message injection.
    noteRunMessageWrite(ctx.dbWriter, deferredId, {
      kind: "deferred-tool",
      parentId,
      landed: true,
    });
    ctx.dbWriter.landedWrites++;
    ctx.currentParentId = deferredId;
    ctx.lastParentId = deferredId;
    ctx.sequenceId = batchSequenceId;

    // 2. Append the converter-shaped pair to the model context. The deferred
    //    reuses the original toolCallId in DB (originalToolCallId link); the
    //    in-flight conversation already used that id for the dispatch, so the
    //    injected pair gets a suffixed id to keep provider-side ids unique.
    const injectedCallId = `${payload.originalToolCall.toolCallId}-deferred`;
    const toolName = payload.originalToolCall.toolName;
    // Modality-aware output (image passthrough when the model can see it) —
    // the same shaping the converter applies to deferred messages on the
    // next full-context turn.
    const names = chatMediaNames(toolExecutionContext);
    const output = await toolOutputForModel(
      await withCreditsLeft(
        await buildToolResultOutput(
          logger,
          payload.wakeUpResult,
          toolName,
          modelConfig,
          true,
          createFixtureFetch(toolExecutionContext, logger),
          names,
        ),
        payload.wakeUpResult,
        { user, locale: ctx.locale, logger, toolExecutionContext },
      ),
      names,
      modelConfig.contextWindow,
    );
    extended.push(
      {
        role: "assistant",
        content: [
          {
            type: "tool-call",
            toolCallId: injectedCallId,
            toolName,
            input: {
              hint: "async wakeUp task settled — result delivered below",
            },
          },
        ],
      },
      {
        role: "tool",
        content: [
          {
            type: "tool-result",
            toolCallId: injectedCallId,
            toolName,
            output,
          },
        ],
      },
    );

    // 3. Suppress the post-stream revival batch for this payload — it was
    //    delivered inline (same contract await-task uses).
    if (!toolExecutionContext.suppressedWakeUpToolMessageIds) {
      toolExecutionContext.suppressedWakeUpToolMessageIds = new Set();
    }
    toolExecutionContext.suppressedWakeUpToolMessageIds.add(
      payload.toolMessageId,
    );

    logger.debug("[WakeUp] Injected result into live stream", {
      threadId,
      toolMessageId: payload.toolMessageId,
      deferredId,
    });
  }

  // No instruction injection: the completed tool call + result in the history
  // are all a well-formed model state needs to continue the task naturally.
  return extended;
}
/**
 * insertDeferredWakeUpMessage
 *
 * Inserts a deferred TOOL message into the thread and emits the matching WS events.
 * Called by the live stream's finally block when a wakeUp signal was received.
 * Keeping insertion here (inside the stream's finally) means only the single live
 * stream ever inserts - no concurrent-insertion race is possible.
 */

export async function insertDeferredWakeUpMessage(
  threadId: string,
  payload: WakeUpPayload,
  logger: EndpointLogger,
  user: JwtPayloadType,
  sharedSequenceId?: string,
  resolvedRelayContext?: ResolvedRelayContext,
): Promise<{
  deferredId: string;
  deferredSequenceId: string;
  parentId: string | null;
}> {
  const {
    toolMessageId,
    authorId,
    originalToolCall,
    wakeUpResult,
    wakeUpStatus,
    resolvedModel,
    resolvedSkill,
    leafMessageId,
  } = payload;

  const deferredId = crypto.randomUUID();
  const deferredSequenceId = sharedSequenceId ?? crypto.randomUUID();

  const deferredStatus =
    wakeUpStatus === "completed" ? ("completed" as const) : ("failed" as const);

  const deferredToolCall = {
    ...originalToolCall,
    toolCallId: originalToolCall.toolCallId,
    result: wakeUpResult,
    status: deferredStatus,
    originalToolCallId: originalToolCall.toolCallId,
    callbackMode: "wakeUp" as const,
    isDeferred: true,
    // Do NOT propagate isConfirmed - this is an async background result,
    // not a user-confirmation action. Prevents "Confirmed by you" badge.
    isConfirmed: false,
  };

  // Walk from the best-known position to find the actual current leaf.
  // leafMessageId is a hint from the caller (may be the tool message itself or a later message).
  // Always walk forward to find the newest descendant — handles stale hints correctly.
  const chainParentId = await walkToLeafMessage(
    threadId,
    leafMessageId ?? toolMessageId,
    toolMessageId,
  );

  await db.insert(chatMessages).values({
    id: deferredId,
    threadId,
    role: ChatMessageRole.TOOL,
    content: null,
    parentId: chainParentId,
    authorId: authorId ?? undefined,
    sequenceId: deferredSequenceId,
    isAI: true,
    model: resolvedModel,
    skill: resolvedSkill,
    metadata: { toolCall: deferredToolCall },
  });

  const [threadRow] = await db
    .select({ rootFolderId: chatThreads.rootFolderId })
    .from(chatThreads)
    .where(eq(chatThreads.id, threadId))
    .limit(1);
  const rootFolderId = threadRow?.rootFolderId;
  if (!rootFolderId) {
    return { deferredId, deferredSequenceId, parentId: chainParentId };
  }
  const wsEmit = createMessagesEmitter(logger, user, {
    threadId,
    rootFolderId,
    resolvedRelayContext,
  });
  wsEmit("message-created", {
    responseData: {
      messages: [
        buildSseMessageRow({
          id: deferredId,
          threadId,
          role: ChatMessageRole.TOOL,
          isAI: true,
          parentId: chainParentId,
          model: resolvedModel,
          skill: resolvedSkill,
          sequenceId: deferredSequenceId,
          metadata: { toolCall: deferredToolCall },
        }),
      ],
      streamingState: ThreadStreamingState.STREAMING,
    },
  });

  logger.debug("[WakeUp] Deferred message inserted by live stream", {
    threadId,
    toolMessageId,
    deferredId,
    chainParentId,
  });

  return { deferredId, deferredSequenceId, parentId: chainParentId };
}

/**
 * The fields that vary between wakeUp-revival call sites. The invariant trio
 * (prompt:"", wakeUpRevival:true)
 * is applied by fireWakeUpRevival so every revival turn behaves identically.
 */
export interface FireWakeUpRevivalParams {
  favoriteId?: string;
  favoriteConfig: FavoriteConfig | null;
  model: ChatModelId;
  skill: string;
  explicitParentMessageId: string;
  sequenceIdOverride?: string;
  threadId: string;
  rootFolderId: DefaultFolderId;
  subFolderId?: string;
  subAgentDepth: number;
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
  t: AiStreamT;
  turnStepLimitOverride?: number;
  turnCreditLimitOverride?: number;
  drainRevivalRunId?: string;
  /** The turn finishes on this node, even if the node drains. */
  staysThroughDrain?: boolean;
  /** The thread's claim, when its owner already holds it for this revival. */
  turnClaim?: ThreadRunClaim;
}

/**
 * Fire ONE wakeUp-revival headless stream. Wraps
 * AiStreamRepository.createAiStream({ awaitResult: true }) with the common
 * revival shape; callers keep their own then/catch cleanup semantics.
 */
export async function fireWakeUpRevival(
  params: FireWakeUpRevivalParams,
): Promise<ResponseType<HeadlessAiStreamResult>> {
  // Fixture context needs no special handling here: it is anchored on the
  // THREAD (chat_threads.stream_context.toolExecutionContext) and adopted by stream setup,
  // so a revival firing in ANY process continues the dispatching test's
  // context; content-addressed fixture matching (fetch-cache requestHash)
  // keeps the revival's model calls distinct from the dispatch turn's.
  // No revival instructions: the completed tool call + result in the thread
  // history are all a well-formed model state needs — it continues the task
  // (further tool calls included) or wraps up on its own judgment.
  const syntheticData: AiStreamPostRequestOutput = {
    operation: "send", // placeholder — headlessIntake derives the real one
    rootFolderId: params.rootFolderId,
    subFolderId: params.subFolderId ?? null,
    threadId: params.threadId,
    userMessageId: null,
    parentMessageId: params.explicitParentMessageId,
    content: "",
    role: ChatMessageRole.USER,
    model: params.model,
    skill: params.skill,
    favoriteConfig: params.favoriteConfig,
    toolConfirmations: null,
    messageHistory: [],
    voiceMode: { enabled: false },
    audioInput: { file: null },
    resumeToken: null,
    timezone: "UTC",
    attachments: null,
    executionContext: { mode: "local" as const },
  };

  // Lazy import: revival → index is a known module cycle (index → loop →
  // revival → index); a static import here TDZ-crashes SSR after partial HMR.
  const { AiStreamRepository } = await import("../index");
  const turn = await AiStreamRepository.createAiStream({
    data: syntheticData,
    locale: params.locale,
    logger: params.logger,
    user: params.user,
    request: undefined,
    t: params.t,
    awaitResult: true,
    isRevival: true,
    // A revival fires from a KNOWN parent (the deferred/tool leaf) — pass it
    // top-level so the headless intake phase loads history from exactly there
    // rather than falling back to the thread's latest-by-createdAt message.
    explicitParentMessageId: params.explicitParentMessageId,
    extraInstructions: undefined,
    favoriteIdOverride: params.favoriteId,
    sequenceIdOverride: params.sequenceIdOverride,
    subAgentDepth: params.subAgentDepth,
    // No parentAbortSignal, and no parameter for one: a revival is a turn of its
    // own. The signal of the turn it follows is already aborted when that turn
    // ended by endLoop or by parking, and the revival then stopped before its
    // first request (prod _vf3QOLaoAL-1sxr, rsuKDB3VAP7C0kM-). A stop by the
    // user reaches it through its own registered run.
    turnStepLimitOverride: params.turnStepLimitOverride,
    turnCreditLimitOverride: params.turnCreditLimitOverride,
    drainRevivalRunId: params.drainRevivalRunId,
    staysThroughDrain: params.staysThroughDrain,
    turnClaim: params.turnClaim,
  });
  if (turn.success) {
    noteFollowUpTurn(params.threadId, turn.data);
  }
  return turn;
}

/**
 * Insert all pending wakeUp deferred messages as a linear chain, then fire ONE
 * revival headless stream from the last one. Batching ensures that if multiple
 * wakeUp tools complete before the stream yields, all their deferred messages
 * are inserted together and a single AI turn sees all of them — no duplicate
 * revival responses. No-op for an empty batch.
 */
export async function handleWakeUpRevivalBatch(params: {
  payloads: WakeUpPayload[];
  threadId: string;
  rootFolderId: DefaultFolderId;
  subAgentDepth: number;
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
  aiStreamT: AiStreamT;
  /** The thread's claim, passed on by the turn that just ended. */
  turnClaim?: ThreadRunClaim;
}): Promise<void> {
  const {
    turnClaim,
    payloads,
    threadId,
    rootFolderId,
    subAgentDepth,
    user,
    locale,
    logger,
    aiStreamT,
  } = params;
  if (payloads.length === 0) {
    return;
  }

  let lastDeferredId = "";
  let lastPayload = payloads[0];
  // All deferred messages in a batch share one sequenceId so the UI groups them
  // into a single assistant bubble together with the revival AI response.
  const batchSequenceId = crypto.randomUUID();

  // Insert all deferred messages sequentially so they form a linear chain
  // (each walkToLeafMessage finds the previous deferred as the new leaf).
  let stored = false;
  try {
    for (const payload of payloads) {
      const { deferredId } = await insertDeferredWakeUpMessage(
        threadId,
        payload,
        logger,
        user,
        batchSequenceId,
      );
      lastDeferredId = deferredId;
      lastPayload = payload;
    }
    stored = true;
  } finally {
    // The revival below releases the claim itself; without it, nobody would.
    if (!stored && turnClaim) {
      await releaseThreadRun(turnClaim, user, logger);
    }
  }

  logger.debug("[WakeUp] Firing revival after stream yield", {
    threadId,
    deferredCount: payloads.length,
    lastDeferredId,
  });
  await fireWakeUpRevival({
    favoriteId: lastPayload.favoriteId,
    favoriteConfig: null,
    model: lastPayload.resolvedModel,
    skill: lastPayload.resolvedSkill,
    explicitParentMessageId: lastDeferredId,
    sequenceIdOverride: batchSequenceId,
    threadId,
    rootFolderId,
    subAgentDepth,
    user,
    locale,
    logger,
    t: aiStreamT,
    turnClaim,
  }).catch((err: Error) => {
    logger.error("[WakeUp] Revival failed", {
      threadId,
      error: err.message,
    });
  });
}

/**
 * Emit the `stream-finished` "done" signal on all three channels a client may be
 * subscribed to: the per-thread messages-get channel, the threads-get list
 * channel, and (when a root folder is known) the folder-contents channel. Used
 * by both the headless and interactive finalize paths so the 3-channel fan-out
 * lives in exactly one place.
 */
export async function emitStreamFinished(params: {
  threadId: string;
  state: ThreadStreamingState;
  updatedAt: Date;
  rootFolderId: DefaultFolderId | null | undefined;
  logger: EndpointLogger;
  user: JwtPayloadType;
  resolvedRelayContext?: ResolvedRelayContext;
}): Promise<EmitResult> {
  const {
    threadId,
    state,
    updatedAt,
    rootFolderId,
    logger,
    user,
    resolvedRelayContext,
  } = params;
  // Route the LIST channels to the thread's REAL folder — a subfolder thread's
  // `stream-finished` must reach the subfolder list, not the root (was
  // hardcoded subFolderId:null, so subfolder views never saw the done signal).
  const [row] = await db
    .select({ folderId: chatThreads.folderId })
    .from(chatThreads)
    .where(eq(chatThreads.id, threadId))
    .limit(1);
  const subFolderId = row?.folderId ?? null;
  const threadUpdate = {
    id: threadId,
    streamingState: state,
    updatedAt,
  };
  const messagesDelivery = createMessagesGetEmitter(logger, user, {
    threadId,
    rootFolderId: rootFolderId ?? DefaultFolderId.PRIVATE,
    resolvedRelayContext,
  })("stream-finished", {
    responseData: { streamingState: state },
  });
  createThreadsGetEmitter(logger, user, {
    rootFolderId: rootFolderId ?? DefaultFolderId.PRIVATE,
    subFolderId,
    resolvedRelayContext,
  })("stream-finished", {
    responseData: { threads: [threadUpdate] },
  });
  if (rootFolderId) {
    // Target the thread's own folder channel (subFolderId) + carry the
    // type/rootFolderId/folderId discriminators so nested-folder viewers get the
    // done signal and a not-yet-cached thread doesn't merge as a partial stub.
    createFolderContentsEmitter(logger, user, rootFolderId, {
      subFolderId,
      resolvedRelayContext,
    })("stream-finished", {
      responseData: {
        items: [
          {
            ...threadUpdate,
            type: "thread" as const,
            rootFolderId,
            folderId: subFolderId,
          },
        ],
      },
    });
  }
  return messagesDelivery;
}
