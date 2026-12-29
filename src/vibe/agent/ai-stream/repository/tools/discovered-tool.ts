/** Runs a tool the model found through tool-help and called directly. */

import "server-only";

import { errorResponseSchema } from "next-vibe/core/route/error-response.schema";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { type WidgetData, WidgetDataSchema } from "next-vibe/core/utils/json";
import {
  CallbackMode,
  EXECUTE_TOOL_ALIAS,
} from "next-vibe/execute-tool/constants";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { httpFailureSource } from "next-vibe/logger/security-event";
import {
  EXECUTE_TOOL_ENVELOPE_HINT,
  loggedToolName,
  safeToolIssues,
} from "next-vibe/platforms/ai/tool-arguments";
import { Platform } from "next-vibe/platforms/platforms";

import {
  chatMediaNames,
  inheritChatMediaNames,
} from "../../../chat/storage/chat-media-names";
import { IMAGE_GEN_ALIAS } from "../../../media/image-generation/constants";
import { createFixtureFetch } from "../../testing/fetch-cache";
import {
  liveExecuteToolOutput,
  toolOutputForModel,
} from "../context/tool-output";
import type { StreamLoopState } from "../loop/state";
import {
  describeExecuteToolInputEncoding,
  describeExecuteToolValidationStage,
  describeNestedExecuteToolArgs,
  describeToolArgShape,
  modelDispatchControls,
  normalizeExecuteToolArgs,
} from "./execute-tool-args";
import { isPlainRecord } from "./plain-record";
import { toolValidationReceipt } from "./tool-validation-delivery";
import { reportOnDelivery } from "./tool-validation-outcome";

/**
 * The model reads a fallback call's real outcome in its next step, shaped and
 * bounded like a native tool result (loop/model-run.ts toModelOutput).
 */
export async function settleFallbackOutput(
  state: StreamLoopState,
  toolCallId: string,
  outcome: WidgetData | ErrorResponseType,
): Promise<void> {
  const { modelConfig, logger, toolExecutionContext } = state.p;
  const mediaNames = chatMediaNames(toolExecutionContext);
  const fetchImpl = createFixtureFetch(toolExecutionContext, logger);
  const value = WidgetDataSchema.safeParse(
    JSON.parse(JSON.stringify(outcome ?? null)),
  );
  const failedErrorKey =
    errorResponseSchema.safeParse(outcome).data?.errorType.errorKey;
  state.fallbackToolOutputs.settle(
    toolCallId,
    value.success
      ? await toolOutputForModel(
          await liveExecuteToolOutput(
            value.data,
            modelConfig,
            logger,
            mediaNames,
            fetchImpl,
          ),
          mediaNames,
          modelConfig.contextWindow,
        )
      : null,
    failedErrorKey === undefined
      ? undefined
      : failedErrorKey === ErrorResponseTypes.VALIDATION_ERROR.errorKey
        ? "input"
        : "tool",
  );
}

/** A discovered image tool takes its fields directly, even outside execute-tool. */
export function normalizeDiscoveredImageInput(
  toolName: string,
  args: Record<string, WidgetData>,
): Record<string, WidgetData> {
  if (toolName !== IMAGE_GEN_ALIAS) {
    return args;
  }
  const { input, ...direct } = args;
  if (!isPlainRecord(input) || Object.hasOwn(input, "callbackMode")) {
    return args;
  }
  // A direct prompt can arrive alongside the repeated envelope. Keep both
  // sources when their fields agree and leave conflicting inputs for validation.
  if (
    typeof (direct["prompt"] ?? input["prompt"]) !== "string" ||
    Object.entries(input).some(
      ([key, value]) => Object.hasOwn(direct, key) && direct[key] !== value,
    )
  ) {
    return args;
  }
  return { ...input, ...direct };
}

/**
 * A discovered (not offered) tool's arguments get the repairs an execute-tool
 * envelope gets: qwen4 sent cortex-list { input: { path } } (prod 2026-12-19
 * 5qqvW1nQ) and read "Unknown key 'input'", because this path skipped the
 * normalization the offered and wrapped paths share.
 */
function normalizeDiscoveredInput(
  toolName: string,
  args: Record<string, WidgetData>,
): Record<string, WidgetData> {
  const enveloped = normalizeExecuteToolArgs({ toolName, input: args });
  const input = enveloped["input"];
  return enveloped["toolName"] === toolName &&
    enveloped["instanceId"] === undefined &&
    enveloped["callbackMode"] === undefined &&
    isPlainRecord(input)
    ? input
    : args;
}

export interface FallbackToolRefusal {
  error: ErrorResponseType;
  validatedInput?: Record<string, WidgetData>;
  validationIssues?: readonly string[];
}

export async function discoveredToolInputError(
  state: StreamLoopState,
  toolName: string,
  input: Record<string, WidgetData>,
  invalidCallbackMode: boolean,
  openIssues: readonly string[] = [],
): Promise<FallbackToolRefusal | null> {
  const { modelTargetIssues } =
    await import("next-vibe/platforms/ai/tools-loader");
  const issues = await modelTargetIssues(
    toolName,
    input,
    state.p.user,
    "model",
    {
      user: state.p.user,
      locale: state.p.locale,
      platform: Platform.AI,
      toolExecutionContext: state.p.toolExecutionContext,
    },
  );
  issues.push(...openIssues);
  if (invalidCallbackMode) {
    issues.push(
      `callbackMode: expected ${Object.values(CallbackMode).join("|")}`,
    );
  }
  return issues.length > 0
    ? {
        error: fail({
          message: state.p.t("errors.toolExecutionErrorDetail", {
            error: issues.join(". "),
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        validatedInput: toolName === EXECUTE_TOOL_ALIAS ? undefined : input,
        validationIssues: issues,
      }
    : null;
}

/**
 * Execute a discovered tool via execute-tool (the single execution path).
 * Returns { data } on success, { error } on failure so callers can forward errors to the model.
 */
export async function executeFallbackTool(
  state: StreamLoopState,
  toolName: string,
  args: WidgetData | undefined,
  toolCallId: string,
  callMessage: { toolMessageId: string; leafMessageId: string | null },
): Promise<{ data: WidgetData } | FallbackToolRefusal | null> {
  const { user, locale, logger, model, skill } = state.p;
  const sharedContext = state.p.toolExecutionContext;
  // The same per-call identity tools-loader gives a native call: without it
  // a model's ai-run from an incognito thread counted as a direct background
  // run (prod bzdJzrt 2026-12-15: guest refused; a signed-in user's sub-run
  // would have left incognito), and DETACH task ids lost their call id.
  const toolExecutionContext = {
    ...sharedContext,
    waitingForRemoteResult: false as boolean | undefined,
    callerToolCallId: toolCallId,
    currentToolMessageId: callMessage.toolMessageId,
    leafMessageId: callMessage.leafMessageId ?? sharedContext.leafMessageId,
  };
  inheritChatMediaNames(sharedContext, toolExecutionContext);

  try {
    logger.debug(
      "[AI Stream] Attempting fallback execution for discovered tool",
      { toolName },
    );

    const { runEndpointByName } =
      await import("next-vibe/execute-tool/repository/run-endpoint-by-name");

    // Tool-call args are always a JSON object; narrow the loose WidgetData type.
    if (args !== undefined && !isPlainRecord(args)) {
      return {
        error: fail({
          message: state.p.t("errors.toolExecutionErrorDetail", {
            error:
              toolName === EXECUTE_TOOL_ALIAS
                ? EXECUTE_TOOL_ENVELOPE_HINT
                : "Expected a JSON object matching the tool argument schema.",
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
      };
    }
    const rawArgs = args ?? {};
    const controls = modelDispatchControls(toolName, rawArgs);
    const { callbackMode: requestedMode, ...targetArgs } = rawArgs;
    const wrapper = toolName === EXECUTE_TOOL_ALIAS;
    const { completeNamedTargetInput } =
      await import("next-vibe/platforms/ai/tools-loader");
    const { input: inputArgs, issues: openIssues } = wrapper
      ? { input: normalizeExecuteToolArgs(rawArgs), issues: [] }
      : await completeNamedTargetInput(
          toolName,
          normalizeDiscoveredInput(
            toolName,
            normalizeDiscoveredImageInput(toolName, targetArgs),
          ),
          { user, logger, toolExecutionContext },
        );
    const validatedInput = wrapper ? undefined : inputArgs;
    const inputError = await discoveredToolInputError(
      state,
      toolName,
      inputArgs,
      !wrapper && requestedMode !== undefined && !controls.callbackMode,
      openIssues,
    );
    if (inputError) {
      return inputError;
    }
    const callbackMode = wrapper
      ? CallbackMode.WAIT
      : (controls.callbackMode ?? CallbackMode.WAIT);
    const result = await runEndpointByName({
      toolName,
      input: inputArgs,
      callbackMode,
      user,
      locale,
      logger,
      toolExecutionContext,
      platform: Platform.AI,
    });
    // Flags the loop reads from the shared context (tools-loader does the same).
    if (toolExecutionContext.waitingForRemoteResult) {
      sharedContext.waitingForRemoteResult = true;
      sharedContext.pendingTimeoutMs = toolExecutionContext.pendingTimeoutMs;
    }
    if (toolExecutionContext.stepHasToolsAwaitingConfirmation) {
      sharedContext.stepHasToolsAwaitingConfirmation = true;
    }
    sharedContext.suppressedWakeUpToolMessageIds ??=
      toolExecutionContext.suppressedWakeUpToolMessageIds;

    if (!result.success) {
      // The error goes back to the model as its tool result. Bad input /
      // denied / not-found are usually the model's mistake, but schema bugs (enum keys,
      // nested execute-tool args) surfaced here too - keep warn; errorKey splits them.
      const isServerFailure = result.errorType.errorCode >= 500;
      const catalogToolName = loggedToolName(toolName);
      const failureSource = httpFailureSource(result);
      const failure = {
        toolName: catalogToolName,
        threadId: state.p.threadId,
        // A tool still dispatched after the user cancelled means the cancel
        // did not stop the loop (pairs with the client's cancel timeout).
        streamAborted: state.p.streamAbortController.signal.aborted,
        error: safeToolIssues(
          catalogToolName === "[unrecognized]" && toolName.length > 0
            ? result.message.replaceAll(toolName, catalogToolName)
            : result.message,
          rawArgs,
        ),
        errorKey: result.errorType.errorKey,
        errorCode: result.errorType.errorCode,
        serverFailure: isServerFailure,
        causeKey: result.cause?.errorType.errorKey ?? null,
        fallbackToolRefusal: {
          stage: failureSource?.stage ?? null,
          denialCode: failureSource?.denialCode ?? null,
          allowanceScope: result.allowance?.scope ?? null,
          publicRoleDenial: result.publicRoleDenial ?? false,
          callbackMode,
          // The deciding layer's numbers (credit hold: required, available,
          // reserved), so a refusal row shows whether it was correct.
          evidence: failureSource?.evidence ?? null,
        },
        fallbackToolOffer: {
          included: Object.hasOwn(state.p.tools ?? {}, toolName),
          localCatalogMatch: catalogToolName !== "[unrecognized]",
          count: Object.keys(state.p.tools ?? {}).length,
          apiProvider: state.p.modelConfig.apiProvider,
          providerModel: state.p.modelConfig.providerModel,
          finishedSteps: state.p.ctx.tokenStepCount,
        },
        argsShape: describeToolArgShape(args),
        // Top-level key names only (never values): shows whether the model
        // sent a field under another name (repairable) or left it out.
        argKeys: Object.keys(rawArgs).slice(0, 12).join(", "),
        dispatchedArgsShape: describeToolArgShape(inputArgs),
        executeToolTargetShape:
          toolName === EXECUTE_TOOL_ALIAS
            ? describeToolArgShape(rawArgs["toolName"])
            : undefined,
        executeToolInputShape:
          toolName === EXECUTE_TOOL_ALIAS
            ? describeToolArgShape(rawArgs["input"])
            : undefined,
        executeToolInputEncoding:
          toolName === EXECUTE_TOOL_ALIAS
            ? describeExecuteToolInputEncoding(rawArgs["input"])
            : undefined,
        normalizedInputShape:
          toolName === EXECUTE_TOOL_ALIAS
            ? describeToolArgShape(inputArgs["input"])
            : undefined,
        executeToolValidationStage:
          toolName === EXECUTE_TOOL_ALIAS &&
          result.errorType.errorKey === "errorTypes.validation_error"
            ? describeExecuteToolValidationStage(inputArgs)
            : undefined,
        ...(toolName === EXECUTE_TOOL_ALIAS
          ? describeNestedExecuteToolArgs(rawArgs["input"])
          : {}),
        // Which model keeps sending malformed calls (tool-description fix
        // vs model quirk); `repaired` = normalizeExecuteToolArgs changed them.
        model,
        skill: skill ?? null,
        // Only the execute-tool wrapper is normalized; a direct tool call
        // always dispatches a copy without callbackMode, which is no repair.
        repaired: wrapper && inputArgs !== rawArgs,
      };
      // A refused argument (e.g. a reference image for a text-only model)
      // reaches the model as its tool result (fallback-tool-outputs.ts), like
      // a native call's. Count it once the next request carried it.
      // A tool name the catalog does not know is the same kind of mistake:
      // the result names tool-help, and the model reads it on its next step.
      // Prod 2026-12-18 XUwrUQfnqxm3WfFy: UncensoredLM called "upload".
      // A cortex-edit whose find text or path is not in the file is the
      // model's argument too: the 404 names cortex-read / cortex-list and the
      // model recovers on its next step, as a native call's result does
      // (prod 2026-12-19 ZpeG6iNbnrRoR8it: read, then the edit succeeded).
      const argumentRefusal =
        result.errorType.errorKey === ErrorResponseTypes.BAD_REQUEST.errorKey ||
        result.errorType.errorKey ===
          ErrorResponseTypes.VALIDATION_ERROR.errorKey ||
        failureSource?.denialCode === "tool-route-not-in-local-catalog" ||
        failureSource?.denialCode === "cortex-edit-text-not-found" ||
        failureSource?.denialCode === "cortex-edit-target-not-found";
      // A credit refusal its endpoint decided and recorded (route credit
      // precheck, media hold: the turn's own model hold stays reserved for
      // its next step) reaches the model the same way. Prod NfGuLa
      // (2026-12-08): an image call at 1.7 credits next to the turn's hold.
      const creditRefusal =
        result.errorType.errorKey ===
        ErrorResponseTypes.PAYMENT_REQUIRED.errorKey;
      // The failed call's error row is written once for every path where
      // its result is stored (emitToolResult -> logToolCallFailure, grouped
      // per tool + error class). This line keeps the fallback's argument
      // evidence next to it; whether the model read the refusal is evidence
      // too, never a reason to skip the error row (Max 2026-12-19).
      logger.info("[AI Stream] Fallback tool execution failed", failure);
      if ((argumentRefusal || creditRefusal) && !toolCallId.includes("::dup")) {
        reportOnDelivery(
          state,
          toolValidationReceipt(toolCallId, "result", result.message),
          "[AI Stream] Fallback tool execution failed",
          failure,
          creditRefusal
            ? OperationalOutcome.MODEL_TOOL_CREDIT_REFUSAL_DELIVERED
            : OperationalOutcome.MODEL_TOOL_VALIDATION_DELIVERED,
        );
      }
      // Detail that used to arrive via messageParams is now interpolated into
      // the message itself, so it needs no separate append.
      return { error: result, validatedInput };
    }

    // runInProcess wraps success data as { result: actualData } for MCP/AI display.
    // Unwrap it here so the stored tool result matches what tools-loader returns for
    // direct tool calls (the AI sees { tools, ... } not { result: { tools, ... } }).
    const rawData = result.data;
    const nestedResult = isPlainRecord(rawData) ? rawData["result"] : undefined;
    const effectiveData =
      nestedResult !== null &&
      typeof nestedResult === "object" &&
      !Array.isArray(nestedResult)
        ? nestedResult
        : rawData;
    return { data: effectiveData };
  } catch (error) {
    logger.warn("[AI Stream] Fallback tool execution threw", {
      toolName,
      error: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}
