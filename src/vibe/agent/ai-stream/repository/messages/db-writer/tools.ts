/**
 * Tool-call / tool-result writing - MESSAGE_CREATED + TOOL_RESULT emits,
 * tool message DB rows, result backfills and synthetic tool messages for
 * natively-generated file parts.
 */

import "server-only";

import { and, desc, eq, sql } from "drizzle-orm";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
} from "next-vibe/core/route/response.schema";
import type { WidgetData } from "next-vibe/core/utils/json";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  databaseFailureDiagnostics,
  databaseFailureName,
} from "next-vibe/database/error-diagnostics";
import { repeatDatabaseCall } from "next-vibe/database/repeat-call";
import { withStoppedMark } from "next-vibe/execute-tool/tool-cancel";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatMessages, chatThreads, type ToolCall } from "../../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../../chat/enum";
import { findDeletedThreadNamespaces } from "../../../../chat/storage/storage-purge/thread-deletion";
import { MessagesRepository } from "../../../../chat/threads/[threadId]/messages/repository";
import { sanitizeToolCallForJsonb } from "../../../../chat/threads/[threadId]/messages/repository/tool-call-jsonb";
import { isCompletedMediaToolResult } from "../../../../chat/threads/media/items";
import { publishMediaChangeByThread } from "../../../../chat/threads/media/list-invalidation";
import {
  openMediaCalls,
  stillBeingMade,
} from "../../../../media/shared/media-call-scope";
import { countScriptException } from "../../../../tools/run-code/script-outcome";
import type { ChatModelId } from "../../../models";
import type { ToolExecutionContextImpl } from "../../run-state/stream";
import {
  isTurnEndedByUser,
  logToolCallFailure,
  toolCallTarget,
} from "../../tools/tool-failure-log";
import {
  type DbWriterState,
  noteRunMessageWrite,
  noteThreadGoneWrite,
  parentWriteEvidence,
} from "./shared";
import { buildSseMessageRow } from "./sse-row";

/** Restore a missing row or fail an interrupted call that has no durable continuation. */
export async function restorePendingToolMessage(params: {
  messageId: string;
  threadId: string;
  parentId: string | null;
  userId: string | undefined;
  sequenceId: string | null;
  model: ChatModelId;
  toolCall: ToolCall;
  logger: EndpointLogger;
  interruptionError?: ErrorResponseType;
  /** The person ended the turn: the interrupted call was stopped, not failed. */
  stopped?: boolean;
  isIncognito?: boolean;
}): Promise<ToolCall | undefined> {
  const { messageId, threadId, parentId, userId, sequenceId, model, toolCall } =
    params;
  const { result } = toolCall;
  const hasTaskId =
    result !== null &&
    typeof result === "object" &&
    "taskId" in result &&
    typeof result.taskId === "string";
  const interruptedCall: ToolCall | undefined =
    params.interruptionError &&
    (toolCall.status === undefined || toolCall.status === "pending") &&
    !toolCall.waitingForConfirmation &&
    !toolCall.pendingCallId &&
    !toolCall.remoteTaskId &&
    !toolCall.error &&
    !hasTaskId &&
    (toolCall.result === undefined || toolCall.isPartial)
      ? params.stopped && openMediaCalls().get(messageId)?.ordered
        ? stillBeingMade(toolCall)
        : {
            ...toolCall,
            status: "failed",
            result: undefined,
            error: params.interruptionError,
            ...(params.stopped && { isStopped: true }),
            isPartial: false,
            isInputStreaming: false,
          }
      : undefined;
  if (params.isIncognito) {
    return interruptedCall;
  }
  const safeToolCall = sanitizeToolCallForJsonb(interruptedCall ?? toolCall);
  try {
    return await repeatDatabaseCall(
      "interrupted tool call",
      () =>
        db.transaction(async (tx) => {
          // Deleting a thread commits before it cancels the stream. Lock the
          // thread through the insert so either restoration or deletion wins.
          const [thread] = await tx
            .select({ id: chatThreads.id })
            .from(chatThreads)
            .where(eq(chatThreads.id, threadId))
            .for("key share");
          if (!thread) {
            const deleted = await findDeletedThreadNamespaces(tx, [threadId]);
            if (deleted.size === 0) {
              params.logger.error(
                "[AI Stream] Failed to save pending tool message on abort",
                {
                  threadId,
                  messageId,
                  parentId,
                  reason: "thread-missing-without-deletion",
                },
              );
            }
            return undefined;
          }

          // On abort, the preceding assistant/tool row referenced by parentId may
          // never have been committed to chat_messages. Fall back to the thread's
          // last committed message so restoration never trips the parent_id FK.
          let resolvedParentId = parentId;
          if (resolvedParentId) {
            const [parent] = await tx
              .select({ id: chatMessages.id })
              .from(chatMessages)
              .where(
                and(
                  eq(chatMessages.id, resolvedParentId),
                  eq(chatMessages.threadId, threadId),
                ),
              )
              .limit(1);
            if (!parent) {
              const [lastCommitted] = await tx
                .select({ id: chatMessages.id })
                .from(chatMessages)
                .where(eq(chatMessages.threadId, threadId))
                .orderBy(desc(chatMessages.createdAt))
                .limit(1);
              params.logger.debug(
                "[AI Stream] Pending tool parent missing on abort, using last committed message",
                {
                  threadId,
                  messageId,
                  requestedParentId: resolvedParentId,
                  resolvedParentId: lastCommitted?.id ?? null,
                },
              );
              resolvedParentId = lastCommitted?.id ?? null;
            }
          }

          const insert = tx.insert(chatMessages).values({
            id: messageId,
            threadId,
            role: ChatMessageRole.TOOL,
            content: null,
            parentId: resolvedParentId,
            authorId: userId ?? null,
            sequenceId,
            isAI: true,
            model,
            skill: null,
            metadata: { toolCall: safeToolCall },
          });
          if (!interruptedCall) {
            await insert.onConflictDoNothing({ target: chatMessages.id });
            return undefined;
          }

          // The persisted row may already have a result, a task dispatch or a
          // confirmation marker that the stream's pending map has not seen yet.
          const storedCall = sql`${chatMessages.metadata}->'toolCall'`;
          const [updated] = await insert
            .onConflictDoUpdate({
              target: chatMessages.id,
              set: {
                metadata: sql`jsonb_set(coalesce(${chatMessages.metadata}, '{}'::jsonb), '{toolCall}', excluded.metadata->'toolCall')`,
                updatedAt: new Date(),
              },
              setWhere: and(
                eq(chatMessages.threadId, threadId),
                eq(chatMessages.role, ChatMessageRole.TOOL),
                sql`coalesce(${storedCall}->>'status', 'pending') = 'pending'`,
                sql`(${storedCall}->>'result' IS NULL OR ${storedCall}->>'isPartial' = 'true')`,
                sql`${storedCall}->'result'->>'taskId' IS NULL`,
                sql`${storedCall}->>'error' IS NULL`,
                sql`${storedCall}->>'remoteTaskId' IS NULL`,
                sql`${storedCall}->>'pendingCallId' IS NULL`,
                sql`${storedCall}->>'waitingForConfirmation' IS DISTINCT FROM 'true'`,
                sql`${storedCall}->>'isConfirmed' IS DISTINCT FROM 'true'`,
                // Stopped and still being made: its provider's job ends it.
                sql`${storedCall}->>'isStopped' IS DISTINCT FROM 'true'`,
              ),
            })
            .returning({ id: chatMessages.id });
          return updated ? safeToolCall : undefined;
        }),
      params.logger,
      { messageId },
    );
  } catch (error) {
    params.logger.error(
      "[AI Stream] Failed to save pending tool message on abort",
      {
        threadId,
        messageId,
        parentId,
        ...(error instanceof Error
          ? databaseFailureDiagnostics(error)
          : { errorType: typeof error }),
      },
    );
  }
  return undefined;
}

export async function settleInterruptedToolMessages(params: {
  ctx: ToolExecutionContextImpl;
  threadId: string;
  userId: string | undefined;
  model: ChatModelId;
  logger: EndpointLogger;
  isIncognito: boolean;
  error: ErrorResponseType;
  /** What the turn's abort signal carries; empty when nothing aborted it. */
  abortReason: Error | null | undefined;
}): Promise<void> {
  const { ctx, threadId, userId, model, logger, isIncognito, error } = params;
  const endedByUser = isTurnEndedByUser(params.abortReason);
  for (const pending of ctx.pendingToolMessages.values()) {
    const { messageId, toolCallData } = pending;
    const updated = await restorePendingToolMessage({
      messageId,
      threadId,
      parentId: toolCallData.parentId,
      sequenceId: ctx.sequenceId,
      userId,
      model,
      toolCall: toolCallData.toolCall,
      logger,
      isIncognito,
      interruptionError: pending.remoteWait ? undefined : error,
      stopped: endedByUser,
    });
    if (updated) {
      if (!endedByUser) {
        logToolCallFailure({
          logger,
          toolCallId: updated.toolCallId,
          toolName: updated.toolName,
          targetToolName: toolCallTarget(updated.toolName, updated.args),
          error: withRouteFailureSource(
            error,
            "handler-result",
            "turn-ended-before-result",
          ),
          model,
          callbackMode: updated.callbackMode,
          args: updated.args,
        });
      }
      ctx.wsEmit("tool-result", {
        urlPathParams: { threadId },
        responseData: {
          messages: [{ id: messageId, metadata: { toolCall: updated } }],
        },
      });
    }
  }
}

/**
 * Emit MESSAGE_CREATED + TOOL_CALL SSE for a new tool message,
 * and create the row in DB immediately.
 */
export async function emitToolCall(
  w: DbWriterState,
  params: {
    toolMessageId: string;
    threadId: string;
    parentId: string | null;
    userId: string | undefined;
    model: ChatModelId;
    skill: string;
    sequenceId: string | null;
    toolCall: ToolCall;
  },
): Promise<void> {
  const {
    toolMessageId,
    threadId,
    parentId,
    model,
    skill,
    sequenceId,
    toolCall,
  } = params;

  // ONE authoritative creation time, shared by the SSE wire AND the DB insert.
  // Parallel tool siblings in a single step are emitted back-to-back; a separate
  // now() in the wire vs the DB row can order two siblings differently, and a
  // mirror healing from the wire time would then invert the parent chain
  // (assertParentTimeOrder). Stamping once keeps wire == DB == origin order.
  const createdAt = new Date();

  // SSE: MESSAGE_CREATED for tool message
  w.deps.wsEmit("message-created", {
    urlPathParams: { threadId },
    responseData: {
      streamingState: ThreadStreamingState.STREAMING,
      messages: [
        buildSseMessageRow({
          id: toolMessageId,
          threadId,
          role: ChatMessageRole.TOOL,
          isAI: true,
          parentId,
          sequenceId: sequenceId ?? null,
          model: model ?? null,
          skill: skill ?? null,
          metadata: { toolCall },
          createdAt,
        }),
      ],
    },
  });

  // DB: create tool message immediately. createToolMessage verifies the parent
  // row exists in the DB and falls back to the thread's last committed message
  // when it does not, so the chain stays connected without an FK violation.
  // (An in-memory "committed this stream" check used to null the parent here,
  // which orphaned tool messages whose parent came from a compaction message or
  // an earlier stream run.)
  if (!w.deps.isIncognito) {
    const createResult = await MessagesRepository.createToolMessage({
      messageId: toolMessageId,
      threadId,
      toolCall,
      parentId,
      userId: params.userId,
      sequenceId,
      model,
      skill: skill,
      logger: w.deps.logger,
      locale: w.deps.locale,
      createdAt,
      parentEvidence: parentWriteEvidence(w, parentId),
    });
    noteRunMessageWrite(w, toolMessageId, {
      kind: "tool",
      parentId,
      landed: createResult.success,
    });
    if (!createResult.success) {
      if (
        createResult.errorType?.errorCode ===
        ErrorResponseTypes.NOT_FOUND.errorCode
      ) {
        await noteThreadGoneWrite(w, "tool message create", {
          threadId,
          messageId: toolMessageId,
          userId: params.userId,
          toolName: toolCall.toolName,
        });
      } else {
        w.engine.noteUnsaved(toolMessageId, createResult.message);
        w.deps.logger.error("[MessageDbWriter] Failed to create tool message", {
          messageId: toolMessageId,
          error: createResult.message,
          errorType: createResult.errorType?.errorCode,
        });
      }
    } else {
      w.landedWrites++;
    }
    // Roll any queued messages forward to this new frontier
    w.engine.advanceQueuedMessages(threadId, toolMessageId);
  }
}

/**
 * Store a finished tool call. Does nothing when its thread was deleted. False
 * when the call was stopped but its file had already arrived: that one stays.
 */
async function saveToolResult(
  w: DbWriterState,
  params: Parameters<typeof emitToolResult>[1],
): Promise<boolean> {
  const {
    toolMessageId,
    threadId,
    parentId,
    model,
    skill,
    sequenceId,
    toolCall,
    toolName,
  } = params;
  // DB: update tool message with result/error.
  // wakeUp: the DISPATCH acknowledgement ({taskId, hint}, status pending) IS the
  // phase-1 result the model must see — its two-phase judgement keys off "the
  // dispatch returned a taskId and no responsePath yet". Write it. The final
  // output never flows through THIS call for wakeUp (it lands on a separate
  // deferred message via revival), so there is nothing to clobber. Only skip when
  // non-dispatch successes here are stale/final results owned by resume-stream.
  // A dispatch failure still needs to close the original row.
  const dispatchedTaskId =
    toolCall.result !== null &&
    toolCall.result !== undefined &&
    typeof toolCall.result === "object" &&
    !Array.isArray(toolCall.result) &&
    "taskId" in toolCall.result &&
    typeof toolCall.result.taskId === "string"
      ? toolCall.result.taskId
      : undefined;
  const skipWakeUpClobber =
    toolCall.callbackMode === "wakeUp" &&
    dispatchedTaskId === undefined &&
    toolCall.status !== "failed";
  if (skipWakeUpClobber) {
    return true;
  }
  const safeToolCall = sanitizeToolCallForJsonb(toolCall);
  // Dispatch writes its revival anchor before this acknowledgement. Keep
  // the anchor for this task so a late result can still find the message.
  const storedCall = sql`${chatMessages.metadata}->'toolCall'`;
  const metadata =
    dispatchedTaskId === undefined
      ? { toolCall: safeToolCall }
      : sql`jsonb_build_object(
          'toolCall',
          ${JSON.stringify(safeToolCall)}::jsonb ||
            CASE WHEN ${storedCall}->>'pendingCallId' = ${dispatchedTaskId}
              AND ${storedCall}->'pendingCallInline' = 'false'::jsonb
              THEN jsonb_strip_nulls(jsonb_build_object(
                'pendingCallId', ${dispatchedTaskId}::text,
                'pendingCallInline', false,
                'pendingCallDeadlineAt', ${storedCall}->'pendingCallDeadlineAt'
              ))
              ELSE '{}'::jsonb
            END
        )`;
  const updateResult = await repeatDatabaseCall(
    "tool result",
    () =>
      db
        .update(chatMessages)
        .set({ metadata, updatedAt: new Date() })
        .where(
          and(
            eq(chatMessages.id, toolMessageId),
            toolCall.isStopped
              ? sql`${storedCall}->>'status' IS DISTINCT FROM 'completed'`
              : undefined,
          ),
        )
        .returning({ id: chatMessages.id }),
    w.deps.logger,
    { messageId: toolMessageId },
  );
  if (updateResult.length === 0 && toolCall.isStopped) {
    const [arrived] = await db
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(eq(chatMessages.id, toolMessageId))
      .limit(1);
    if (arrived) {
      w.engine.noteSaved(toolMessageId);
      return false;
    }
  }

  if (updateResult.length > 0 && isCompletedMediaToolResult(safeToolCall)) {
    await publishMediaChangeByThread(threadId, w.deps.logger);
  }
  if (updateResult.length === 0) {
    // Asked after the write, not before: a delete between a check and the
    // write looked like a lost row.
    const [threadExists] = await repeatDatabaseCall(
      "tool result thread",
      () =>
        db
          .select({ id: chatThreads.id })
          .from(chatThreads)
          .where(eq(chatThreads.id, threadId))
          .limit(1),
      w.deps.logger,
      { messageId: toolMessageId },
    );
    if (!threadExists) {
      await noteThreadGoneWrite(w, "tool result write", {
        threadId,
        messageId: toolMessageId,
        userId: params.userId,
        toolName,
      });
      return true;
    }
    w.deps.logger.error(
      "[MessageDbWriter] CRITICAL: Tool message update failed - message not found in DB",
      {
        messageId: toolMessageId,
        toolName,
      },
    );
    // Fallback: create if update failed (parent verified in createToolMessage).
    const fallbackResult = await MessagesRepository.createToolMessage({
      messageId: toolMessageId,
      threadId,
      toolCall: safeToolCall,
      parentId,
      userId: params.userId,
      sequenceId,
      model,
      skill: skill,
      logger: w.deps.logger,
      locale: w.deps.locale,
      // Same evidence as the first write: a parent this run wrote that was
      // deleted since is a user delete (info), not an unexplained miss.
      parentEvidence: parentWriteEvidence(w, parentId),
    });
    if (
      !fallbackResult.success &&
      fallbackResult.errorType?.errorCode ===
        ErrorResponseTypes.NOT_FOUND.errorCode
    ) {
      await noteThreadGoneWrite(w, "tool result write", {
        threadId,
        messageId: toolMessageId,
        userId: params.userId,
        toolName,
      });
    } else if (!fallbackResult.success) {
      w.deps.logger.error(
        "[MessageDbWriter] Fallback tool message creation also failed",
        {
          messageId: toolMessageId,
          error: fallbackResult.message,
        },
      );
      w.engine.noteUnsaved(toolMessageId, fallbackResult.message);
    } else {
      w.engine.noteSaved(toolMessageId);
    }
  } else {
    w.engine.noteSaved(toolMessageId);
  }
  return true;
}

/**
 * Show the result or error of a tool call (TOOL_RESULT) and store it on the row
 * that emitToolCall created.
 */
export async function emitToolResult(
  w: DbWriterState,
  params: {
    toolMessageId: string;
    threadId: string;
    parentId: string | null;
    userId: string | undefined;
    model: ChatModelId;
    skill: string;
    sequenceId: string | null;
    toolCall: ToolCall; // updated with result/error
    toolName: string;
    result: WidgetData | undefined;
    error: ErrorResponseType | undefined;
    skipSseEmit?: boolean; // skip TOOL_RESULT SSE if already emitted in batch handler
  },
): Promise<void> {
  const { toolMessageId, threadId, model, toolName, skipSseEmit } = params;
  const marked = withStoppedMark(params.toolCall);
  const toolCall =
    marked.isStopped && openMediaCalls().get(toolMessageId)?.ordered
      ? stillBeingMade(marked)
      : marked;

  // Every failed call is one error row, grouped per tool + error class.
  const failure = params.error ?? toolCall.error;
  if (!toolCall.waitingForConfirmation) {
    w.finishedCalls.push({
      toolName,
      targetToolName: toolCallTarget(toolName, toolCall.args),
      succeeded: !failure,
    });
  }
  if (failure) {
    logToolCallFailure({
      logger: w.deps.logger,
      toolCallId: toolCall.toolCallId,
      toolName,
      targetToolName: toolCallTarget(toolName, toolCall.args),
      error: failure,
      model,
      callbackMode: toolCall.callbackMode,
      args: toolCall.args,
    });
  } else {
    countScriptException({
      target: toolCallTarget(toolName, toolCall.args) ?? toolName,
      result: params.result ?? toolCall.result,
      model,
      logger: w.deps.logger,
    });
  }

  // Sent once: emitToolCall already created the row, and a result can be
  // several MB that every subscriber and the relay would get again.
  const show = (): void => {
    if (!skipSseEmit) {
      w.deps.wsEmit("tool-result", {
        urlPathParams: { threadId },
        responseData: {
          messages: [{ id: toolMessageId, metadata: { toolCall } }],
        },
      });
    }
  };
  // A stop is shown once it is stored: the file may have come first.
  const showLast = toolCall.isStopped === true && !w.deps.isIncognito;
  let isCurrent = true;
  if (!showLast) {
    show();
  }

  if (!w.deps.isIncognito) {
    try {
      isCurrent = await saveToolResult(w, { ...params, toolCall });
    } catch (err) {
      // The run goes on and the page still gets the result. The person learns
      // at the end that the stored chat lacks it (reportUnsavedAnswer).
      const error = parseError(err);
      w.engine.noteUnsaved(toolMessageId, databaseFailureName(error));
      w.deps.logger.error("[MessageDbWriter] Failed to save tool result", {
        messageId: toolMessageId,
        toolName,
        error: error.message,
        ...databaseFailureDiagnostics(error),
      });
    }
  }

  if (showLast && isCurrent) {
    show();
  }

  // No billing here: the tool's own handler already charged it (static
  // `credits` in the generic handler, variable costs in the repository).
  // toolCall.creditsUsed is display-only. Charging it again billed every
  // tool the model called by its own name (not via execute-tool) twice.
}

/**
 * Emit TOOL_RESULT SSE events for a batch of pre-confirmed tool calls.
 * Returns the set of message IDs emitted (to prevent duplicate emission during streaming).
 */
export function emitBatchToolResults(
  w: DbWriterState,
  toolResults: Array<{
    messageId: string;
    toolCall: ToolCall;
  }>,
): Set<string> {
  const emitted = new Set<string>();
  for (const result of toolResults) {
    w.deps.wsEmit("tool-result", {
      urlPathParams: { threadId: w.lastThreadId ?? "" },
      responseData: {
        messages: [
          { id: result.messageId, metadata: { toolCall: result.toolCall } },
        ],
      },
    });
    emitted.add(result.messageId);
  }
  return emitted;
}

/**
 * Emit TOOL_RESULT_UPDATED SSE and update the DB row with the real result.
 * Called when an async job completes and the previously-pending tool result is ready.
 */
export async function emitToolResultUpdated(
  w: DbWriterState,
  params: {
    messageId: string;
    toolCallId: string;
    result: WidgetData;
    toolCall: ToolCall; // full updated toolCall with result
  },
): Promise<void> {
  const { messageId, toolCall } = params;

  // SSE: TOOL_RESULT_UPDATED so frontend can update the pending bubble
  w.deps.wsEmit("tool-result-updated", {
    urlPathParams: { threadId: w.lastThreadId ?? "" },
    responseData: {
      messages: [{ id: messageId, metadata: { toolCall } }],
    },
  });

  // DB: backfill the result into the tool message
  if (!w.deps.isIncognito) {
    try {
      const [updated] = await repeatDatabaseCall(
        "late tool result",
        () =>
          db
            .update(chatMessages)
            .set({ metadata: { toolCall }, updatedAt: new Date() })
            .where(eq(chatMessages.id, messageId))
            .returning({ threadId: chatMessages.threadId }),
        w.deps.logger,
        { messageId },
      );
      if (updated && isCompletedMediaToolResult(toolCall)) {
        await publishMediaChangeByThread(updated.threadId, w.deps.logger);
      }
    } catch (err) {
      w.deps.logger.warn(
        "[MessageDbWriter] Failed to update tool result in DB",
        {
          messageId,
          error: err instanceof Error ? err.message : String(err),
        },
      );
    }
  }
}

/**
 * Emit a partial tool result to the parent thread's WS channel and persist to DB.
 * The tool message stays in "Executing" state (isPartial=true) but partial result
 * data is available to the widget. Used by long-running tools (e.g. ai-run) to
 * stream intermediate state (like a sub-thread ID) before the tool finishes.
 */
export async function emitPartialToolResult(
  w: DbWriterState,
  params: {
    toolMessageId: string;
    toolCall: ToolCall;
  },
): Promise<void> {
  const { toolMessageId, toolCall } = params;

  // WS: TOOL_RESULT event - handler patches toolCall metadata on the message
  w.deps.wsEmit("tool-result", {
    urlPathParams: { threadId: w.lastThreadId ?? "" },
    responseData: {
      messages: [{ id: toolMessageId, metadata: { toolCall } }],
    },
  });

  // DB: persist partial result so page refresh shows latest state
  if (!w.deps.isIncognito) {
    try {
      await repeatDatabaseCall(
        "partial tool result",
        () =>
          db
            .update(chatMessages)
            .set({ metadata: { toolCall }, updatedAt: new Date() })
            .where(eq(chatMessages.id, toolMessageId)),
        w.deps.logger,
        { messageId: toolMessageId },
      );
    } catch (err) {
      w.deps.logger.warn(
        "[MessageDbWriter] Failed to persist partial tool result",
        {
          messageId: toolMessageId,
          error: err instanceof Error ? err.message : String(err),
        },
      );
    }
  }
}

/**
 * Write a synthetic TOOL message row for a natively-generated file part.
 * The LLM emitted a file directly (e.g. Gemini Flash Image); this creates
 * a sibling TOOL message so subsequent turns see the file URL in tool-result context.
 * Its creation event carries the finished call, so the page shows the media.
 */
export async function emitSyntheticToolMessage(
  w: DbWriterState,
  params: {
    messageId: string;
    threadId: string;
    parentId: string | null;
    userId: string | undefined;
    model: ChatModelId;
    skill: string;
    sequenceId: string | null;
    toolCall: ToolCall;
  },
): Promise<void> {
  const { messageId, threadId, parentId, model, skill, sequenceId } = params;
  // A synthetic row is born settled: the file part already streamed and the
  // result (URL, mediaType, creditCost) is final. Without an explicit status
  // the row sat at status=null forever, unlike every real tool row, which
  // ends "completed"/"failed" (tool-parts). Consumers keyed on status (UI
  // spinners, status filters, test gates) then treated it as unsettled.
  const toolCall: ToolCall = {
    ...params.toolCall,
    status: params.toolCall.status ?? "completed",
  };

  if (w.deps.isIncognito) {
    return;
  }

  try {
    const createdAt = new Date();
    await repeatDatabaseCall(
      "generated file message",
      () =>
        db
          .insert(chatMessages)
          .values({
            id: messageId,
            threadId,
            role: ChatMessageRole.TOOL,
            content: null,
            parentId,
            authorId: params.userId ?? null,
            sequenceId,
            isAI: true,
            model,
            skill,
            metadata: { toolCall },
            createdAt,
            updatedAt: createdAt,
          })
          .onConflictDoNothing({ target: chatMessages.id }),
      w.deps.logger,
      { messageId },
    );

    // FULL message-created: without role/parentId on the wire a
    // mirror can only materialize a parentless stub — a phantom second
    // root that never heals. The row's real createdAt rides along so
    // chain chronology holds on every mirror.
    w.deps.wsEmit("message-created", {
      urlPathParams: { threadId },
      responseData: {
        streamingState: ThreadStreamingState.STREAMING,
        messages: [
          buildSseMessageRow({
            id: messageId,
            threadId,
            role: ChatMessageRole.TOOL,
            isAI: true,
            content: null,
            parentId,
            sequenceId: sequenceId ?? null,
            model: model ?? null,
            skill: skill ?? null,
            metadata: { toolCall },
            createdAt,
            updatedAt: createdAt,
          }),
        ],
      },
    });
  } catch (err) {
    w.engine.noteUnsaved(messageId, databaseFailureName(parseError(err)));
    w.deps.logger.error(
      "[MessageDbWriter] Failed to insert synthetic tool message",
      {
        messageId,
        error: err instanceof Error ? err.message : String(err),
      },
    );
  }
}
