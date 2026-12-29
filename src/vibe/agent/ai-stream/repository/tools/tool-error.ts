/** Tool calls the SDK refused: repaired and run, or answered with the reason. */

import "server-only";

import { getErrorMessage } from "@ai-sdk/provider";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import type { WidgetData } from "next-vibe/core/utils/json";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { isToolCancellation } from "next-vibe/execute-tool/tool-cancel";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import { EXECUTE_TOOL_ENVELOPE_HINT } from "next-vibe/platforms/ai/tool-arguments";
import { Platform } from "next-vibe/platforms/platforms";

import { getEndpoint } from "@/generated/endpoints/endpoint";

import type { ToolCall } from "../../../chat/db";
import { withMediaMarkdownLink } from "../../../chat/storage/storage-url";
import { parseNativeToolName } from "../../providers/native-agent/tool-name";
import type { StreamLoopState } from "../loop/state";
import type { PendingToolData } from "../run-state/stream";
import { applyEndLoop } from "./apply-end-loop";
import {
  discoveredToolInputError,
  executeFallbackTool,
  type FallbackToolRefusal,
  normalizeDiscoveredImageInput,
  settleFallbackOutput,
} from "./discovered-tool";
import { modelDispatchControls } from "./execute-tool-args";
import { isPlainRecord } from "./plain-record";
import { isTurnEndedByUser, logToolCallFailure } from "./tool-failure-log";
import { isSdkToolValidationMessage } from "./tool-validation-delivery";
import { logValidationFailure } from "./validation-failure";

/**
 * Process tool-error event from stream.
 *
 * When the AI model calls a tool not in the visible tools set (e.g. discovered
 * via tool-help), the AI SDK emits a tool-error. This handler catches that
 * case and either:
 * 1. Executes the tool via execute-tool (RouteExecuteRepository) if it's in availableTools
 * 2. Returns a "tool disabled by user" error to the model (if not in availableTools)
 * 3. Handles confirmation requirements (if tool requires confirmation)
 *
 * Checks permissions (activeToolNames) and confirmation requirements (toolsConfig)
 * before executing the tool. Mirrors the behavior of a regular tool-call + tool-result
 * flow for tools discovered via tool-help.
 */
export async function onToolError(
  state: StreamLoopState,
  part: {
    type: "tool-error";
    toolCallId: string;
    toolName: string;
    providerExecuted?: boolean;
    /** Raw input from the AI SDK — present even when validation fails before execute(). */
    input?: WidgetData;
    error?: WidgetData | Error;
  },
  pendingToolMessage: PendingToolData | undefined,
): Promise<{
  currentParentId: string | null;
} | null> {
  const {
    ctx,
    threadId,
    userId,
    activeToolNames,
    toolsConfig,
    toolExecutionContext,
    logger,
    t,
    model,
    skill,
  } = state.p;
  const { sequenceId, dbWriter } = ctx;

  if (!pendingToolMessage) {
    // tool-error arrived without a preceding tool-call (e.g. validation failed
    // at the AI SDK layer before our execute() ran). Recover using the input the
    // SDK carries on the error part so the original payload is preserved in DB.
    if (part.input === undefined) {
      logger.warn(
        "[AI Stream] Tool error with no pending message and no input",
        {
          toolName: part.toolName,
          toolCallId: part.toolCallId,
        },
      );
      if (isTurnEndedByUser(state.p.streamAbortController.signal.reason)) {
        return null;
      }
      logToolCallFailure({
        logger,
        toolCallId: part.toolCallId,
        toolName: part.toolName,
        targetToolName: undefined,
        error: fail({
          message: t("errors.toolExecutionFailed"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        }),
        model,
      });
    }
    const prep = await state.ensureAssistantMessage(ctx.currentParentId);
    const toolCallId = part.toolCallId;
    const recoveredToolCall: ToolCall = {
      toolCallId,
      toolName: part.toolName,
      args: part.input === undefined ? null : part.input,
      creditsUsed: 0,
      requiresConfirmation: false,
      isConfirmed: false,
      waitingForConfirmation: false,
      isPartial: false,
      status: "failed",
    };
    const toolMessageId = crypto.randomUUID();
    const parentId = prep.currentParentId;
    await dbWriter.emitToolCall({
      toolMessageId,
      threadId,
      parentId,
      userId,
      model,
      skill,
      sequenceId,
      toolCall: recoveredToolCall,
    });
    const recovered = { toolCall: recoveredToolCall, parentId };
    if (
      typeof part.error === "string" &&
      isSdkToolValidationMessage(part.error, part.toolName)
    ) {
      // Some transports send only tool-error. The SDK's string embeds raw
      // input before the issue details. Exclude that echo from telemetry.
      const issueStart = part.error.lastIndexOf("\nError message: ");
      const issues =
        issueStart >= 0
          ? part.error.slice(issueStart + "\nError message: ".length)
          : part.toolName === EXECUTE_TOOL_ALIAS
            ? EXECUTE_TOOL_ENVELOPE_HINT
            : "Expected a JSON object matching the tool argument schema.";
      return emitOriginalToolError(
        state,
        {
          ...part,
          error: await logValidationFailure(state, recoveredToolCall, issues, {
            toolMessageId,
            source: "provider-input",
            modelError: part.error,
          }),
        },
        toolMessageId,
        recovered,
        ErrorResponseTypes.VALIDATION_ERROR,
      );
    }
    const unknownUnmatchedTool =
      !part.providerExecuted && !(await getEndpoint(part.toolName));
    return emitOriginalToolError(
      state,
      part,
      toolMessageId,
      recovered,
      unknownUnmatchedTool
        ? ErrorResponseTypes.INVALID_REQUEST_ERROR
        : ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    );
  }

  const { messageId: toolMessageId, toolCallData } = pendingToolMessage;

  if (part.providerExecuted && parseNativeToolName(part.toolName)) {
    return emitOriginalToolError(state, part, toolMessageId, toolCallData);
  }

  if (pendingToolMessage.validationIssues) {
    const issues = await logValidationFailure(
      state,
      toolCallData.toolCall,
      pendingToolMessage.validationIssues,
      {
        toolMessageId,
        source: "recorded-input",
        modelError: getErrorMessage(part.error),
      },
    );
    return emitOriginalToolError(
      state,
      { ...part, error: issues },
      toolMessageId,
      toolCallData,
      ErrorResponseTypes.VALIDATION_ERROR,
    );
  }

  // Step 1: Check if tool is allowed (activeToolNames permission layer).
  // null = all tools allowed. If set and tool not in it, it's disabled for this user.
  if (activeToolNames !== null && !activeToolNames.has(part.toolName)) {
    // Could be unknown tool or just disabled - check if it exists at all
    const unknownEndpoint = await getEndpoint(part.toolName);
    if (!unknownEndpoint) {
      // Tool doesn't exist in the catalog: classify as model input (400),
      // matching execute-tool's tool-route-not-in-local-catalog, never 500
      // provider failure (prod 2026-12-22 umTlGGtCnFYW6Q-S).
      return emitOriginalToolError(
        state,
        part,
        toolMessageId,
        toolCallData,
        ErrorResponseTypes.INVALID_REQUEST_ERROR,
      );
    }

    logger.debug(
      "[AI Stream] Tool not in availableTools - returning disabled error to model",
      {
        toolName: part.toolName,
        toolCallId: part.toolCallId,
        messageId: toolMessageId,
      },
    );

    const disabledError = withRouteFailureSource(
      fail({
        message: t("errors.toolDisabledByUser"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      }),
      "endpoint-access",
      "tool-disabled-by-user",
      {
        toolName: part.toolName,
      },
    );
    await settleFallbackOutput(state, part.toolCallId, disabledError);

    const toolCallWithError: ToolCall = {
      ...toolCallData.toolCall,
      error: disabledError,
      isPartial: false,
      // Terminal state: without it the tool message stays status-null
      // forever — a permanently-"pending" dead end in the thread.
      status: "failed",
    };

    await dbWriter.emitToolResult({
      toolMessageId,
      threadId,
      parentId: toolCallData.parentId,
      userId,
      model,
      skill,
      sequenceId,
      toolCall: toolCallWithError,
      toolName: part.toolName,
      result: undefined,
      error: disabledError,
      skipSseEmit: false,
    });

    return { currentParentId: toolMessageId };
  }

  // Step 2: Check confirmation requirements.
  // toolsConfig already has the resolved value from setup.
  // For fallback tools (not in pinnedTools), lazy-load to get definition default.
  const toolConfig = toolsConfig.get(part.toolName);
  let requiresConfirmation = toolConfig?.requiresConfirmation;
  if (requiresConfirmation === undefined) {
    const endpoint = await getEndpoint(part.toolName);
    requiresConfirmation = endpoint?.requiresConfirmation ?? false;
  }

  const args = toolCallData.toolCall.rawArgs ?? toolCallData.toolCall.args;
  let invalidConfirmation: FallbackToolRefusal | null = null;
  let repairedConfirmationArgs: Record<string, WidgetData> | undefined;
  if (requiresConfirmation) {
    const { validateBeforeConfirmation } =
      await import("next-vibe/execute-tool/repository/confirm-validate");
    const { user, locale } = state.p;
    let input: Record<string, WidgetData> | null = null;
    if (isPlainRecord(args)) {
      const { callbackMode, ...directInput } = args;
      input = directInput;
      const repaired = normalizeDiscoveredImageInput(
        part.toolName,
        directInput,
      );
      if (repaired !== directInput) {
        invalidConfirmation = await discoveredToolInputError(
          state,
          part.toolName,
          repaired,
          callbackMode !== undefined &&
            !modelDispatchControls(part.toolName, args).callbackMode,
        );
        // Confirmation dispatches the stored direct args to the endpoint.
        repairedConfirmationArgs = repaired;
        input = repaired;
      }
      if (!invalidConfirmation && part.toolName !== EXECUTE_TOOL_ALIAS) {
        // The card runs what it stores: fill in the chat's files here too.
        const { completeNamedTargetInput } =
          await import("next-vibe/platforms/ai/tools-loader");
        const completed = await completeNamedTargetInput(part.toolName, input, {
          user,
          logger,
          toolExecutionContext,
        });
        if (completed.issues.length > 0) {
          invalidConfirmation = await discoveredToolInputError(
            state,
            part.toolName,
            completed.input,
            false,
            completed.issues,
          );
        } else if (completed.input !== input) {
          repairedConfirmationArgs = completed.input;
          input = completed.input;
        }
      }
    }
    if (!invalidConfirmation) {
      const error = input
        ? await validateBeforeConfirmation({
            ctx: {
              toolName: part.toolName,
              user,
              locale,
              logger,
              toolExecutionContext,
              platform: Platform.AI,
            },
            input,
          })
        : fail({
            message: t("errors.toolExecutionErrorDetail", {
              error:
                part.toolName === EXECUTE_TOOL_ALIAS
                  ? EXECUTE_TOOL_ENVELOPE_HINT
                  : "Expected a JSON object matching the tool argument schema.",
            }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
      if (error) {
        invalidConfirmation = {
          error,
          validatedInput:
            part.toolName === EXECUTE_TOOL_ALIAS
              ? undefined
              : (input ?? undefined),
        };
      }
    }
  }

  if (requiresConfirmation && !invalidConfirmation) {
    logger.debug(
      "[AI Stream] Fallback tool requires confirmation - emitting TOOL_WAITING",
      {
        toolName: part.toolName,
        toolCallId: part.toolCallId,
        messageId: toolMessageId,
      },
    );

    // Update the tool call data with confirmation info
    const toolCallWithConfirmation: ToolCall = {
      ...toolCallData.toolCall,
      ...(repairedConfirmationArgs && {
        args: repairedConfirmationArgs,
        rawArgs: args,
      }),
      requiresConfirmation: true,
      waitingForConfirmation: true,
      isConfirmed: false,
    };

    // Re-emit the tool call with confirmation data and emit TOOL_WAITING
    await dbWriter.emitToolResult({
      toolMessageId,
      threadId,
      parentId: toolCallData.parentId,
      userId,
      model,
      skill,
      sequenceId,
      toolCall: toolCallWithConfirmation,
      toolName: part.toolName,
      result: undefined,
      error: undefined,
      skipSseEmit: false,
    });

    state.p.ctx.stepHasToolsAwaitingConfirmation = true;
    return {
      currentParentId: toolMessageId,
    };
  }

  // Step 4: Execute the tool (same as regular tool execution). Timed as
  // tool execution: the SDK saw only its own refusal (turn-timing.ts).
  const endFallbackTiming = invalidConfirmation
    ? undefined
    : state.p.timing?.fallbackToolExecution(part.toolCallId, part.toolName);
  const fallbackResult =
    invalidConfirmation ??
    (await executeFallbackTool(state, part.toolName, args, part.toolCallId, {
      toolMessageId,
      leafMessageId: toolCallData.parentId,
    }).finally(() => endFallbackTiming?.()));

  if (fallbackResult && "data" in fallbackResult) {
    applyEndLoop(state, toolCallData.toolCall);
    await settleFallbackOutput(
      state,
      part.toolCallId,
      withMediaMarkdownLink(fallbackResult.data),
    );
    logger.debug(
      "[AI Stream] Tool fallback execution succeeded (discovered via tool-help)",
      {
        toolName: part.toolName,
        toolCallId: part.toolCallId,
        messageId: toolMessageId,
      },
    );

    const toolCallWithResult: ToolCall = {
      ...toolCallData.toolCall,
      result: fallbackResult.data,
      creditsUsed: toolsConfig.get(part.toolName)?.credits ?? 0,
      isPartial: false,
    };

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
      result: fallbackResult.data,
      error: undefined,
      skipSseEmit: false,
    });

    logger.debug("[AI Stream] TOOL_RESULT event sent (fallback)", {
      messageId: toolMessageId,
      toolName: part.toolName,
      isIncognito: state.p.isIncognito,
    });

    return {
      currentParentId: toolMessageId,
    };
  }

  // Execution failed with a known error - emit it as a tool result so the model can retry
  if (fallbackResult && "error" in fallbackResult) {
    // executeFallbackTool already logged the failure at the right level.
    logger.debug("[AI Stream] Emitting tool error result to model", {
      toolName: part.toolName,
      errorKey: fallbackResult.error.errorType.errorKey,
      toolCallId: part.toolCallId,
    });

    // Pass the actual error message from the tool so the model gets actionable context,
    // not a generic "please try again" that hides what went wrong.
    const errorResponse = fallbackResult.error;
    if (
      errorResponse.errorType.errorKey ===
        ErrorResponseTypes.VALIDATION_ERROR.errorKey &&
      // A stopped call uses the validation shape; its input was fine.
      !isToolCancellation(errorResponse)
    ) {
      await logValidationFailure(
        state,
        toolCallData.toolCall,
        errorResponse.message,
        {
          toolMessageId,
          source: "fallback-result",
          response: errorResponse,
          validatedInput: fallbackResult.validatedInput,
          validationIssues: fallbackResult.validationIssues,
        },
      );
    } else {
      applyEndLoop(state, toolCallData.toolCall);
      state.p.ctx.consumerEndLoop.failCall(toolCallData.toolCall.toolCallId);
    }
    await settleFallbackOutput(state, part.toolCallId, errorResponse);
    const toolCallWithError: ToolCall = {
      ...toolCallData.toolCall,
      error: errorResponse,
      isPartial: false,
      status: "failed",
    };

    await dbWriter.emitToolResult({
      toolMessageId,
      threadId,
      parentId: toolCallData.parentId,
      userId,
      model,
      skill,
      sequenceId,
      toolCall: toolCallWithError,
      toolName: part.toolName,
      result: undefined,
      error: toolCallWithError.error,
      skipSseEmit: false,
    });

    return {
      currentParentId: toolMessageId,
    };
  }

  // Unknown failure - emit original SDK error
  return emitOriginalToolError(state, part, toolMessageId, toolCallData);
}

/**
 * Emit the original error result when fallback is not possible.
 */
async function emitOriginalToolError(
  state: StreamLoopState,
  part: {
    type: "tool-error";
    toolCallId: string;
    toolName: string;
    error?: WidgetData | Error;
  },
  toolMessageId: string,
  toolCallData: {
    toolCall: ToolCall;
    parentId: string | null;
  },
  errorType = ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
): Promise<{
  currentParentId: string | null;
}> {
  const { ctx, threadId, isIncognito, userId, logger, t, model, skill } =
    state.p;
  const { sequenceId, dbWriter } = ctx;

  // Build a proper ErrorResponseType from the SDK error.
  // We never trust it to be ErrorResponseType; always wrap via fail().
  const sdkError = "error" in part ? part.error : undefined;
  const sdkErrorMessage =
    sdkError &&
    typeof sdkError === "object" &&
    sdkError !== null &&
    "message" in sdkError &&
    typeof sdkError.message === "string"
      ? sdkError.message
      : typeof sdkError === "string"
        ? sdkError
        : undefined;

  const error: ErrorResponseType = sdkErrorMessage
    ? fail({
        message: t("errors.toolExecutionErrorDetail", {
          error: sdkErrorMessage,
        }),
        errorType,
      })
    : fail({
        message: t("errors.toolExecutionFailed"),
        errorType,
      });

  logger.debug("[AI Stream] Tool error event received", {
    toolName: part.toolName,
    error,
    toolCallId: part.toolCallId,
    messageId: toolMessageId,
  });

  const toolCallWithError: ToolCall = {
    ...toolCallData.toolCall,
    error,
    isPartial: false,
    // Terminal state: without it the tool message stays status-null
    // forever — a permanently-"pending" dead end in the thread.
    status: "failed",
  };

  await dbWriter.emitToolResult({
    toolMessageId,
    threadId,
    parentId: toolCallData.parentId,
    userId,
    model,
    skill,
    sequenceId,
    toolCall: toolCallWithError,
    toolName: part.toolName,
    result: undefined,
    error,
    skipSseEmit: false,
  });

  logger.debug("[AI Stream] TOOL_RESULT event sent (error)", {
    messageId: toolMessageId,
    toolName: part.toolName,
    isIncognito,
  });

  return {
    currentParentId: toolMessageId,
  };
}
