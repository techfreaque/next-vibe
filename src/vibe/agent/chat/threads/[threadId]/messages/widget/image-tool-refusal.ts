import { IMAGE_GEN_ALIAS } from "next-vibe/agent/media/image-generation/constants";
import {
  type ImageRefusalResult,
  imageRefusalResultSchema,
} from "next-vibe/agent/media/image-generation/refusal-retry";
import { AWAIT_TASK_ALIAS } from "next-vibe/execute-tool/await-task/constants";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { readResourceRecord } from "next-vibe/unified-ui/templates/collection/projection";

import type { ToolCall } from "../../../../db";

function toolAlias(name: string | undefined): string | undefined {
  return name?.split("__").at(-1);
}

export function readImageToolRefusal(call: ToolCall):
  | {
      args: ToolCall["args"];
      result: ImageRefusalResult;
    }
  | undefined {
  let name = toolAlias(call.toolName);
  let args = call.args;
  let result = readResourceRecord(call.result);
  if (name === EXECUTE_TOOL_ALIAS) {
    const outerArgs = readResourceRecord(args);
    name =
      typeof outerArgs?.toolName === "string"
        ? toolAlias(outerArgs.toolName)
        : undefined;
    args = outerArgs?.input;
    result = readResourceRecord(result?.result) ?? result;
  }
  if (name === AWAIT_TASK_ALIAS) {
    name =
      typeof result?.originalToolName === "string"
        ? toolAlias(result.originalToolName)
        : undefined;
    args = result?.originalArgs;
    result = readResourceRecord(result?.result);
  }
  if (name !== IMAGE_GEN_ALIAS) {
    return undefined;
  }
  const parsed = imageRefusalResultSchema.safeParse(result);
  return parsed.success ? { args, result: parsed.data } : undefined;
}
