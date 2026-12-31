/**
 * Tool-call / tool-result / tool-error part handlers for the StreamLoop.
 */

import "server-only";

import { getPreferredName } from "next-vibe/core/core-utils/path";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { type WidgetData } from "next-vibe/core/utils/json";
import { parseError } from "next-vibe/core/utils/parse-error";
import {
  CallbackMode,
  EXECUTE_TOOL_ALIAS,
} from "next-vibe/execute-tool/constants";
import { ExecuteToolGuards } from "next-vibe/execute-tool/repository/guards";
import { isToolCancellation } from "next-vibe/execute-tool/tool-cancel";
import { chatMediaFields } from "next-vibe/platforms/ai/chat-arguments";
import { Platform } from "next-vibe/platforms/platforms";
import { z } from "zod";

import type { ToolCall } from "../../../chat/db";
import {
  type ChatMediaNames,
  chatMediaNames,
} from "../../../chat/storage/chat-media-names";
import { ApiProvider } from "../../../models/models";
import { parseNativeToolName } from "../../providers/native-agent/tool-name";
import { applyEndLoop } from "../loop/end-loop";
import { isValidToolResult, sortObjectKeys } from "../loop/helpers";
import type { StreamLoopState } from "../loop/state";
import type { PendingToolData } from "../run-state/stream";
import {
  modelDispatchControls,
  normalizeWaitingExecuteToolCall,
} from "./execute-tool-args";
import { isPlainRecord } from "./plain-record";
import { parseToolFailureOutput } from "./tool-failure-log";
import { logValidationFailure } from "./validation-failure";

// turn-limits.test.ts still imports both from here.
export { onToolError } from "./tool-error";
export { toolValidationCause } from "./validation-failure";

function referenceToolMedia(
  args: WidgetData,
  wrapped: boolean,
  fields: readonly string[],
  names: ChatMediaNames,
): WidgetData {
  if (!isPlainRecord(args)) {
    return args;
  }
  const input = wrapped ? args["input"] : args;
  if (!isPlainRecord(input)) {
    return args;
  }
  let recorded = input;
  for (const field of fields) {
    if (Object.hasOwn(input, field)) {
      const reference = names.referenceSharedInlineMedia(input[field]);
      if (reference !== input[field]) {
        recorded = { ...recorded, [field]: reference };
      }
    }
  }
  if (recorded === input) {
    return args;
  }
  return wrapped ? { ...args, input: recorded } : recorded;
}

/**
 * Run the TARGET tool's `requestDefaults` on the args the AI emitted and fold the
 * server-authoritative fields it resolves (e.g. a media-gen `model` from the
 * favorite/skill cascade) back into the recorded args — so the tool message shows
 * what actually ran, not just the AI's partial input. For `execute-tool` the
 * target is the WRAPPED tool and its input is nested under `input`. Never fatal:
 * a resolver hiccup just leaves the recorded args as the AI sent them.
 */
async function enrichToolArgsWithRequestDefaults(
  outerToolName: string,
  toolCallArgs: WidgetData,
  state: StreamLoopState,
  logger: StreamLoopState["p"]["logger"],
): Promise<WidgetData> {
  if (!isPlainRecord(toolCallArgs)) {
    return toolCallArgs;
  }
  const isExecuteWrapper = outerToolName === "execute-tool";
  const targetToolName = isExecuteWrapper
    ? typeof toolCallArgs["toolName"] === "string"
      ? toolCallArgs["toolName"]
      : null
    : outerToolName;
  const targetInput = isExecuteWrapper ? toolCallArgs["input"] : toolCallArgs;
  if (!targetToolName || !isPlainRecord(targetInput)) {
    return toolCallArgs;
  }
  try {
    const { getRouteHandler } = await import("@/generated/routes/handlers");
    const handler = await getRouteHandler(targetToolName).catch(() => null);
    if (!handler?.requestDefaults) {
      return toolCallArgs;
    }
    const patch = await handler.requestDefaults(
      {
        user: state.p.user,
        locale: state.p.locale,
        platform: Platform.AI,
        toolExecutionContext: state.p.toolExecutionContext,
      },
      { requestData: targetInput, urlPathParams: {} },
    );
    if (!patch || Object.keys(patch).length === 0) {
      return toolCallArgs;
    }
    const enrichedInput: { [key: string]: WidgetData } = {
      ...targetInput,
      ...(patch as { [key: string]: WidgetData }),
    };
    return isExecuteWrapper
      ? { ...toolCallArgs, input: enrichedInput }
      : enrichedInput;
  } catch (err) {
    logger.warn("[AI Stream] requestDefaults enrich failed (non-fatal)", {
      targetToolName,
      error: err instanceof Error ? err.message : String(err),
    });
    return toolCallArgs;
  }
}

/** Return type for onToolCall */
export interface ToolCallResult {
  currentAssistantMessageId: string | null;
  currentAssistantContent: string;
  isInReasoningBlock: boolean;
  currentParentId: string | null;
  requiresConfirmation: boolean;
  pendingToolMessage: {
    messageId: string;
    validationIssues?: string;
    toolCallData: {
      toolCall: ToolCall;
      parentId: string | null;
    };
  };
}

/**
 * Process tool-call event from stream
 */
export async function onToolCall(
  state: StreamLoopState,
  part: {
    type: "tool-call";
    toolCallId: string;
    toolName: string;
    messageId?: string;
    input?: WidgetData;
    validationIssues?: string;
    thoughtSignature?: string;
  },
): Promise<ToolCallResult> {
  const {
    ctx,
    threadId,
    model,
    modelConfig,
    skill,
    userId,
    toolsConfig,
    logger,
  } = state.p;
  const { sequenceId, dbWriter } = ctx;
  const nativeTool =
    modelConfig.apiProvider === ApiProvider.NATIVE_AGENT ||
    modelConfig.apiProvider === ApiProvider.CLAUDE_CODE
      ? parseNativeToolName(part.toolName)
      : undefined;

  // Get tool arguments from the AI SDK part.input
  const rawArgs = part.input === undefined ? {} : part.input;
  const toolCallArgs =
    part.validationIssues || nativeTool
      ? rawArgs
      : await enrichToolArgsWithRequestDefaults(
          part.toolName,
          rawArgs,
          state,
          logger,
        );
  const controls = modelDispatchControls(part.toolName, rawArgs);
  ctx.consumerEndLoop.recordCall(
    part.toolCallId,
    part.toolName,
    controls.wrappedToolName,
  );
  const { callbackMode: callbackModeArg } =
    part.validationIssues || nativeTool ? {} : controls;

  // All tool metadata comes from toolsConfig built during setup
  const toolConfig = toolsConfig.get(part.toolName);
  const creditCost = toolConfig?.credits ?? 0;
  // execute-tool validates its target tool's input during execute() before
  // parking an APPROVE call; onToolResult promotes the waiting placeholder to
  // waitingForConfirmation=true and sets stepHasToolsAwaitingConfirmation.
  const deferredExecuteToolApprove =
    part.toolName === EXECUTE_TOOL_ALIAS &&
    callbackModeArg === CallbackMode.APPROVE;
  // requiresConfirmation from toolsConfig takes precedence; callbackMode can also request it
  const requiresConfirmation =
    !part.validationIssues &&
    !deferredExecuteToolApprove &&
    ((toolConfig?.requiresConfirmation ?? false) ||
      callbackModeArg === CallbackMode.APPROVE);

  const wrapped = part.toolName === EXECUTE_TOOL_ALIAS;
  const targetName = wrapped ? controls.wrappedToolName : part.toolName;
  const target = targetName ? getPreferredName(targetName) : undefined;
  const fields = target ? chatMediaFields(target) : [];
  // The tool executes from the SDK input. Its transcript can name a shared
  // file, while approval and deferred calls still need self-contained inputs.
  const mediaNames =
    !part.validationIssues &&
    !nativeTool &&
    !requiresConfirmation &&
    target !== undefined &&
    fields.length > 0 &&
    toolsConfig.get(target)?.requiresConfirmation === false &&
    !controls.remoteInstance &&
    (callbackModeArg === undefined || callbackModeArg === CallbackMode.WAIT)
      ? chatMediaNames(state.p.toolExecutionContext)
      : undefined;
  const namedArgs = mediaNames
    ? referenceToolMedia(toolCallArgs, wrapped, fields, mediaNames)
    : toolCallArgs;
  const namedRawArgs =
    toolCallArgs === rawArgs
      ? namedArgs
      : mediaNames
        ? referenceToolMedia(rawArgs, wrapped, fields, mediaNames)
        : rawArgs;
  const targetArgs =
    wrapped && isPlainRecord(toolCallArgs)
      ? toolCallArgs["input"]
      : toolCallArgs;
  const preserveInlineArgs =
    target !== undefined &&
    (namedArgs !== toolCallArgs || namedRawArgs !== rawArgs) &&
    (await ExecuteToolGuards.isConfirmationRequired({
      toolName: target,
      data: { callbackMode: callbackModeArg },
      input: isPlainRecord(targetArgs) ? targetArgs : {},
      user: state.p.user,
      locale: state.p.locale,
      platform: Platform.AI,
      toolExecutionContext: state.p.toolExecutionContext,
      logger,
    }));

  const prep = await state.ensureAssistantMessage(ctx.currentParentId);

  const toolParentId = prep.currentParentId;

  logger.debug("[AI Stream] Tool confirmation check", {
    toolName: part.toolName,
    toolConfigFound: !!toolConfig,
    requiresConfirmation,
    toolsConfigSize: toolsConfig.size,
    creditCost,
  });

  const toolCallId = part.toolCallId;
  const toolCallData: ToolCall = {
    toolCallId,
    toolName: part.toolName,
    ...(part.messageId ? { isInputStreaming: false } : {}),
    ...(nativeTool &&
      !nativeTool.tool.startsWith("mcp:") && { native: nativeTool }),
    args: preserveInlineArgs ? toolCallArgs : namedArgs,
    ...(toolCallArgs !== rawArgs && {
      rawArgs: preserveInlineArgs ? rawArgs : namedRawArgs,
    }),
    ...(part.thoughtSignature && { thoughtSignature: part.thoughtSignature }),
    creditsUsed: creditCost,
    requiresConfirmation,
    isConfirmed: false,
    waitingForConfirmation: requiresConfirmation,
    ...(callbackModeArg ? { callbackMode: callbackModeArg } : {}),
  };

  const toolMessageId = part.messageId ?? crypto.randomUUID();

  // Emit MESSAGE_CREATED + TOOL_CALL SSE events + create DB row
  await dbWriter.emitToolCall({
    toolMessageId,
    threadId,
    parentId: toolParentId,
    userId,
    model,
    skill,
    sequenceId,
    toolCall: toolCallData,
  });

  if (requiresConfirmation) {
    logger.debug(
      "[AI Stream] Tool requires confirmation - stream continues, batch aborts at finish-step",
      {
        messageId: toolMessageId,
        toolName: part.toolName,
        isIncognito: state.p.isIncognito,
      },
    );

    return {
      currentAssistantMessageId: prep.currentAssistantMessageId,
      currentAssistantContent: prep.currentAssistantContent,
      isInReasoningBlock: prep.isInReasoningBlock,
      currentParentId: toolParentId,
      requiresConfirmation: true,
      pendingToolMessage: {
        messageId: toolMessageId,
        toolCallData: {
          toolCall: toolCallData,
          parentId: toolParentId,
        },
      },
    };
  }

  logger.debug(
    "[AI Stream] Tool does NOT require confirmation - AI SDK will execute automatically",
    { messageId: toolMessageId, toolName: part.toolName, toolCallId },
  );

  return {
    currentAssistantMessageId: prep.currentAssistantMessageId,
    currentAssistantContent: prep.currentAssistantContent,
    isInReasoningBlock: prep.isInReasoningBlock,
    currentParentId: toolParentId,
    requiresConfirmation: false,
    pendingToolMessage: {
      messageId: toolMessageId,
      validationIssues: part.validationIssues,
      toolCallData: {
        toolCall: toolCallData,
        parentId: toolParentId,
      },
    },
  };
}

/**
 * Process tool-result event from stream
 */
export async function onToolResult(
  state: StreamLoopState,
  part: {
    type: "tool-result";
    toolCallId: string;
    toolName: string;
    output?: WidgetData;
    isError?: boolean;
  },
  pendingToolMessage: PendingToolData | undefined,
): Promise<{
  currentParentId: string | null;
} | null> {
  const {
    ctx,
    toolExecutionContext,
    threadId,
    isIncognito,
    userId,
    emittedToolResultIds,
    logger,
    t,
    model,
    skill,
  } = state.p;
  const { sequenceId, dbWriter } = ctx;

  if (!pendingToolMessage) {
    logger.error(
      "[AI Stream] Tool result received but no pending message found",
      {
        toolCallId: part.toolCallId,
        toolName: part.toolName,
      },
    );
    return null;
  }

  const { messageId: toolMessageId, toolCallData } = pendingToolMessage;

  const output = "output" in part ? part.output : undefined;
  const isError = "isError" in part ? part.isError : false;

  // Detect ErrorResponseType returned as a "successful" tool result.
  // When a tool returns fail({...}) without throwing, the AI SDK treats it as
  // isError=false, but the output is {success: false, message: ..., errorType: ...}.
  const errorMessage =
    output !== null &&
    output !== undefined &&
    typeof output === "object" &&
    !Array.isArray(output) &&
    "success" in output &&
    output.success === false &&
    "message" in output &&
    typeof output.message === "string"
      ? output.message
      : undefined;
  const isErrorResponse = errorMessage !== undefined;

  const effectiveIsError = isError || isErrorResponse;

  const structured =
    isErrorResponse && output !== null && typeof output === "object"
      ? parseToolFailureOutput(output)
      : undefined;
  const toolError = effectiveIsError
    ? (structured ??
      fail({
        message: isErrorResponse
          ? t("errors.toolExecutionErrorDetail", { error: errorMessage })
          : t("errors.toolExecutionError"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }))
    : undefined;

  if (
    toolError?.errorType.errorKey ===
    ErrorResponseTypes.VALIDATION_ERROR.errorKey
  ) {
    // Cancelled tools use the validation response shape on the wire. The
    // model's input was accepted and the tool still needs its stop result.
    if (!isToolCancellation(toolError)) {
      await logValidationFailure(
        state,
        toolCallData.toolCall,
        toolError.message,
        {
          toolMessageId,
          source: "tool-result",
          response: toolError,
        },
      );
    }
  } else {
    applyEndLoop(state, toolCallData.toolCall);
    if (toolError) {
      ctx.consumerEndLoop.failCall(toolCallData.toolCall.toolCallId);
    }
  }

  const serializedOutput =
    output === null || output === undefined
      ? undefined
      : z.json().safeParse(JSON.parse(JSON.stringify(output))).data;
  const cleanedOutput =
    serializedOutput === undefined
      ? undefined
      : sortObjectKeys(serializedOutput);

  const validatedOutput: WidgetData | undefined =
    cleanedOutput !== undefined && isValidToolResult(cleanedOutput)
      ? cleanedOutput
      : undefined;

  // detach: fire-and-forget, AI gets taskId immediately, result arrives later
  // wakeUp: original message is never modified - deferred message carries the real result
  // Both start as "pending" - handleTaskCompletion/resume-stream backfill when done
  const isBackground =
    !effectiveIsError &&
    (toolCallData.toolCall.callbackMode === "detach" ||
      toolCallData.toolCall.callbackMode === "wakeUp");
  // Mark as "pending" for remote wait when:
  // 1. toolExecutionContext.waitingForRemoteResult=true - set by escalateToTask or remote queue WAIT/END_LOOP
  //    before processToolResult is called. This covers escalated tools (e.g. claude-code) whose
  //    own output shape doesn't signal pending.
  // 2. Output shape {status: "status.pending"} - set by execute-tool for remote queue WAIT/wakeUp.
  //    tools-loader unwraps success().data, so output is {status: "status.pending"} directly.
  // NOTE: detach mode also returns {taskId, status: "status.pending"} but that IS the final result
  // (the task was detached successfully). Do NOT treat detach as isWaitingForRemote - its result
  // must be written to DB so handleTaskCompletion can attach the deferred result later.
  const isDetach = toolCallData.toolCall.callbackMode === "detach";
  // Prefer this call's own recorded outcome; the shared flag may have been
  // raised by a parallel sibling still waiting on its remote task.
  let isWaitingForRemote =
    !effectiveIsError &&
    !isDetach &&
    (pendingToolMessage.remoteWait ??
      toolExecutionContext.waitingForRemoteResult === true);
  if (
    !isWaitingForRemote &&
    !effectiveIsError &&
    !isDetach &&
    output !== null &&
    output !== undefined
  ) {
    if (
      typeof output === "object" &&
      !Array.isArray(output) &&
      "status" in output &&
      output.status === "status.pending"
    ) {
      isWaitingForRemote = true;
    } else if (typeof output === "string") {
      try {
        const parsed = z.json().safeParse(JSON.parse(output)).data;
        if (
          typeof parsed === "object" &&
          parsed !== null &&
          !Array.isArray(parsed) &&
          "status" in parsed &&
          parsed.status === "status.pending"
        ) {
          isWaitingForRemote = true;
        }
      } catch {
        // Not JSON, ignore
      }
    }
    // A tool that signals pending via its OUTPUT SHAPE (execute-tool's remote
    // queue WAIT / wakeUp — the loop-remote path where the executor's own
    // execute-tool returns {status:"status.pending"} rather than going through
    // escalateToTask) must ALSO raise the SHARED toolExecutionContext flag. The
    // finish-step abort (REMOTE_TOOL_WAIT) and the SDK stopWhen predicate both
    // key off `toolExecutionContext.waitingForRemoteResult`; without setting it the loop
    // starts another model turn with a pending (result-less) tool message and the
    // AI SDK throws AI_NoOutputGeneratedError → the whole turn surfaces as a
    // STREAM_ERROR instead of cleanly parking in "waiting" for the revival.
    if (isWaitingForRemote) {
      toolExecutionContext.waitingForRemoteResult = true;
    }
  }

  // For wait/wakeUp-escalated tools (isWaitingForRemote=true): the tool message
  // stays in "executing" state with no result - the real result arrives via
  // handleTaskCompletion → resume-stream when the background task completes.
  // Do NOT emit any result now; leave the message as-is in DB.
  // Only on cancel will a "failed/cancelled" result be written (by cancel/repository.ts).
  // A `waiting_for_confirmation` placeholder is NOT a remote-pending result — it
  // is the confirmation gate's/APPROVE mode's authoritative "halt, await user"
  // marker that MUST be written to the tool message (the abort at finish-step +
  // the phase-2 re-execution both key off it). When this tool runs in a PARALLEL
  // batch alongside a genuinely remote-pending sibling, toolExecutionContext's shared
  // `waitingForRemoteResult` flag leaks onto it and would wrongly skip the write,
  // leaving the approve tool message result-less. Never skip a confirmation
  // placeholder.
  const outputRecord = isPlainRecord(output) ? output : undefined;
  const innerResult = outputRecord?.["result"];
  const isConfirmationPlaceholder =
    outputRecord?.["status"] === "waiting_for_confirmation" ||
    (isPlainRecord(innerResult) &&
      innerResult["status"] === "waiting_for_confirmation");
  // A wakeUp DISPATCH result carries a `taskId` — the phase-1 acknowledgement the
  // model MUST see (its two-phase judgement keys off "the dispatch returned a
  // taskId and no responsePath yet"). Unlike `wait` (which has no result at all
  // until revival), wakeUp's `{taskId, status:pending}` IS a real phase-1 result,
  // exactly like detach. On loop-remote the executor's execute-tool returns this
  // via the {status:pending} shape, so isWaitingForRemote is set and the write
  // was SKIPPED — leaving the phase-1 tool message result NULL. The model then
  // read a taskId-less dispatch and (correctly, given the data) judged phase-2
  // FAILED. Write the dispatch result when it carries a taskId; the real output
  // still arrives later as the DEFERRED message via revival.
  const outputHasTaskId = typeof outputRecord?.["taskId"] === "string";
  if (
    isWaitingForRemote &&
    !effectiveIsError &&
    !isConfirmationPlaceholder &&
    !outputHasTaskId
  ) {
    logger.debug(
      "[AI Stream] Skipping tool result emit - tool is waiting for remote task",
      {
        toolMessageId,
        toolName: part.toolName,
      },
    );
    return { currentParentId: toolMessageId };
  }

  // Confirmation-gate marker: execute-tool's requiresConfirmation gate returns
  // { result: { status: "waiting_for_confirmation", toolName } } WITHOUT
  // executing. The gate also mutates the pendingToolMessages entry, but the AI
  // SDK may run execute() before the tool-call event registers that entry
  // (spin-wait race) — then the mutation lands nowhere and the message would
  // finalize as an ordinary completed result, silently skipping the approval
  // UI. The marker in the output is authoritative: force the parked shape.
  // (Same detection as the isWaitingForRemote-skip guard above — reuse it.)
  const gateParked = !effectiveIsError && isConfirmationPlaceholder;

  const toolCallWithResult = normalizeWaitingExecuteToolCall({
    ...toolCallData.toolCall,
    ...(gateParked
      ? {
          requiresConfirmation: true,
          waitingForConfirmation: true,
          isConfirmed: false,
        }
      : effectiveIsError
        ? { waitingForConfirmation: false }
        : {}),
    result: effectiveIsError ? undefined : validatedOutput,
    error: toolError,
    isPartial: false,
    status: effectiveIsError
      ? "failed"
      : isBackground
        ? "pending"
        : "completed",
  });
  if (gateParked) {
    // Mirror of the gate's stream-side effect — guarantees the abort at
    // finish-step even if the per-call snapshot propagation was missed.
    ctx.stepHasToolsAwaitingConfirmation = true;
  }

  try {
    await dbWriter.emitToolResult({
      toolMessageId,
      threadId,
      parentId: toolCallData.parentId,
      userId,
      model,
      skill,
      sequenceId,
      toolCall: toolCallWithResult,
      toolName: part.toolName,
      result: validatedOutput,
      error: toolError,
      skipSseEmit: emittedToolResultIds?.has(toolMessageId),
    });
  } catch (e) {
    logger.error("[AI Stream] Failed to process tool result", parseError(e));
    return null;
  }

  logger.debug("[AI Stream] TOOL MESSAGE_CREATED event sent", {
    messageId: toolMessageId,
    toolName: part.toolName,
    isIncognito,
  });

  // Note: for detach tasks, the execute-tool goroutine handles its own
  // handleTaskCompletion call (WS event, optional wakeUp revival). Do NOT
  // call handleTaskCompletion here - it would race with the goroutine and
  // overwrite the initial { taskId, status, hint } result with null.
  //
  // For wakeUp tools (local or remote): revival is handled by ONE code path:
  // goroutine finishes → handleTaskCompletion → resume-stream → deferred + revival.
  // Do NOT publish wakeUp signals here - that would create duplicate revivals.

  return {
    currentParentId: toolMessageId,
  };
}
