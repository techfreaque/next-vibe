/**
 * Where a refused media link came from. The log never holds the link, and an
 * incognito turn stores no messages, so nothing else says whether the model
 * copied it from the conversation or wrote one of its own (prod IyodI6uM).
 */
import type { ModelMessage } from "ai";
import type { WidgetData } from "next-vibe/core/utils/json";

export type ReferenceLinkSource =
  | "user"
  | "tool"
  | "assistant"
  | "not-in-conversation";

const LINK = /^https?:\/\//i;

function links(value: WidgetData): string[] {
  if (typeof value === "string") {
    return LINK.test(value) ? [value] : [];
  }
  return value && typeof value === "object"
    ? Object.values(value).flatMap(links)
    : [];
}

export function referenceLinkSource(
  input: WidgetData,
  messages: readonly ModelMessage[],
): ReferenceLinkSource | undefined {
  const found = links(input);
  if (found.length === 0) {
    return undefined;
  }
  const written = found.map((link) => JSON.stringify(link).slice(1, -1));
  for (const role of ["user", "tool", "assistant"] as const) {
    const holds = messages.some((message) => {
      if (message.role !== role) {
        return false;
      }
      // The refused call itself repeats the link: only what was said counts.
      const said =
        message.role === "assistant" && typeof message.content !== "string"
          ? message.content.filter((part) => part.type === "text")
          : message.content;
      const text = JSON.stringify(said);
      return written.some((link) => text.includes(link));
    });
    if (holds) {
      return role;
    }
  }
  return "not-in-conversation";
}
