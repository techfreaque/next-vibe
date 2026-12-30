/**
 * A Cortex file that points at a stored file owns that file: its own storage
 * namespace, never a chat's, because deleting a chat deletes the chat's media.
 */

import "server-only";

import { eq } from "drizzle-orm";
import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatThreads } from "../../chat/db";
import { getStorageAdapter } from "../../chat/storage/index";
import { parseStorageFileRef } from "../../chat/storage/storage-url";

const LOG_TAG = "[CortexOwnMedia]";

/** The header of a note, or the whole text when it is the part of an edit. */
const NOTE_HEADER = /^---\n[\s\S]*?\n---(?=\n|$)/;
const MEDIA_URL_LINE = /^mediaUrl:[ \t]*["']?([^"'\s]+)["']?[ \t]*$/m;

export interface OwnMediaCopy {
  url: string;
  /** Removes the copy again when no Cortex file came to point at it. */
  discard: () => Promise<void>;
}

/** Store the bytes in a namespace of their own. Null when storage failed. */
export async function storeOwnMediaCopy({
  bytes,
  filename,
  mimeType,
  userId,
  logger,
}: {
  bytes: Buffer;
  filename: string;
  mimeType: string;
  userId: string;
  logger: EndpointLogger;
}): Promise<OwnMediaCopy | null> {
  const namespace = crypto.randomUUID();
  const detail = { bytes: bytes.length, mimeType };
  try {
    const { url, fileId } = await getStorageAdapter().uploadFile(bytes, {
      filename,
      mimeType,
      threadId: namespace,
      userId,
    });
    if (!url) {
      logger.error(`${LOG_TAG} Storage returned no URL for the copy`, detail);
      return null;
    }
    return {
      url,
      discard: async () => {
        await getStorageAdapter()
          .deleteFile(fileId, namespace)
          .catch((error: Error) => {
            logger.warn(`${LOG_TAG} Unused copy not removed`, {
              error: parseError(error).message,
            });
          });
      },
    };
  } catch (error) {
    logger.error(`${LOG_TAG} Failed to store the copy`, {
      error: parseError(error).message,
      ...detail,
    });
    return null;
  }
}

/**
 * Text on its way into a note. When its `mediaUrl` line names a file of a
 * chat, the note gets its own copy, and `size` and `mimeType` say what is
 * stored. Any other text comes back unchanged.
 */
export async function withOwnMedia({
  text,
  user,
  locale,
  logger,
  toolExecutionContext,
}: {
  text: string;
  user: JwtPrivatePayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
  toolExecutionContext: ToolExecutionContext;
}): Promise<{ text: string; discard?: OwnMediaCopy["discard"] }> {
  const header = text.startsWith("---\n") ? NOTE_HEADER.exec(text)?.[0] : text;
  const url = header && MEDIA_URL_LINE.exec(header)?.[1];
  const ref = url ? parseStorageFileRef(url) : null;
  if (
    !header ||
    !url ||
    !ref ||
    toolExecutionContext.rootFolderId === DefaultFolderId.INCOGNITO
  ) {
    return { text };
  }
  const [chat] = await db
    .select({ id: chatThreads.id })
    .from(chatThreads)
    .where(eq(chatThreads.id, ref.threadId.toLowerCase()))
    .limit(1);
  if (!chat) {
    return { text };
  }
  // Loaded only when a note names a chat's file: every Cortex write passes here.
  const { loadOwnMediaFile } =
    await import("../../media/shared/own-media-file");
  const file = await loadOwnMediaFile({
    url,
    position: 1,
    user,
    locale,
    logger,
    logTag: LOG_TAG,
  });
  // Incognito and guest files stay out of account storage.
  if (!file || file.leadId) {
    return { text };
  }
  const mimeType = file.mimeType || "application/octet-stream";
  const copy = await storeOwnMediaCopy({
    bytes: file.bytes,
    filename: ref.filename,
    mimeType,
    userId: user.id,
    logger,
  });
  if (!copy) {
    return { text };
  }
  const ownHeader = header
    .replace(/^size:.*$/m, `size: ${String(file.bytes.length)}`)
    .replace(/^mimeType:.*$/m, `mimeType: "${mimeType}"`);
  return {
    text: (ownHeader + text.slice(header.length)).replaceAll(url, copy.url),
    discard: copy.discard,
  };
}
