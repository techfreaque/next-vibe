/**
 * The tool calls of the step in flight, in stream order: a call gets its message
 * and waits, a result or an error settles it. What a call, result or error
 * writes is in tool-parts.ts.
 */

import "server-only";

import type { TextStreamPart, ToolSet } from "ai";
import { InvalidToolInputError } from "ai";
import { WidgetDataSchema } from "next-vibe/core/utils/json";
import type { EndpointLogger } from "next-vibe/logger/types";

import { readThoughtSignature } from "../../providers/wire/gemini-thought-signature";
import type { RunMeter } from "../billing/run-meter";
import { consumerEndLoopStops } from "../loop/end-loop";
import type { StreamLoopParams, StreamLoopState } from "../loop/state";
import type { AnswerText } from "../loop/text-parts";
import { AbortReason, StreamAbortError } from "../run-state/constants";
import {
  claimResultToolCallId,
  type PendingToolData,
} from "../run-state/stream";
import { onToolError } from "./tool-error";
import { parseToolResultOutput } from "./tool-failure-log";
import type { ToolInputPreviews } from "./tool-input-previews";
import { onToolCall, onToolResult } from "./tool-parts";
import { toolValidationIssues } from "./truncated-tool-calls";

type CallPart = Extract<TextStreamPart<ToolSet>, { type: "tool-call" }>;
type ErrorPart = Extract<TextStreamPart<ToolSet>, { type: "tool-error" }>;
type ResultPart = Extract<TextStreamPart<ToolSet>, { type: "tool-result" }>;

/** The task of a call that was handed over before its message existed learns the message id. */
async function linkParkedTask(
  escalatedId: string,
  toolMessageId: string,
  logger: EndpointLogger,
): Promise<void> {
  try {
    const { db: dbInst } = await import("next-vibe/database");
    const { cronTasks: cronTasksTable } =
      await import("next-vibe/tasks/cron/db");
    const { eq: drizzleEq } = await import("drizzle-orm");
    // Backfill wakeUpToolMessageId into the parked resume-stream task's taskInput jsonb.
    const { PARKED_RESUME_TASK_PREFIX } =
      await import("next-vibe/execute-tool/repository/task-id");
    const parkedId = `${PARKED_RESUME_TASK_PREFIX}${escalatedId}`;
    const { sql: drizzleSql } = await import("drizzle-orm");
    await dbInst
      .update(cronTasksTable)
      .set({
        taskInput: drizzleSql`${cronTasksTable.taskInput} || ${JSON.stringify({ wakeUpToolMessageId: toolMessageId })}::jsonb`,
        updatedAt: new Date(),
      })
      .where(drizzleEq(cronTasksTable.id, parkedId));
    logger.debug(
      "[AI Stream] Backfilled wakeUpToolMessageId on parked resume task",
      {
        escalatedId,
        parkedId,
        toolMsgId: toolMessageId,
      },
    );
  } catch (err) {
    logger.warn(
      "[AI Stream] Failed to backfill toolMessageId on parked resume task",
      {
        escalatedId,
        toolMsgId: toolMessageId,
        error: err instanceof Error ? err.message : String(err),
      },
    );
  }
}

export class StepToolCalls {
  private readonly p: StreamLoopParams;

  constructor(
    private readonly loop: StreamLoopState,
    private readonly text: AnswerText,
    private readonly previews: ToolInputPreviews,
    private readonly meter: RunMeter,
  ) {
    this.p = loop.p;
  }

  async called(part: CallPart): Promise<void> {
    const { ctx, logger, toolExecutionContext } = this.p;
    // Guard against duplicate toolCallIds within one step. Some providers
    // (e.g. Gemini's OpenAI-compat shim) synthesize ids positionally per
    // response ("functions.<tool>:<index>"), which can collide for two
    // genuinely different parallel calls to the same tool. A second DB
    // row under the SAME toolCallId would violate "tool_use ids must be
    // unique" when history is resent - so the repeat occurrence gets its
    // own de-duplicated key instead of being silently dropped. The AI SDK
    // still runs this call for real regardless of what we do here, so
    // dropping it would lose a real result, not just log noise.
    const isRepeatToolCallId = ctx.allSeenToolCallIds.has(part.toolCallId);
    let effectiveToolCallId = part.toolCallId;
    if (isRepeatToolCallId) {
      const queue = ctx.duplicateToolCallKeys.get(part.toolCallId) ?? [];
      effectiveToolCallId = `${part.toolCallId}::dup${queue.length + 1}`;
      queue.push(effectiveToolCallId);
      ctx.duplicateToolCallKeys.set(part.toolCallId, queue);
      logger.warn(
        "[AI Stream] Duplicate toolCallId from model - disambiguating",
        {
          toolCallId: part.toolCallId,
          effectiveToolCallId,
          toolName: part.toolName,
        },
      );
    }
    ctx.allSeenToolCallIds.add(part.toolCallId);

    // SDK error messages interpolate the entire raw payload. Keep only the
    // schema issues for persistence and telemetry, including malformed JSON.
    const validationIssues = InvalidToolInputError.isInstance(part.error)
      ? toolValidationIssues(part.error)
      : undefined;
    const endPersistence = this.p.timing?.toolPersistence(
      "call",
      part.toolName,
    );
    const result = await onToolCall(this.loop, {
      validationIssues,
      type: "tool-call",
      toolCallId: effectiveToolCallId,
      toolName: part.toolName,
      messageId: this.previews.take(part.toolCallId),
      input:
        "input" in part
          ? WidgetDataSchema.safeParse(part.input).data
          : undefined,
      thoughtSignature: readThoughtSignature(part.providerMetadata),
    });
    endPersistence?.();
    if (!this.p.isIncognito) {
      this.p.timing?.recordToolMessage(
        part.toolCallId,
        result.pendingToolMessage.messageId,
      );
    }
    ctx.currentAssistantMessageId = result.currentAssistantMessageId;
    ctx.currentAssistantContent = result.currentAssistantContent;
    ctx.isInReasoningBlock = result.isInReasoningBlock;
    if (result.currentAssistantMessageId) {
      ctx.lastAssistantMessageId = result.currentAssistantMessageId;
    }

    this.loop.advanceTip(result.pendingToolMessage.messageId);

    // Expose the current tool message ID to toolExecutionContext.
    // tools-loader execute() wrapper reads from ctx.pendingToolMessages
    // keyed by toolCallId for parallel-safe per-tool lookup.
    toolExecutionContext.currentToolMessageId =
      result.pendingToolMessage.messageId;

    // If escalateToTask() fired BEFORE this TOOL message was created (the common
    // case for interactive tools like claude-code), backfill the correct TOOL message
    // ID onto the escalated task row now that we have it.
    if (toolExecutionContext.pendingEscalatedTaskId) {
      const escalatedId = toolExecutionContext.pendingEscalatedTaskId;
      toolExecutionContext.pendingEscalatedTaskId = undefined; // consume it
      const toolMsgId = result.pendingToolMessage.messageId;
      void linkParkedTask(escalatedId, toolMsgId, logger);
    }

    // Track the branch tip at the time of this tool call.
    // parentId is the assistant message that spawned the tool - this is the
    // correct leaf for deferred result insertion (wakeUp, approve, remote).
    // Updated on every tool-call so it reflects the latest branch tip if
    // multiple sequential tool calls happen in the same step.
    if (result.pendingToolMessage.toolCallData.parentId) {
      toolExecutionContext.leafMessageId =
        result.pendingToolMessage.toolCallData.parentId;
    }

    ctx.pendingToolMessages.set(effectiveToolCallId, result.pendingToolMessage);
    this.p.nativeSession?.gateway?.acknowledgeCall(
      effectiveToolCallId,
      part,
      result.requiresConfirmation,
    );

    // APPROVE: mark that this stream has approve tools - abort deferred to finish-step.
    // stepHasToolsAwaitingConfirmation persists across steps so sequential tool calls
    // all complete before the stream aborts at the AI-response turn boundary.
    if (result.requiresConfirmation) {
      ctx.stepHasToolsAwaitingConfirmation = true;
      logger.debug(
        "[AI Stream] Tool requires confirmation - will abort at finish-step after all tool steps complete",
        {
          toolName: part.toolName,
          messageId: result.pendingToolMessage.messageId,
        },
      );
    }
  }

  async failed(part: ErrorPart): Promise<void> {
    const { ctx, toolExecutionContext } = this.p;
    const { effectiveToolCallId, pending } = this.claimPending(part.toolCallId);
    const endPersistence = this.p.timing?.toolPersistence(
      "error",
      part.toolName,
    );
    const result = await onToolError(
      this.loop,
      {
        type: "tool-error",
        toolCallId: effectiveToolCallId,
        toolName: part.toolName,
        input: WidgetDataSchema.safeParse(part.input).data,
        providerExecuted: part.providerExecuted,
        error:
          part.error instanceof Error
            ? part.error
            : WidgetDataSchema.safeParse(part.error).data,
      },
      pending,
    ).finally(() => {
      // Release stopWhen for a call that kept the SDK's own error.
      this.loop.fallbackToolOutputs.settle(part.toolCallId, null);
    });
    // A tool called by name runs in here and can wait for the person like
    // any other: the turn ends at its card, not as an empty answer.
    if (toolExecutionContext.stepHasToolsAwaitingConfirmation) {
      ctx.stepHasToolsAwaitingConfirmation = true;
    }
    endPersistence?.();
    if (result) {
      // Same tip-rewind guard as tool-result below: a matched pending
      // entry means the chain already advanced at tool-call time.
      if (!pending) {
        this.loop.advanceTip(result.currentParentId);
      }
      ctx.pendingToolMessages.delete(effectiveToolCallId);
    }
    await this.meter.toolFinished(part.toolCallId, false);
    this.p.nativeSession?.gateway?.acknowledgeResult(
      effectiveToolCallId,
      false,
    );
  }

  async finished(part: ResultPart): Promise<{ shouldAbort: boolean }> {
    const { ctx, logger, streamAbortController, toolExecutionContext } = this.p;
    // Wrapped confirmation gate: execute-tool sets the flag on the tool
    // execution context (it has no LoopContext access). Mirror it onto the
    // loop context so stopWhen/finish-step abort before the AI-response turn,
    // exactly like a direct call to a requiresConfirmation tool.
    if (toolExecutionContext.stepHasToolsAwaitingConfirmation) {
      ctx.stepHasToolsAwaitingConfirmation = true;
    }
    const { effectiveToolCallId, pending } = this.claimPending(part.toolCallId);
    const endPersistence = this.p.timing?.toolPersistence(
      "result",
      part.toolName,
    );
    const result = await onToolResult(
      this.loop,
      {
        type: "tool-result",
        toolCallId: effectiveToolCallId,
        toolName: part.toolName,
        output: parseToolResultOutput(part.output),
        isError: "isError" in part ? Boolean(part.isError) : false,
      },
      pending,
    );
    endPersistence?.();
    const gatewayStopping =
      ctx.stepHasToolsAwaitingConfirmation ||
      consumerEndLoopStops(this.loop) ||
      Boolean(toolExecutionContext.waitingForRemoteResult);
    await this.meter.toolFinished(part.toolCallId, gatewayStopping);
    const gatewayResult = this.p.nativeSession?.gateway?.acknowledgeResult(
      effectiveToolCallId,
      gatewayStopping,
    );
    if (result) {
      // The chain tip already advanced when the tool-call created its
      // message. Re-assigning from the result would REWIND the tip when a
      // later tool-call has advanced it meanwhile (rapid sequential calls:
      // result N can process after call N+1 created its message, forking
      // the chain). Only advance when the handler created a NEW message
      // (no pending entry - provider-executed tools).
      if (!pending) {
        this.loop.advanceTip(result.currentParentId);
      }
      ctx.pendingToolMessages.delete(effectiveToolCallId);

      // Finalize and reset assistant message state so the next turn creates
      // a fresh message. This is critical for provider-executed tool loops
      // (e.g. Agent SDK) where the entire multi-turn conversation arrives
      // in a single stream without finish-step between turns.
      await this.text.close();

      // APPROVE: once every tool of this step has resolved and one of them
      // awaits confirmation, abort NOW - the provider stream may still be
      // open, and everything it sends past this point is discarded anyway.
      // Waiting for finish-step would hold the thread (and keep billing)
      // until the provider closes the stream on its own.
      if (
        !gatewayResult &&
        ctx.stepHasToolsAwaitingConfirmation &&
        ctx.pendingToolMessages.size === 0 &&
        !toolExecutionContext.waitingForRemoteResult
      ) {
        logger.debug(
          "[AI Stream] APPROVE - all tool results in, aborting provider stream before AI response turn",
          { toolName: part.toolName, toolCallId: part.toolCallId },
        );
        streamAbortController.abort(
          new StreamAbortError(AbortReason.TOOL_CONFIRMATION),
        );
        return { shouldAbort: true };
      }

      // Remote tool with callbackMode=wait: defer abort to finish-step (same as endLoop/approve).
      // finish-step fires after all tool results, before the AI SDK makes the next API call.
      // Aborting here (at tool-result) caused the AI SDK to sometimes initiate call 2 before
      // the abort signal was checked, consuming an extra fetch-cache counter slot and
      // skewing fixture indices. Deferring to finish-step guarantees no call 2.
      // /report backfills the real result and resume-stream wakes the thread.
      if (toolExecutionContext.waitingForRemoteResult) {
        logger.debug(
          "[AI Stream] Remote tool wait mode - deferring abort to finish-step",
          {
            toolName: part.toolName,
            toolCallId: part.toolCallId,
          },
        );
        // Don't clear waitingForRemoteResult yet - onFinishStep reads it.
      }

      // endLoop: decided at finish-step too, once every result is in.
    }

    return { shouldAbort: false };
  }

  /**
   * Resolve the pendingToolMessages entry for a RAW toolCallId as emitted by
   * the provider - routing to the correct de-duplicated key when this raw id
   * collided within the step (see duplicateToolCallKeys on toolExecutionContext).
   * Best-effort FIFO: the Nth tool-result/tool-error for a raw id is assumed
   * to correspond to the Nth tool-call for that raw id, which holds whenever
   * completion order matches call order (true for same-tool same-step calls
   * in practice, though not guaranteed by the SDK).
   */
  private claimPending(rawToolCallId: string): {
    effectiveToolCallId: string;
    pending: PendingToolData | undefined;
  } {
    const ctx = this.p.ctx;
    const effectiveToolCallId = claimResultToolCallId(ctx, rawToolCallId);
    return {
      effectiveToolCallId,
      pending: ctx.pendingToolMessages.get(effectiveToolCallId),
    };
  }
}
