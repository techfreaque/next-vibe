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
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { getStorageAdapter, type StorageAdapter } from "../../../chat/storage";
import { isChatMediaName } from "../../../chat/storage/chat-media-names";
import {
  findStorageUrls,
  isStorageThreadUuid,
  parseStorageFileRef,
} from "../../../chat/storage/storage-url";
import type { ChatModelOption } from "../../models";

/** Longer strings in a prompt are inline media, never a link. */
const LONGEST_LINK_TEXT = 200_000;
const wrappedTarget = z.object({
  toolName: z.string().regex(/^[A-Za-z0-9_-]{1,128}$/),
});

/** Tool calls since the last user message, with what came back for each. */
function turnToolOutcomes(
  messages: readonly ModelMessage[],
): { tool: string; target?: string; result: string }[] {
  const start = messages.findLastIndex((message) => message.role === "user");
  const results = new Map<string, string>();
  const calls: { id: string; tool: string; target?: string }[] = [];
  for (const message of messages.slice(start + 1)) {
    if (typeof message.content === "string") {
      continue;
    }
    for (const part of message.content) {
      if (part.type === "tool-call") {
        const target =
          part.toolName === EXECUTE_TOOL_ALIAS
            ? wrappedTarget.safeParse(part.input).data?.toolName
            : undefined;
        calls.push({
          id: part.toolCallId,
          tool: part.toolName,
          ...(target && { target }),
        });
      } else if (part.type === "tool-result") {
        results.set(part.toolCallId, part.output.type);
      }
    }
  }
  return calls.map(({ id, ...call }) => ({
    ...call,
    result: results.get(id) ?? "none",
  }));
}

/** Every stored-file link the model was shown, by namespace and file name. */
function shownFileLinks(
  messages: readonly ModelMessage[],
): Map<string, Set<string>> {
  const text = JSON.stringify(messages, (key, value) =>
    key === "data" && typeof value !== "string"
      ? undefined
      : typeof value === "string" && value.length > LONGEST_LINK_TEXT
        ? undefined
        : value,
  );
  const shown = new Map<string, Set<string>>();
  for (const link of findStorageUrls(text)) {
    const file = parseStorageFileRef(link);
    if (file) {
      const name = file.filename.toLowerCase();
      const namespaces = shown.get(name) ?? new Set<string>();
      namespaces.add(file.threadId.toLowerCase());
      shown.set(name, namespaces);
    }
  }
  return shown;
}

/**
 * How many characters stand at the same place in the most similar file name the
 * model was shown, in percent. Near 100 is a slip while copying, two unrelated
 * ids share about a quarter.
 */
function likenessToShownFile(name: string, shown: Iterable<string>): number {
  let best = 0;
  for (const other of shown) {
    let same = 0;
    for (let at = 0; at < name.length; at++) {
      same += name[at] === other[at] ? 1 : 0;
    }
    best = Math.max(best, same / Math.max(name.length, other.length));
  }
  return Math.round(best * 100);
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
    const shown = shownFileLinks(promptMessages);
    const storage = params.storage ?? getStorageAdapter();
    const checked = new Set<string>();
    for (const link of links) {
      const file = parseStorageFileRef(link);
      if (!file) {
        continue;
      }
      const name = file.filename.toLowerCase();
      const namespace = file.threadId.toLowerCase();
      const key = `${namespace}/${name}`;
      if (shown.get(name)?.has(namespace) || checked.has(key)) {
        continue;
      }
      checked.add(key);
      const validNamespace = isStorageThreadUuid(file.threadId);
      if (validNamespace) {
        const fileId = name.split(".")[0] ?? "";
        // A link from before a summary is real although this prompt lacks it.
        if (
          await storage.getFileMetadata(fileId, file.threadId, { strict: true })
        ) {
          continue;
        }
      }
      const linkEvidence = {
        linkUsesThisThread: namespace === threadId.toLowerCase(),
        // A short name is a file the model read about, in this or another chat.
        linkNamesShortName: isChatMediaName(name),
        linkFailure: validNamespace ? "file-not-found" : "invalid-namespace",
        filenameShownInAnotherNamespace: shown.has(name),
        // False: the model gave the file a name of its own.
        linkHasStorageId: isStorageThreadUuid(name.split(".")[0] ?? ""),
        shownFileLikeness: likenessToShownFile(name, shown.keys()),
        // 0: the model had no stored link to copy or imitate.
        storedLinksShown: shown.size,
      };
      logger.error("[AI Stream] Answer links to a file that does not exist", {
        model: modelConfig.id,
        apiProvider: modelConfig.apiProvider,
        providerModel: modelConfig.providerModel,
        threadId,
        isIncognito,
        ...linkEvidence,
        turnTools: turnToolOutcomes(promptMessages),
        occurrenceEvidence: { contentStage: "published", ...linkEvidence },
      });
    }
  } catch (error) {
    logger.error(
      "[AI Stream] File links of an answer could not be checked",
      parseError(error),
    );
  }
}
