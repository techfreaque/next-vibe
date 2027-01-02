/**
 * Links to stored files that an answer names although no such file exists.
 *
 * Prod oal6Kub_D8BflfOX 2026-12-26: an incognito answer showed an image under
 * the chat's own thread id with a file id nobody ever stored. The turn had
 * generated no image, and the page could only report a 404: which model wrote
 * the link, and what its tools had returned before, was on no row.
 *
 * Only link targets are compared, never the wording of the answer. A link that
 * differs from a shown one by a copying slip is repaired; any other missing
 * file stays as written, and the chat shows it as unavailable.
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
  buildStorageFilePath,
  findStorageUrls,
  isStorageThreadUuid,
  parseStorageFileRef,
  replaceStorageUrls,
} from "../../../chat/storage/storage-url";
import type { ChatModelOption } from "../../models";

/** Longer strings in a prompt are inline media, never a link. */
const LONGEST_LINK_TEXT = 200_000;
/**
 * Wrong, lost or doubled characters a copied id may have. Two random ids differ
 * in about thirty places, so a link this close to a shown one is a copy of it.
 */
const COPY_SLIP_CHARS = 3;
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

/** Characters to add, drop or change to turn one text into the other. */
function editDistance(from: string, to: string): number {
  let previous = [...Array.from({ length: to.length + 1 }).keys()];
  for (let row = 1; row <= from.length; row++) {
    const current = [row];
    for (let at = 1; at <= to.length; at++) {
      current[at] = Math.min(
        (previous[at] ?? 0) + 1,
        (current[at - 1] ?? 0) + 1,
        (previous[at - 1] ?? 0) + (from[row - 1] === to[at - 1] ? 0 : 1),
      );
    }
    previous = current;
  }
  return previous[to.length] ?? from.length;
}

/** The one shown link a missing one was copied from, null when none or two fit. */
function copiedLink(
  namespace: string,
  name: string,
  shown: ReadonlyMap<string, ReadonlySet<string>>,
): string | null {
  // A random file id shown under one namespace names that file, whatever
  // namespace stands before it (prod zZ-aqLjfiSL8TBE9: the chat's own id).
  const sameName = shown.get(name);
  if (sameName?.size === 1 && isStorageThreadUuid(name.split(".")[0] ?? "")) {
    const [shownNamespace] = sameName;
    return buildStorageFilePath(shownNamespace ?? namespace, name);
  }
  const extension = name.slice(name.lastIndexOf("."));
  const fits: string[] = [];
  for (const [shownName, namespaces] of shown) {
    if (!shownName.endsWith(extension)) {
      continue;
    }
    for (const shownNamespace of namespaces) {
      if (
        editDistance(namespace, shownNamespace) +
          editDistance(name, shownName) <=
        COPY_SLIP_CHARS
      ) {
        fits.push(buildStorageFilePath(shownNamespace, shownName));
      }
    }
  }
  return fits.length === 1 ? (fits[0] ?? null) : null;
}

/** A link from before a summary is real although the prompt lacks it. */
async function isStored(
  storage: Pick<StorageAdapter, "getFileMetadata">,
  threadId: string,
  name: string,
): Promise<boolean> {
  return (
    isStorageThreadUuid(threadId) &&
    Boolean(
      await storage.getFileMetadata(name.split(".")[0] ?? "", threadId, {
        strict: true,
      }),
    )
  );
}

/**
 * The answer with each miscopied file link written as the link the model was
 * shown (prod don3ZQXTGJXCWW0p 2027-01-02: 95 and 97 percent of the characters
 * of two links were right, and neither opened).
 */
export async function repairMiscopiedFileLinks(params: {
  answer: string;
  promptMessages: readonly ModelMessage[];
  logger: EndpointLogger;
  storage?: Pick<StorageAdapter, "getFileMetadata">;
}): Promise<string> {
  const links = findStorageUrls(params.answer);
  if (links.length === 0) {
    return params.answer;
  }
  try {
    const shown = shownFileLinks(params.promptMessages);
    const storage = params.storage ?? getStorageAdapter();
    const repairs = new Map<string, string>();
    for (const link of links) {
      const file = parseStorageFileRef(link);
      if (!file) {
        continue;
      }
      const name = file.filename.toLowerCase();
      const namespace = file.threadId.toLowerCase();
      if (shown.get(name)?.has(namespace)) {
        continue;
      }
      const original = copiedLink(namespace, name, shown);
      if (original && !(await isStored(storage, file.threadId, name))) {
        repairs.set(link, original);
      }
    }
    if (repairs.size === 0) {
      return params.answer;
    }
    params.logger.info("[AI Stream] Repaired miscopied file links", {
      links: repairs.size,
    });
    return replaceStorageUrls(
      params.answer,
      (link) => repairs.get(link) ?? link,
    );
  } catch (error) {
    params.logger.error(
      "[AI Stream] File links of an answer could not be checked",
      parseError(error),
    );
    return params.answer;
  }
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
      if (await isStored(storage, file.threadId, name)) {
        continue;
      }
      const validNamespace = isStorageThreadUuid(file.threadId);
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
