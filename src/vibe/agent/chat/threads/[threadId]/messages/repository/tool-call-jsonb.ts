/** Tool calls as PostgreSQL can store them. */

import "server-only";

import { sanitizeWidgetDataForJsonb } from "next-vibe/core/utils/json";

import type { ToolCall } from "../../../../db";

/**
 * Repair lone UTF-16 surrogates inside a tool call payload so PostgreSQL JSONB
 * writes never fail with "Unicode low surrogate must follow a high surrogate".
 */
export function sanitizeToolCallForJsonb(toolCall: ToolCall): ToolCall {
  const args = sanitizeWidgetDataForJsonb(toolCall.args);
  const rawArgs =
    toolCall.rawArgs !== undefined
      ? sanitizeWidgetDataForJsonb(toolCall.rawArgs)
      : undefined;
  const result =
    toolCall.result !== undefined
      ? sanitizeWidgetDataForJsonb(toolCall.result)
      : undefined;
  if (
    args === toolCall.args &&
    rawArgs === toolCall.rawArgs &&
    result === toolCall.result
  ) {
    return toolCall;
  }
  return {
    ...toolCall,
    args,
    ...(rawArgs !== undefined ? { rawArgs } : {}),
    ...(result !== undefined ? { result } : {}),
  };
}
