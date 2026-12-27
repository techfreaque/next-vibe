import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { WidgetData } from "next-vibe/core/utils/json";
import { AWAIT_TASK_ALIAS } from "next-vibe/execute-tool/await-task/constants";
import {
  readResourceRecord,
  type ResourceRecord,
} from "next-vibe/unified-ui/templates/collection/projection";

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
