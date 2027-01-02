import "server-only";

import type { WidgetData } from "next-vibe/core/utils/json";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { calledTool } from "next-vibe/execute-tool/repository/called-names";

import { normalizeExecuteToolArgs } from "../../../../ai-stream/repository/tools/execute-tool-args";
import type { ToolCall } from "../../../db";
import { toolCallSchema } from "../../../message-schema";
import { TOOLS_OPEN_IN_PUBLIC_CHAT } from "../../../public-tools";

/** The tool an execute-tool call names, or null for a call by name. */
function wrappedTarget({ toolName, args }: ToolCall): string | null {
  if (
    calledTool(toolName) !== EXECUTE_TOOL_ALIAS ||
    typeof args !== "object" ||
    args === null ||
    Array.isArray(args) ||
    args instanceof Date
  ) {
    return null;
  }
  const target = normalizeExecuteToolArgs(args)["toolName"];
  return typeof target === "string" ? target : null;
}

/**
 * A tool call as somebody other than its writer gets it. A tool that is open
 * in public chats stays as it is, by reference. Of every other one, also of a
 * tool built into a command line agent, only the name is left and whether it
 * is done: its arguments, result and error can hold the writer's own data.
 */
export function toolCallForReaders(call: ToolCall): ToolCall {
  const target = wrappedTarget(call);
  const reached = call.native ? null : calledTool(target ?? call.toolName);
  if (reached !== null && TOOLS_OPEN_IN_PUBLIC_CHAT.has(reached)) {
    return call;
  }
  const ended =
    call.result !== undefined ||
    call.error !== undefined ||
    call.isStopped === true ||
    call.isDeclined === true ||
    call.status === "completed" ||
    call.status === "failed";
  return {
    toolCallId: call.toolCallId,
    toolName: call.toolName,
    args: target === null ? {} : { toolName: target },
    ...(call.native && { native: call.native }),
    ...(call.isInputStreaming && { isInputStreaming: true }),
    ...(ended && { status: "completed" }),
  };
}

/** The same for a tool call in a live event. One nobody can read is left out. */
export function wireToolCallForReaders(wire: WidgetData): WidgetData {
  const call = toolCallSchema.safeParse(wire).data;
  if (!call) {
    return undefined;
  }
  const shown = toolCallForReaders(call);
  return shown === call ? wire : shown;
}
