import "server-only";

import type { ResultCounts } from "next-vibe/core/definition/result-summary";
import { Platform } from "next-vibe/platforms/platforms";

import type { ChatMessage, ToolCall } from "../../../db";
import {
  getCalledTools,
  getCompactDisplay,
  getResultSummary,
  type ToolDefinitions,
} from "./widget/tool-call-view";
import { loadDefinitions, type ToolLoadContext } from "./widget/tool-loading";

function resultCounts(
  toolCall: ToolCall,
  definitions: ToolDefinitions,
): ResultCounts | undefined {
  const summary = getResultSummary(toolCall, definitions);
  return (
    summary &&
    Object.fromEntries(
      Object.entries(summary).map(([kind, value]) => [
        kind,
        typeof value === "number"
          ? value
          : value.filter((name) => name !== undefined),
      ]),
    )
  );
}

/**
 * Says for each tool call how a folded chat shows it. The page that gets the
 * messages has no tool definition yet, and boxes that come after the text push
 * it down. Give it the calls as the reader may see them: what it says is read
 * from their arguments and results.
 */
export async function withCompactVerdicts(
  messages: ChatMessage[],
  context: Omit<ToolLoadContext, "platform">,
): Promise<ChatMessage[]> {
  const names = new Set(
    messages.flatMap(({ metadata }) =>
      metadata?.toolCall ? getCalledTools(metadata.toolCall) : [],
    ),
  );
  if (names.size === 0) {
    return messages;
  }
  const definitions = await loadDefinitions([...names], {
    ...context,
    platform: Platform.NEXT_PAGE,
  });
  return messages.map((message) => {
    const toolCall = message.metadata?.toolCall;
    if (
      !toolCall ||
      !getCalledTools(toolCall).every((name) => definitions.has(name))
    ) {
      return message;
    }
    const results = resultCounts(toolCall, definitions);
    return {
      ...message,
      metadata: {
        ...message.metadata,
        toolCall: {
          ...toolCall,
          compact: {
            display: getCompactDisplay(toolCall, definitions),
            ...(results && { results }),
          },
        },
      },
    };
  });
}
