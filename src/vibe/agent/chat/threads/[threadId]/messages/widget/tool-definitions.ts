import type { CompactDisplay } from "next-vibe/core/definition/compact-display";
import { resolveCompactDisplay } from "next-vibe/core/definition/compact-display";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { definitionLoader } from "next-vibe/core/definition/loader";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { AWAIT_TASK_ALIAS } from "next-vibe/execute-tool/await-task/constants";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";
import {
  readResourceRecord,
  type ResourceRecord,
} from "next-vibe/unified-ui/templates/collection/projection";
import { useEffect, useState } from "react";

import { pathToAliasMap } from "@/generated/endpoints/alias-map";

import type { ToolCall } from "../../../../db";
import { isToolFailed, isToolRunning } from "./details-display";
import {
  hasToolAnswer,
  type InnerCall,
  isParkedInBackground,
  isStillBeingMade,
  isToolDeclined,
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

/** Loaded once per viewer: a second chat knows its tools in the first render. */
const knownDefinitions = new WeakMap<
  JwtPayloadType,
  Map<string, CreateApiEndpointAny>
>();

/**
 * The definitions of these calls' tools, as far as they are loaded. Reading
 * how a stored call shows runs nothing, so a guest may do it in a shared chat.
 */
export function useToolDefinitions(
  toolCalls: readonly ToolCall[],
  context: {
    locale: CountryLanguage;
    user: JwtPayloadType;
    logger: EndpointLogger;
    platform: Platform;
  },
): ToolDefinitions {
  const { locale, user, logger, platform } = context;
  const [loaded, setLoaded] = useState<ToolDefinitions>(
    () => new Map(knownDefinitions.get(user)),
  );
  const missing = [
    ...new Set(
      toolCalls.flatMap((toolCall) => [
        toolIdentifier(toolCall.toolName),
        getEffectiveToolName(toolCall),
      ]),
    ),
  ]
    .filter((name) => name && !loaded.has(name))
    .toSorted()
    .join("\n");

  useEffect(() => {
    if (!missing) {
      return undefined;
    }
    const request = { cancelled: false };
    void Promise.all(
      missing.split("\n").map(async (name) => {
        const result = await definitionLoader.load({
          identifier: name,
          platform,
          user,
          logger,
          locale,
          skipAccessValidation: true,
        });
        return result.success ? ([[name, result.data]] as const) : [];
      }),
    ).then((entries) => {
      const found = entries.flat();
      if (found.length > 0) {
        const known = knownDefinitions.get(user) ?? new Map();
        for (const [name, definition] of found) {
          known.set(name, definition);
        }
        knownDefinitions.set(user, known);
        if (!request.cancelled) {
          setLoaded((current) => new Map([...current, ...found]));
        }
      }
      return undefined;
    });
    return (): void => {
      request.cancelled = true;
    };
  }, [missing, platform, user, logger, locale]);

  return loaded;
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

/** Where the tool's own definition puts this call in Compact. */
export function getCompactDisplay(
  toolCall: ToolCall,
  definitions: ToolDefinitions,
): CompactDisplay {
  const definition = definitions.get(getEffectiveToolName(toolCall));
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
