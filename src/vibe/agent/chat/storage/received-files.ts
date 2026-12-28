/**
 * Files that arrive inside a message. An older app or an older instance still
 * sends the bytes with the message; a row only keeps a link (the database
 * refuses bytes), so they are stored first. A file that cannot be stored never
 * costs the text: the entry stays, says that the file is unavailable, and one
 * error names the way it came in.
 */

import "server-only";

import { createHash } from "node:crypto";

import { and, eq } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { attachedBytes } from "../attachment-safety";
import { chatMessages, type MessageMetadata } from "../db";
import { isAllowedFileType } from "../incognito/file-utils";
import { getStorageAdapter } from "./index";
import { checkInlineFile } from "./move-inline-attachments/check-file";

type Attachment = NonNullable<MessageMetadata["attachments"]>[number];

interface ReceivedMessage {
  /** How the message came in, for the error log. */
  path: string;
  threadId: string;
  messageId: string;
  /** Who the file belongs to; checked by the caller, as the thread is. */
  owner: { userId: string } | { leadId: string | undefined };
  logger: EndpointLogger;
}

async function storeFile(
  attachment: Attachment,
  data: string,
  { path, threadId, messageId, owner, logger }: ReceivedMessage,
): Promise<Attachment> {
  const { data: bytes, ...entry } = attachment;
  const file = checkInlineFile(data, attachment.mimeType);
  let failure: string =
    file.kind === "file" && !isAllowedFileType(attachment.mimeType)
      ? "typeNotAllowed"
      : file.kind;
  if (file.kind === "file" && failure === "file") {
    try {
      // The same file of the same message has one place, however often and in
      // whatever order it arrives.
      const fileId = `received-${createHash("sha256")
        .update(`${messageId}:${attachment.id}:${file.sha256}`)
        .digest("hex")
        .slice(0, 40)}`;
      const { url, metadata } = await getStorageAdapter().uploadFile(
        file.bytes,
        {
          fileId,
          threadId,
          messageId,
          ...owner,
          filename: attachment.filename || "attachment.bin",
          mimeType: file.mimeType,
        },
      );
      if (url) {
        return { ...entry, url, size: metadata.size };
      }
      failure = "noStorage";
    } catch (error) {
      failure = parseError(error).name;
    }
  }
  logger.error("[Chat] A file sent inside a message could not be stored", {
    path,
    failure,
    messageId,
    threadId,
    mimeType: attachment.mimeType,
    encodedBytes: (bytes ?? data).length,
  });
  return { ...entry, url: "", unavailable: true };
}

/**
 * The metadata to write for a received message, its files stored. What this
 * instance already has of the same attachment wins, so an own message that
 * comes back keeps its file. Call it outside a transaction, once the caller
 * may write into the thread.
 */
export async function storeReceivedFiles(
  received: MessageMetadata | null | undefined,
  message: ReceivedMessage,
): Promise<MessageMetadata> {
  if (!received || !Array.isArray(received.attachments)) {
    return received ?? {};
  }
  const attachments = received.attachments.filter(
    (attachment: Attachment | null): attachment is Attachment =>
      typeof attachment === "object" && attachment !== null,
  );
  if (!attachments.some((attachment) => attachedBytes(attachment))) {
    return { ...received, attachments };
  }
  const [row] = await db
    .select({ metadata: chatMessages.metadata })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.id, message.messageId),
        eq(chatMessages.threadId, message.threadId),
      ),
    );
  const stored: Attachment[] = [];
  for (const attachment of attachments) {
    const data = attachedBytes(attachment);
    const own = data
      ? row?.metadata?.attachments?.find(
          ({ id, unavailable }) => id === attachment.id && !unavailable,
        )
      : undefined;
    stored.push(
      own ?? (data ? await storeFile(attachment, data, message) : attachment),
    );
  }
  return { ...received, attachments: stored };
}
