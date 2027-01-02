/**
 * How a stored tool call shows, asked from its definition. No hooks here: the
 * server asks the same before it hands out a page of messages.
 */
import type { CompactDisplay } from "next-vibe/core/definition/compact-display";
import { resolveCompactDisplay } from "next-vibe/core/definition/compact-display";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { ResultSummary } from "next-vibe/core/definition/result-summary";
import { AWAIT_TASK_ALIAS } from "next-vibe/execute-tool/await-task/constants";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import {
  readResourceRecord,
  type ResourceRecord,
} from "next-vibe/unified-ui/templates/collection/projection";

import { pathToAliasMap } from "@/generated/endpoints/alias-map";

import type { ToolCall } from "../../../../db";
import {
  hasToolAnswer,
  type InnerCall,
  isParkedInBackground,
  isStillBeingMade,
  isToolDeclined,
  isToolFailed,
  isToolRunning,
  isToolStopped,
  resolveInnerCall,
  unwrapDirectToolResult,
} from "./tool-call-result";

const toolAliases = new Map<string, string>(Object.entries(pathToAliasMap));

/** The tool's own name, without the instance it ran on. */
function toolIdentifier(name: string): string {
  const own = name.includes("__") ? name.slice(name.indexOf("__") + 2) : name;
  return toolAliases.get(own) ?? own;
}

/** What a wrapper (execute-tool, await-task) ran; undefined for other tools. */
function getInnerCall(toolCall: ToolCall): InnerCall | undefined {
  const outer = toolIdentifier(toolCall.toolName);
  return resolveInnerCall(toolCall, {
    isExecuteTool: outer === EXECUTE_TOOL_ALIAS,
    isAwaitTaskOuter: outer === AWAIT_TASK_ALIAS,
  });
}

export function getEffectiveToolName(toolCall: ToolCall): string {
  return toolIdentifier(getInnerCall(toolCall)?.name ?? toolCall.toolName);
}

/** What the tool itself was asked and answered, whatever wrapped it. */
export function readOwnCall(
  toolCall: ToolCall,
  definition: CreateApiEndpointAny | undefined,
): {
  request: ResourceRecord | undefined;
  response: ResourceRecord | undefined;
} {
  const inner = getInnerCall(toolCall);
  return inner
    ? { request: inner.request, response: inner.response }
    : {
        request: readResourceRecord(toolCall.args),
        response: unwrapDirectToolResult(toolCall.result, definition, {
          isExecuteTool: false,
          isAwaitTaskOuter: false,
        }),
      };
}

export type ToolDefinitions = ReadonlyMap<string, CreateApiEndpointAny>;

/** The tools a card needs the definition of: the called one and what it ran. */
export function getCalledTools(toolCall: ToolCall): string[] {
  return [
    ...new Set([
      toolIdentifier(toolCall.toolName),
      getEffectiveToolName(toolCall),
    ]),
  ].filter(Boolean);
}

/** What a card needs to show this call in its first render. */
export function getCallDefinitions(
  toolCall: ToolCall,
  definitions: ToolDefinitions,
): {
  outer: CreateApiEndpointAny | null;
  inner: { name: string; definition: CreateApiEndpointAny } | null;
} {
  const name = getInnerCall(toolCall)?.name;
  const inner = name ? definitions.get(toolIdentifier(name)) : undefined;
  return {
    outer: definitions.get(toolIdentifier(toolCall.toolName)) ?? null,
    inner: name && inner ? { name, definition: inner } : null,
  };
}

/**
 * Where the tool's own definition puts this call in Compact. Until the
 * definition is loaded, where the server said it goes.
 */
export function getCompactDisplay(
  toolCall: ToolCall,
  definitions: ToolDefinitions,
): CompactDisplay {
  const definition = definitions.get(getEffectiveToolName(toolCall));
  if (!definition && toolCall.compact) {
    return toolCall.compact.display;
  }
  const rule = definition?.compactDisplay;
  const state =
    isToolDeclined(toolCall) ||
    (isToolStopped(toolCall) && !isStillBeingMade(toolCall))
      ? "stopped"
      : isToolFailed(toolCall)
        ? "failed"
        : isToolRunning(toolCall) ||
            isStillBeingMade(toolCall) ||
            isParkedInBackground(toolCall)
          ? "running"
          : "done";
  if (typeof rule !== "function") {
    return resolveCompactDisplay(rule, state);
  }
  const { request, response } = readOwnCall(toolCall, definition);
  return resolveCompactDisplay(
    rule({
      state,
      request,
      response:
        state === "done" && hasToolAnswer(toolCall) ? response : undefined,
    }),
    state,
  );
}

/** What this call counts in the folded row, by the same order of sources. */
export function getResultSummary(
  toolCall: ToolCall,
  definitions: ToolDefinitions,
): ResultSummary | undefined {
  if (!hasToolAnswer(toolCall)) {
    return undefined;
  }
  const definition = definitions.get(getEffectiveToolName(toolCall));
  if (!definition) {
    return toolCall.compact?.results;
  }
  const { request, response } = readOwnCall(toolCall, definition);
  return response
    ? definition.resultSummary?.({ request, response })
    : undefined;
}
