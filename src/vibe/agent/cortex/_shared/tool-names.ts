import "server-only";

import { getPreferredName } from "next-vibe/core/core-utils/path";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { splitToolTarget } from "next-vibe/execute-tool/tool-target";

import type { ToolCall } from "../../chat/db";

let names: Promise<ReadonlySet<string>> | undefined;

export function cortexToolNames(): Promise<ReadonlySet<string>> {
  names ??= import("@/generated/endpoints/meta/en").then(
    ({ endpointsMeta }) =>
      new Set(
        endpointsMeta
          .filter(
            ({ path }) =>
              path[0] === "vibe" && path[1] === "agent" && path[2] === "cortex",
          )
          .flatMap(({ toolName, aliases }) => [toolName, ...aliases]),
      ),
  );
  return names;
}

/** History can carry a Cortex result inside a local or remote execute-tool call. */
export function isCortexToolCall(
  call: ToolCall,
  cortexNames: ReadonlySet<string>,
): boolean {
  const name = getPreferredName(splitToolTarget(call.toolName).toolName);
  if (cortexNames.has(name)) {
    return true;
  }
  const args = call.args;
  return (
    name === EXECUTE_TOOL_ALIAS &&
    args !== null &&
    typeof args === "object" &&
    !Array.isArray(args) &&
    !(args instanceof Date) &&
    typeof args["toolName"] === "string" &&
    cortexNames.has(
      getPreferredName(splitToolTarget(args["toolName"]).toolName),
    )
  );
}
