import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { useEffect, useState } from "react";

import type { ChatMessage, ToolCall } from "../../../../db";
import { getCalledTools, type ToolDefinitions } from "./tool-call-view";
import { loadTools, type ToolLoadContext } from "./tool-loading";

/** Loaded once per viewer: a second chat knows its tools in the first render. */
const knownDefinitions = new WeakMap<JwtPayloadType, ToolDefinitions>();

/** Loads these tools for every list of this viewer. Returns the new ones. */
async function learnTools(
  names: readonly string[],
  context: ToolLoadContext,
): Promise<ToolDefinitions> {
  const found = await loadTools(names, context);
  knownDefinitions.set(
    context.user,
    new Map([...(knownDefinitions.get(context.user) ?? []), ...found]),
  );
  return found;
}

/**
 * Before messages join a list on the screen: with their tools known, each box
 * comes with its text.
 */
export async function prepareTools(
  messages: readonly Pick<ChatMessage, "metadata">[],
  context: ToolLoadContext,
): Promise<void> {
  const known = knownDefinitions.get(context.user);
  const names = new Set(
    messages.flatMap(({ metadata }) =>
      metadata?.toolCall?.compact ? getCalledTools(metadata.toolCall) : [],
    ),
  );
  await learnTools(
    [...names].filter((name) => !known?.has(name)),
    context,
  );
}

/** The definitions of these calls' tools, as far as they are loaded. */
export function useToolDefinitions(
  toolCalls: readonly ToolCall[],
  { locale, user, logger, platform }: ToolLoadContext,
): ToolDefinitions {
  const [loaded, setLoaded] = useState<ToolDefinitions>(
    () => new Map(knownDefinitions.get(user)),
  );
  const missing = [...new Set(toolCalls.flatMap(getCalledTools))]
    .filter((name) => !loaded.has(name))
    .toSorted()
    .join("\n");

  useEffect(() => {
    if (!missing) {
      return undefined;
    }
    const request = { cancelled: false };
    void learnTools(missing.split("\n"), {
      locale,
      user,
      logger,
      platform,
    }).then((found) => {
      if (found.size > 0 && !request.cancelled) {
        setLoaded((current) => new Map([...current, ...found]));
      }
      return undefined;
    });
    return (): void => {
      request.cancelled = true;
    };
  }, [missing, platform, user, logger, locale]);

  return loaded;
}
