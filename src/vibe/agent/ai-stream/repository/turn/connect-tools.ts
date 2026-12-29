/** Gives the tools of a turn the live state of its answer. */

import "server-only";

import type { ToolExecutionContext } from "../../../../core/execution-context";
import type { ToolCall } from "../../../chat/db";
import type { ToolExecutionContextImpl } from "../run-state/stream";
import type { Turn } from "./turn";

export function connectTools(turn: Turn, ctx: ToolExecutionContextImpl): void {
  const { toolsContext } = turn.asked;
  const { toolExecutionContext } = turn.ready;

  // Wire toolExecutionContext.pendingToolMessages into ToolExecutionContext so
  // tools-loader can inject the correct currentToolMessageId per toolCallId
  // before calling each tool's execute() - parallel-safe, no polling needed.
  toolExecutionContext.pendingToolMessages = ctx.pendingToolMessages;
  // Same-step provider toolCallId collisions (see duplicateToolCallKeys
  // on toolExecutionContext) - tools-loader's execute() wrapper needs these to
  // resolve which pendingToolMessages entry it corresponds to.
  toolExecutionContext.duplicateToolCallKeys = ctx.duplicateToolCallKeys;
  toolExecutionContext.executeClaimCount = ctx.executeClaimCount;
  // toolsOverride closures (relay receiver) hold their OWN pre-stream
  // context — wire the live map onto it too, or wakeUp/detach dispatches
  // from those tools never resolve a tool message id and lose their park
  // anchor (pendingCallId) + revival registration.
  if (toolsContext) {
    toolsContext.pendingToolMessages = ctx.pendingToolMessages;
    toolsContext.duplicateToolCallKeys = ctx.duplicateToolCallKeys;
    toolsContext.executeClaimCount = ctx.executeClaimCount;
    // The park/revival anchors also need the live thread identity —
    // registerPendingCall stores threadId for wakeUp revival and the
    // completion handler schedules resume-stream against it. A null
    // threadId silently skips the resume-stream scheduling.
    toolsContext.threadId = toolExecutionContext.threadId;
    // Confirmation gating: applyConfirmationGate skips pure-headless
    // contexts (headless && !relayReceiver) and reads the caller's
    // confirmationOverrides — without these the receiver executes
    // requiresConfirmation tools WITHOUT approval.
    toolsContext.relayReceiver = toolExecutionContext.relayReceiver;
    toolsContext.confirmationOverrides =
      toolExecutionContext.confirmationOverrides;
    // MUTABLE coordination state must be SHARED, not copied: tools set
    // flags mid-stream (await-task → waitingForRemoteResult +
    // pendingTimeoutMs, confirmation gate → stepHasToolsAwaitingConfirmation,
    // wakeUp suppression → suppressedWakeUpToolMessageIds) and the LOOP
    // reads them from ITS toolExecutionContext (stop conditions, park logic) —
    // and vice versa (currentToolMessageId/leafMessageId are written by
    // the loop and read by tools). A one-way field copy silently drops
    // every flag set after this point (observed: relay-receiver
    // await-task set waitingForRemoteResult on the tools context, the
    // loop never paused, the model re-polled forever). Accessor-bridge
    // them so the tools context is a live view onto the loop's
    // stream context.
    const bridgeField = <K extends keyof ToolExecutionContext>(
      field: K,
    ): TypedPropertyDescriptor<ToolExecutionContext[K]> => ({
      configurable: true,
      enumerable: true,
      get: () => toolExecutionContext[field],
      set: (value) => {
        toolExecutionContext[field] = value;
      },
    });
    for (const field of [
      "waitingForRemoteResult",
      "pendingTimeoutMs",
      "stepHasToolsAwaitingConfirmation",
      "suppressedWakeUpToolMessageIds",
      "callerCallbackMode",
      "currentToolMessageId",
      "aiMessageId",
      "leafMessageId",
      "cortexLedger",
    ] as const) {
      Object.defineProperty(toolsContext, field, bridgeField(field));
    }
  }

  // Wire emitPartialToolResult so long-running tools (e.g. ai-run) can
  // stream intermediate state (like a sub-thread ID) before completion.
  toolExecutionContext.emitPartialToolResult = async (
    partialResult,
  ): Promise<void> => {
    const toolMessageId = toolExecutionContext.currentToolMessageId;
    if (!toolMessageId) {
      return;
    }
    // Look up the pending tool data by messageId (callerToolCallId may not be
    // set for the default inline execution path in tools-loader).
    let pendingToolCall: { toolCallData: { toolCall: ToolCall } } | undefined;
    for (const entry of ctx.pendingToolMessages.values()) {
      if (entry.messageId === toolMessageId) {
        pendingToolCall = entry;
        break;
      }
    }
    if (!pendingToolCall) {
      return;
    }
    const partialToolCall = {
      ...pendingToolCall.toolCallData.toolCall,
      result: partialResult,
      isPartial: true,
    };
    await ctx.dbWriter.emitPartialToolResult({
      toolMessageId,
      toolCall: partialToolCall,
    });
  };
}
