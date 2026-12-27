/**
 * Links to stored files that an answer names although no such file exists.
 *
 * Prod oal6Kub_D8BflfOX 2026-12-26: an incognito answer showed an image under
 * the chat's own thread id with a file id nobody ever stored. The turn had
 * generated no image, and the page could only report a 404: which model wrote
 * the link, and what its tools had returned before, was on no row.
 *
 * Only link targets are compared, never the wording of the answer. The answer
 * stays as it is; the chat shows a missing file as unavailable.
 */

import "server-only";

import type { ModelMessage } from "ai";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { getStorageAdapter, type StorageAdapter } from "../../../chat/storage";
import {
  findStorageUrls,
  isStorageThreadUuid,
  parseStorageFileRef,
} from "../../../chat/storage/storage-url";
import type { ChatModelOption } from "../../models";

/** Longer strings in a prompt are inline media, never a link. */
const LONGEST_LINK_TEXT = 200_000;

/** Tool calls since the last user message, with what came back for each. */
function turnToolOutcomes(
  messages: readonly ModelMessage[],
): { tool: string; result: string }[] {
  const start = messages.findLastIndex((message) => message.role === "user");
  const results = new Map<string, string>();
  const calls: { id: string; tool: string }[] = [];
  for (const message of messages.slice(start + 1)) {
    if (typeof message.content === "string") {
      continue;
    }
    for (const part of message.content) {
      if (part.type === "tool-call") {
        calls.push({ id: part.toolCallId, tool: part.toolName });
      } else if (part.type === "tool-result") {
        results.set(part.toolCallId, part.output.type);
      }
    }
  }
  return calls.map(({ id, tool }) => ({
    tool,
    result: results.get(id) ?? "none",
  }));
}

/** Every stored-file link the model was shown, by file name. */
function shownFileNames(messages: readonly ModelMessage[]): Set<string> {
  const text = JSON.stringify(messages, (key, value) =>
    key === "data" && typeof value !== "string"
      ? undefined
      : typeof value === "string" && value.length > LONGEST_LINK_TEXT
        ? undefined
        : value,
  );
  return new Set(
    findStorageUrls(text).flatMap(
      (url) => parseStorageFileRef(url)?.filename.toLowerCase() ?? [],
    ),
  );
}

export async function reportMissingFileLinks(params: {
  answer: string;
  promptMessages: readonly ModelMessage[];
  threadId: string;
  isIncognito: boolean;
  modelConfig: Pick<ChatModelOption, "id" | "apiProvider" | "providerModel">;
  logger: EndpointLogger;
  storage?: Pick<StorageAdapter, "getFileMetadata">;
}): Promise<void> {
  const links = findStorageUrls(params.answer);
  if (links.length === 0) {
    return;
  }
  const { promptMessages, threadId, isIncognito, modelConfig, logger } = params;
  try {
    const shown = shownFileNames(promptMessages);
    const storage = params.storage ?? getStorageAdapter();
    const checked = new Set<string>();
    for (const link of links) {
      const file = parseStorageFileRef(link);
      const name = file?.filename.toLowerCase();
      if (!file || !name || shown.has(name) || checked.has(name)) {
        continue;
      }
      checked.add(name);
      if (isStorageThreadUuid(file.threadId)) {
        const fileId = name.split(".")[0] ?? "";
        // A link from before a summary is real although this prompt lacks it.
        if (
          await storage.getFileMetadata(fileId, file.threadId, { strict: true })
        ) {
          continue;
        }
      }
      logger.error("[AI Stream] Answer links to a file that does not exist", {
        model: modelConfig.id,
        apiProvider: modelConfig.apiProvider,
        providerModel: modelConfig.providerModel,
        threadId,
        isIncognito,
        linkUsesThisThread:
          file.threadId.toLowerCase() === threadId.toLowerCase(),
        // 0: the model had no stored link to copy or imitate.
        storedLinksShown: shown.size,
        turnTools: turnToolOutcomes(promptMessages),
      });
    }
  } catch (error) {
    logger.error(
      "[AI Stream] File links of an answer could not be checked",
      parseError(error),
    );
  }
}
