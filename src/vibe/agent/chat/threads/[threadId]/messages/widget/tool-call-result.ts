import { MEDIA_TOOL_NAMES } from "next-vibe/agent/media/shared/media-tool-names";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { WidgetData } from "next-vibe/core/utils/json";
import { AWAIT_TASK_ALIAS } from "next-vibe/execute-tool/await-task/constants";
import { readCallInput } from "next-vibe/execute-tool/call-input";
import { CallbackMode } from "next-vibe/execute-tool/constants";
import {
  readResourceRecord,
  type ResourceRecord,
} from "next-vibe/unified-ui/templates/collection/projection";
import { z } from "zod";

import type { ToolCall } from "../../../../db";

function endpointDeclaresResultField(
  definition: CreateApiEndpointAny | null | undefined,
): boolean {
  if (!definition?.fields || !("children" in definition.fields)) {
    return false;
  }
  const children = definition.fields.children;
  return (
    children !== undefined &&
    children !== null &&
    Object.hasOwn(children, "result")
  );
}

/**
 * Direct/pinned tool calls executed via RouteExecuteRepository.runInProcess
 * persist their payload in the `{ result: actualData }` MCP/AI envelope
 * (prod 2026-12-20 5T6USjpp73FbFiJs: cortex-read tool calls stored
 * `{ result: { responsePath, content, ... } }`, which left `value.responsePath`
 * undefined inside CortexReadWidget and crashed React ErrorBoundary).
 * Unwrap that single-key envelope when rendering a direct tool whose own
 * endpoint definition does not declare a `result` field.
 */
export function unwrapDirectToolResult(
  rawResult: WidgetData,
  definition: CreateApiEndpointAny | null | undefined,
  options: {
    isExecuteTool: boolean;
    isAwaitTaskOuter: boolean;
  },
): ResourceRecord | undefined {
  const record = readResourceRecord(rawResult);
  if (!record) {
    return undefined;
  }
  if (
    options.isExecuteTool ||
    options.isAwaitTaskOuter ||
    endpointDeclaresResultField(definition)
  ) {
    return record;
  }
  const keys = Object.keys(record);
  if (keys.length === 1 && keys[0] === "result") {
    const inner = readResourceRecord(record.result);
    if (inner) {
      return inner;
    }
  }
  return record;
}

function fieldNames(schema: z.ZodTypeAny): ReadonlySet<string> {
  return new Set(
    schema instanceof z.ZodObject ? Object.keys(schema.shape) : [],
  );
}

/**
 * The arguments a tool's own view shows, as the tool reads them. That view reads arguments and result
 * from one record, so an argument the model made up under the name of a result
 * field would pass for the result: a refused `videoUrl: "video.mp4"` became a
 * player that asked our page for that file (prod IFGRtzNu7LN9zfCN).
 */
export function argumentsForDisplay(
  args: ResourceRecord,
  {
    formSchema,
    requestUrlPathParamsSchema,
    responseSchema,
  }: CreateApiEndpointAny,
): ResourceRecord {
  const resultFields = fieldNames(responseSchema);
  const requestFields = fieldNames(formSchema);
  const pathFields = fieldNames(requestUrlPathParamsSchema);
  return Object.fromEntries(
    Object.entries(readCallInput(formSchema, args).values).filter(
      ([name]) =>
        !resultFields.has(name) ||
        requestFields.has(name) ||
        pathFields.has(name),
    ),
  );
}

/** The tool a wrapper ran, with that tool's own arguments and result. */
export interface InnerCall {
  name: string;
  request: ResourceRecord | undefined;
  response: ResourceRecord | undefined;
}

/**
 * What execute-tool or await-task really ran. Await-task names the tool in its
 * result, also when execute-tool wraps it; before that result it is only known
 * as await-task. Undefined for a tool that wraps nothing.
 */
export function resolveInnerCall(
  {
    args,
    result,
    isConfirmed,
  }: Pick<ToolCall, "args" | "result" | "isConfirmed">,
  options: { isExecuteTool: boolean; isAwaitTaskOuter: boolean },
): InnerCall | undefined {
  const outerArgs = readResourceRecord(args);
  const outerResult = readResourceRecord(result);
  const awaited = options.isAwaitTaskOuter
    ? outerResult
    : options.isExecuteTool && outerArgs?.toolName === AWAIT_TASK_ALIAS
      ? readResourceRecord(outerResult?.result)
      : undefined;
  if (typeof awaited?.originalToolName === "string") {
    return {
      name: awaited.originalToolName,
      request: readResourceRecord(awaited.originalArgs),
      response: readResourceRecord(awaited.result),
    };
  }
  if (!options.isExecuteTool || typeof outerArgs?.toolName !== "string") {
    return undefined;
  }
  return {
    name: outerArgs.toolName,
    request: readResourceRecord(outerArgs.input),
    // Confirmed calls may store the endpoint's result directly.
    response:
      readResourceRecord(outerResult?.result) ??
      (isConfirmed ? outerResult : undefined),
  };
}

/** The parts of a stored tool call that say whether it has succeeded. */
export interface ToolCallProgress {
  isPartial: boolean;
  hasResult: boolean;
  hasError: boolean;
  isWaitingForConfirmation: boolean;
  /** Sent to the background: the stored result only acknowledges the dispatch. */
  isParkedBackground: boolean;
  status: string | undefined;
}

/**
 * True only once the call has succeeded. Titles may say "Deleted x" then and
 * not before: a call that waits for approval, runs, was refused or failed has
 * not done what it names (T-44).
 */
export function isToolCallDone(call: ToolCallProgress): boolean {
  return (
    (call.hasResult || call.status === "completed") &&
    !call.hasError &&
    !call.isPartial &&
    !call.isWaitingForConfirmation &&
    !call.isParkedBackground
  );
}

/**
 * The user said no on the approval card: the call never ran, so nothing went
 * wrong either. Calls stored before the mark existed are known by their mode.
 */
export function isToolDeclined(call: ToolCall): boolean {
  return (
    call.isDeclined === true ||
    (call.callbackMode === CallbackMode.APPROVE &&
      call.isConfirmed === false &&
      Boolean(call.error))
  );
}

/** The call was stopped before it finished: it did not fail. */
export function isToolStopped(call: ToolCall): boolean {
  return call.isStopped === true && !isToolDeclined(call);
}

/** Stopped after its provider had the request: the file is still coming. */
export function isStillBeingMade(call: ToolCall): boolean {
  return isToolStopped(call) && call.status === "pending";
}

/** What a Stop means for a picture, video or song, and for its price. */
export function mediaStopNote(
  call: ToolCall,
  toolName: string,
): "stillBeingMade" | "noCredits" | null {
  if (isStillBeingMade(call)) {
    return "stillBeingMade";
  }
  const failedAfterStop =
    call.status === "failed" &&
    call.isStopped === false &&
    call.creditsUsed === 0;
  return MEDIA_TOOL_NAMES.has(toolName) &&
    (isToolStopped(call) || failedAfterStop)
    ? "noCredits"
    : null;
}

/** Sent to the background and not back yet: detach never comes back. */
export function isParkedInBackground({
  callbackMode,
  isDeferred,
  status,
}: Pick<ToolCall, "callbackMode" | "isDeferred" | "status">): boolean {
  if (isDeferred) {
    return false;
  }
  return (
    callbackMode === CallbackMode.DETACH ||
    (callbackMode === CallbackMode.WAKE_UP &&
      status !== "completed" &&
      status !== "failed")
  );
}

/**
 * Whether the stored result is the tool's own answer. A call that waits for
 * the user or runs in the background also has one, but it only says that; a
 * declined or failed call has an error. A tool's result view, its summary and
 * its title get a result only when this is true.
 */
export function hasToolAnswer(call: ToolCall): boolean {
  const result = readResourceRecord(call.result);
  return (
    call.waitingForConfirmation !== true &&
    !call.error &&
    call.status !== "failed" &&
    result?.success !== false &&
    !isParkedInBackground(call)
  );
}

/** A tool call that ended in an error (structured error, failed status or error result). */
export function isToolFailed(toolCall: ToolCall): boolean {
  if (isToolDeclined(toolCall) || isToolStopped(toolCall)) {
    return false;
  }
  if (toolCall.error || toolCall.status === "failed") {
    return true;
  }
  const result = toolCall.result;
  return Boolean(
    result &&
    typeof result === "object" &&
    !Array.isArray(result) &&
    !(result instanceof Date) &&
    result.success === false,
  );
}

/** True while the tool still runs (no result, no error, not settled). */
export function isToolRunning(toolCall: ToolCall): boolean {
  if (toolCall.isPartial || toolCall.isInputStreaming) {
    return true;
  }
  return (
    toolCall.result === undefined &&
    !toolCall.error &&
    !toolCall.waitingForConfirmation &&
    !isToolStopped(toolCall) &&
    toolCall.status !== "completed" &&
    toolCall.status !== "failed"
  );
}

/**
 * Whether an opened row has something to show. Readers of a public chat get a
 * closed tool by name only: finished, without result, arguments or error.
 */
export function hasDetails(toolCall: ToolCall): boolean {
  if (
    toolCall.status !== "completed" ||
    toolCall.waitingForConfirmation ||
    toolCall.error
  ) {
    return true;
  }
  const args = readResourceRecord(toolCall.args);
  return (
    (toolCall.result !== undefined && toolCall.result !== null) ||
    (args
      ? Object.keys(args).some((name) => name !== "toolName")
      : Boolean(toolCall.args))
  );
}
