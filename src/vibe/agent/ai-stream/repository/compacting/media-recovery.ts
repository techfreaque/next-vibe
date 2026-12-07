import type { ModelMessage } from "ai";

import type { ChatMessage } from "../../../chat/db";
import { readStoredChatMediaResult } from "../../../chat/storage/tool-media-result";
import { THREAD_MEDIA_LIST_ALIAS } from "../../../chat/threads/media/constants";
import { readThreadMediaItem } from "../../../chat/threads/media/items";
import { isValidToolResult } from "../loop/helpers";

const MAX_LOCAL_MEDIA_LINKS = 5;
const MAX_LOCAL_MEDIA_URL_LENGTH = 512;

export function compactedSummaryWithMedia(params: {
  summary: string;
  isIncognito: boolean;
  storedMessages: ChatMessage[];
  modelMessages: ModelMessage[];
}): string {
  const { summary, isIncognito, storedMessages, modelMessages } = params;
  if (!summary.trim()) {
    return summary;
  }

  if (!isIncognito) {
    return `${summary.trimEnd()}\n\n${THREAD_MEDIA_LIST_ALIAS} → items[].url`;
  }

  // Incognito has no server transcript for the tool to look up.
  const links = new Map<string, string>();
  const add = (url: string, label: string): void => {
    if (
      links.size < MAX_LOCAL_MEDIA_LINKS &&
      url.length <= MAX_LOCAL_MEDIA_URL_LENGTH &&
      !links.has(url)
    ) {
      links.set(url, label.replace(/\s+/gu, " ").slice(0, 60));
    }
  };
  for (const message of storedMessages.toReversed()) {
    const item = readThreadMediaItem(message);
    if (item) {
      add(item.url, item.promptSummary || item.type);
    }
    if (links.size >= MAX_LOCAL_MEDIA_LINKS) {
      break;
    }
  }
  for (const message of modelMessages.toReversed()) {
    if (links.size >= MAX_LOCAL_MEDIA_LINKS) {
      break;
    }
    if (message.role !== "tool") {
      continue;
    }
    for (const part of message.content) {
      if (
        part.type !== "tool-result" ||
        part.output.type !== "json" ||
        !isValidToolResult(part.output.value)
      ) {
        continue;
      }
      const result = readStoredChatMediaResult({
        toolCallId: part.toolCallId,
        toolName: part.toolName,
        args: null,
        result: part.output.value,
      });
      if (result?.url) {
        add(result.url, part.toolName);
      }
    }
  }

  return links.size
    ? `${summary.trimEnd()}\n\n${[...links].map(([url, label]) => `- ${label}: ${url}`).join("\n")}`
    : summary;
}
