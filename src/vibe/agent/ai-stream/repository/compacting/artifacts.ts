import "server-only";

import type { ModelMessage } from "ai";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { ChatMessage } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { getStorageAdapter } from "../../../chat/storage";
import { buildStorageFilePath } from "../../../chat/storage/storage-url";
import type { CompactingDoneParams } from "../core/db-writer/compacting";
import {
  compactedAttachmentPrompt,
  MAX_COMPACTED_ATTACHMENTS,
} from "./media-recovery";
import { MID_STREAM_SUMMARY_PREFIX } from "./mid-stream-partition";
import { compactedUserWordsPrompt } from "./user-words";

const INLINE_CODE_BYTES = 2_000;
const SUMMARIZER_CODE_BYTES = 12_000;
const ARCHIVE_FILENAME_PREFIX = "compacted-code-";

/** Preserve the source slice, including indentation, line endings and fence length. */
function* fencedBlocks(
  text: string,
): Generator<{ block: string; start: number; end: number }> {
  const fences = /^ {0,3}(`{3,}|~{3,})([^\r\n]*)\r?$/gm;
  let opening: { index: number; marker: string } | undefined;
  for (const match of text.matchAll(fences)) {
    const marker = match[1];
    if (!marker) {
      continue;
    }
    const rest = match[2] ?? "";
    if (!opening) {
      if (!marker.startsWith("`") || !rest.includes("`")) {
        opening = { index: match.index, marker };
      }
    } else if (marker.startsWith(opening.marker) && rest.trim() === "") {
      const end = match.index + match[0].length;
      yield {
        block: text.slice(opening.index, end),
        start: opening.index,
        end,
      };
      opening = undefined;
    }
  }
}

export function compactedCodeBlocks(
  messages: readonly ModelMessage[],
): string[] {
  const blocks = new Set<string>();
  for (const message of messages) {
    if (
      message.role === "system" &&
      !message.content.startsWith(MID_STREAM_SUMMARY_PREFIX)
    ) {
      continue;
    }
    if (message.role === "tool") {
      continue;
    }
    const texts =
      typeof message.content === "string"
        ? [message.content]
        : message.content.flatMap((part) =>
            part.type === "text" ? [part.text] : [],
          );
    // Only the primary user text is authored prose. The following text parts
    // are attachment conversions and have their own original file reference.
    for (const text of message.role === "user" ? texts.slice(0, 1) : texts) {
      for (const { block } of fencedBlocks(text)) {
        blocks.add(block);
      }
    }
  }
  return [...blocks];
}

/**
 * Stored prose predates SDK conversion, which can normalize repeated lines or
 * strip literal think tags even inside code. Read source slices from the row.
 */
export function compactedStoredCodeBlocks(
  messages: readonly Pick<ChatMessage, "content" | "role">[],
): string[] {
  const blocks = new Set<string>();
  for (const { content, role } of messages) {
    if (
      !content ||
      (role !== ChatMessageRole.USER && role !== ChatMessageRole.ASSISTANT)
    ) {
      continue;
    }
    let end = 0;
    let reasoning = false;
    for (const fence of fencedBlocks(content)) {
      if (role === ChatMessageRole.ASSISTANT) {
        for (const tag of content
          .slice(end, fence.start)
          .matchAll(/<\/?think>/gi)) {
          reasoning = tag[0].toLowerCase() === "<think>";
        }
      }
      if (!reasoning) {
        blocks.add(fence.block);
      }
      end = fence.end;
    }
  }
  return [...blocks];
}

/** Bound the code in the provider request while the original slices stay local. */
export function boundCompactingCode(
  messages: ModelMessage[],
  blocks: readonly string[],
): ModelMessage[] {
  let remaining = SUMMARIZER_CODE_BYTES;
  const originals = new Set(blocks);
  const bound = (text: string): string => {
    let end = 0;
    const chunks: string[] = [];
    for (const { block, start, end: blockEnd } of fencedBlocks(text)) {
      if (!originals.has(block)) {
        continue;
      }
      chunks.push(text.slice(end, start));
      const size = Buffer.byteLength(block);
      if (size <= remaining) {
        remaining -= size;
        chunks.push(block);
      } else {
        const firstLine = block.split("\n", 1)[0]?.slice(0, 60) ?? "";
        chunks.push(
          `[Source code block ${JSON.stringify(firstLine)} in the original message. Summarize the surrounding context.]`,
        );
      }
      end = blockEnd;
    }
    return end === 0 ? text : [...chunks, text.slice(end)].join("");
  };
  if (blocks.length === 0) {
    return messages;
  }
  return messages.map((message): ModelMessage => {
    if (
      message.role === "system" &&
      message.content.startsWith(MID_STREAM_SUMMARY_PREFIX)
    ) {
      return { ...message, content: bound(message.content) };
    }
    if (message.role === "assistant") {
      return {
        ...message,
        content:
          typeof message.content === "string"
            ? bound(message.content)
            : message.content.map((part) =>
                part.type === "text"
                  ? { ...part, text: bound(part.text) }
                  : part,
              ),
      };
    }
    if (message.role === "user") {
      if (typeof message.content === "string") {
        return { ...message, content: bound(message.content) };
      }
      const primary = message.content.findIndex((part) => part.type === "text");
      return {
        ...message,
        content: message.content.map((part, index) =>
          part.type === "text" && index === primary
            ? { ...part, text: bound(part.text) }
            : part,
        ),
      };
    }
    return message;
  });
}

function inlineCompactedCode(blocks: readonly string[]): string[] {
  let remaining = INLINE_CODE_BYTES;
  const kept: string[] = [];
  for (const block of blocks.toReversed()) {
    const bytes = Buffer.byteLength(block) + 2;
    if (bytes <= remaining) {
      kept.push(block);
      remaining -= bytes;
    }
  }
  return kept.toReversed();
}

/**
 * Store one archive per adopted summary using the thread's ordinary file access
 * and cleanup. Keep references to earlier archives inside it so older code can
 * still be recovered even when the prompt can only carry the most recent links.
 */
export async function publishCompactedCode(
  done: CompactingDoneParams,
  blocks: readonly string[],
  isIncognito: boolean,
  user: JwtPayloadType,
  logger: EndpointLogger,
): Promise<CompactingDoneParams> {
  if (blocks.length === 0 || !done.content.trim()) {
    return done;
  }
  if (!isIncognito) {
    const filename = `${ARCHIVE_FILENAME_PREFIX}${done.messageId}.md`;
    const earlier =
      done.compactedAttachments?.filter(
        (file) =>
          file.filename === `${ARCHIVE_FILENAME_PREFIX}${file.id}.md` &&
          file.url === buildStorageFilePath(done.threadId, `${file.id}.md`),
      ) ?? [];
    const bytes = Buffer.from(
      [
        ...earlier.map((file) => `[${file.filename}](${file.url})`),
        ...blocks,
      ].join("\n\n"),
      "utf8",
    );
    try {
      const storage = getStorageAdapter();
      const uploaded = await storage.uploadFile(bytes, {
        fileId: done.messageId,
        threadId: done.threadId,
        messageId: done.messageId,
        filename,
        mimeType: "text/markdown",
        userId: user.isPublic ? undefined : user.id,
        leadId: user.isPublic ? user.leadId : undefined,
      });
      if (uploaded.url) {
        const archive = {
          id: uploaded.fileId,
          url: buildStorageFilePath(done.threadId, uploaded.metadata.filename),
          filename,
          mimeType: uploaded.metadata.mimeType,
          size: uploaded.metadata.size,
        };
        return {
          ...done,
          compactedAttachments: [
            ...(done.compactedAttachments ?? []),
            archive,
          ].slice(-MAX_COMPACTED_ATTACHMENTS),
        };
      }
      logger.error("[Compacting] Exact code archive storage returned no file", {
        threadId: done.threadId,
        messageId: done.messageId,
      });
    } catch (error) {
      logger.error("[Compacting] Exact code archive storage failed", {
        threadId: done.threadId,
        messageId: done.messageId,
        error: parseError(error),
      });
    }
  }
  const inline = inlineCompactedCode(blocks);
  return inline.length
    ? { ...done, content: [done.content.trimEnd(), ...inline].join("\n\n") }
    : done;
}

export function compactedPrompt(
  done: Pick<
    CompactingDoneParams,
    "content" | "compactedAttachments" | "compactedUserMessages" | "messageId"
  >,
  blocks: readonly string[] = [],
): string {
  if (!done.content.trim()) {
    return done.content;
  }
  const files = done.compactedAttachments ?? [];
  const archivedCode = files.some((file) => file.id === done.messageId);
  const localCodeOmitted =
    !archivedCode && inlineCompactedCode(blocks).length < blocks.length;
  const appendix = [
    compactedAttachmentPrompt(files),
    compactedUserWordsPrompt(done.compactedUserMessages),
    ...(localCodeOmitted
      ? [
          "More exact code is in the original conversation. Ask for the original code again if it is needed and the transcript is unavailable.",
        ]
      : []),
  ].filter(Boolean);
  return appendix.length > 0
    ? [done.content.trimEnd(), ...appendix].join("\n\n")
    : done.content;
}
