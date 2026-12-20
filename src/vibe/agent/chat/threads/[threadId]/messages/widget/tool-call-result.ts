import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { WidgetData } from "next-vibe/core/utils/json";
import {
  readResourceRecord,
  type ResourceRecord,
} from "next-vibe/unified-ui/templates/collection/projection";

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
