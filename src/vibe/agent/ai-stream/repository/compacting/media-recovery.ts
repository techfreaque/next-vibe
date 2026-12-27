import type { ModelMessage } from "ai";

import type { ChatMessage } from "../../../chat/db";
import type { ChatMediaNames } from "../../../chat/storage/chat-media-names";
import {
  buildStorageFilePath,
  parseStorageFileRef,
} from "../../../chat/storage/storage-url";
import { readStoredChatMediaResult } from "../../../chat/storage/tool-media-result";
import { THREAD_MEDIA_LIST_ALIAS } from "../../../chat/threads/media/constants";
import { readThreadMediaItem } from "../../../chat/threads/media/items";
import { isValidToolResult } from "../loop/helpers";

const MAX_LOCAL_MEDIA_LINKS = 5;
const MAX_LOCAL_MEDIA_URL_LENGTH = 512;

export function compactedSummaryWithMedia(params: {
  summary: string;
  /**
   * The model may call thread-media-list in this context: not incognito (no
   * server transcript to look up) and allowed by the tool cascade (favorite
   * -> skill -> folder). A summary that names the tool where the cascade
   * refuses it sends the model into a denial (prod 2026-12-15: a skill with a
   * 6-tool whitelist called it right after a compaction). Without it the
   * summary carries the recent media links themselves.
   */
  mediaListCallable: boolean;
  storedMessages: ChatMessage[];
  modelMessages: ModelMessage[];
}): string {
  const { summary, mediaListCallable, storedMessages, modelMessages } = params;
  if (!summary.trim()) {
    return summary;
  }

  if (mediaListCallable) {
    return `${summary.trimEnd()}\n\n${THREAD_MEDIA_LIST_ALIAS} → items[].url`;
  }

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

/** Most file references one summary carries forward. */
export const MAX_COMPACTED_ATTACHMENTS = 50;
const ATTACHMENT_PROMPT_BYTES = 2_000;

/** Immediate continuation uses the summary string before it reloads stored metadata. */
export function compactedAttachmentPrompt(
  files: readonly CompactedAttachment[],
): string {
  const lines: string[] = [];
  let remaining = ATTACHMENT_PROMPT_BYTES;
  for (const file of files.toReversed()) {
    const ref = parseStorageFileRef(file.url);
    const path = ref
      ? buildStorageFilePath(ref.threadId, ref.filename)
      : file.url;
    const line = `- ${JSON.stringify(file.filename)}: ${path}`;
    const bytes = Buffer.byteLength(line) + 1;
    if (bytes <= remaining) {
      lines.push(line);
      remaining -= bytes;
    }
  }
  return lines.length > 0
    ? [
        "Files retained from earlier messages (use these exact paths with a file tool):",
        ...lines.toReversed(),
      ].join("\n")
    : "";
}

export interface CompactedAttachment {
  id: string;
  url: string;
  filename: string;
  mimeType: string;
  size: number;
}

/**
 * Incognito has no server transcript. Preserve the existing same-thread paths
 * visible in the SDK's attachment labels and in our prior compaction footer.
 */
export function compactedIncognitoAttachmentRefs(
  messages: readonly ModelMessage[],
  threadId: string,
  names?: ChatMediaNames,
): CompactedAttachment[] {
  const named = new Map(names?.files().map((file) => [file.name, file]));
  const files = new Map<string, CompactedAttachment>();
  for (const message of messages) {
    const labels =
      message.role === "user" && Array.isArray(message.content)
        ? message.content.flatMap((part) =>
            part.type === "text"
              ? [
                  ...part.text.matchAll(
                    /^\[(?:Attached (?:image|audio|video)[^\r\n]*? fileUrl|Attachment \d+ of \d+, (?:image|audio|video)): (\S+?)\]/gm,
                  ),
                ].map((match) => match[1])
              : [],
          )
        : message.role === "system"
          ? [...message.content.matchAll(/^- "[^\r\n]*": (\S+)$/gm)].map(
              (match) => match[1],
            )
          : [];
    for (const label of labels) {
      const file = label ? named.get(label) : undefined;
      const path = file?.path ?? label;
      const ref = path ? parseStorageFileRef(path) : null;
      const id = ref?.filename.split(".")[0];
      if (ref?.threadId === threadId && id) {
        const url = buildStorageFilePath(threadId, ref.filename);
        files.set(url, {
          id,
          url,
          filename: ref.filename,
          mimeType: file?.mimeType ?? "application/octet-stream",
          size: 0,
        });
      }
    }
  }
  return [...files.values()].slice(-MAX_COMPACTED_ATTACHMENTS);
}

/**
 * The stored files of the messages a summary replaces, oldest first: user
 * uploads plus the files an earlier summary among them carried forward.
 * The summary text cannot hold a file's content, so the model keeps each
 * file's stored path (convert.ts lists them with the summary). Files without
 * a stored URL (incognito, failed upload) have nothing to point at.
 */
export function compactedAttachmentsOf(
  messages: readonly (Pick<ChatMessage, "metadata"> &
    Partial<Pick<ChatMessage, "id" | "role" | "model" | "createdAt">>)[],
): CompactedAttachment[] {
  const byUrl = new Map<string, CompactedAttachment>();
  for (const message of messages) {
    const generated =
      message.id && message.role && message.createdAt
        ? readThreadMediaItem({
            id: message.id,
            role: message.role,
            model: message.model ?? null,
            createdAt: message.createdAt,
            metadata: message.metadata,
          })
        : null;
    const generatedRef = generated ? parseStorageFileRef(generated.url) : null;
    const files = [
      ...(generated && generatedRef
        ? [
            {
              id: generatedRef.filename.split(".")[0] ?? generatedRef.filename,
              url: generated.url,
              filename: generatedRef.filename,
              mimeType: `${generated.type === "sound" ? "audio" : generated.type}/${generatedRef.filename.split(".").at(-1)}`,
              size: 0,
            },
          ]
        : []),
      ...(message.metadata?.compactedAttachments ?? []),
      ...(message.metadata?.attachments ?? []),
    ];
    for (const { id, url, filename, mimeType, size } of files) {
      if (url && !byUrl.has(url)) {
        byUrl.set(url, { id, url, filename, mimeType, size });
      }
    }
  }
  return [...byUrl.values()].slice(-MAX_COMPACTED_ATTACHMENTS);
}
