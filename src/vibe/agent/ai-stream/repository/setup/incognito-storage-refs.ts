/**
 * Incognito history is client-supplied. The context builder reads every
 * storage file it references (attachments, generated media, media in tool
 * results) straight from the storage adapter, so a forged history could name
 * another user's file and have its bytes handed to the model. Before the
 * history is used, every storage reference the caller may not read is
 * removed: the attachment or generated media is dropped, a tool result that
 * carries one is cleared.
 */

import type { ChatMessage } from "next-vibe/agent/chat/db";
import {
  checkStorageFileAccess,
  parseStorageUrl,
} from "next-vibe/agent/chat/storage/url-utils";
import type { WidgetData } from "next-vibe/core/utils/json";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

type StorageRef = { threadId: string; fileId: string };
type AccessCheck = (ref: StorageRef, user: JwtPayloadType) => Promise<boolean>;

const defaultAccessCheck: AccessCheck = async (ref, user) =>
  (await checkStorageFileAccess(ref, user)) === "allowed";

/** Every storage reference among the string leaves of a tool result. */
function collectStorageRefs(value: WidgetData, out: StorageRef[]): void {
  if (typeof value === "string") {
    const ref = parseStorageUrl(value);
    if (ref) {
      out.push(ref);
    }
  } else if (Array.isArray(value)) {
    for (const item of value) {
      collectStorageRefs(item, out);
    }
  } else if (
    value !== null &&
    value !== undefined &&
    typeof value === "object" &&
    !(value instanceof Date)
  ) {
    for (const item of Object.values(value)) {
      collectStorageRefs(item, out);
    }
  }
}

export async function restrictIncognitoHistoryStorage(
  history: ChatMessage[],
  user: JwtPayloadType,
  logger: EndpointLogger,
  canRead: AccessCheck = defaultAccessCheck,
): Promise<ChatMessage[]> {
  const verdicts = new Map<string, Promise<boolean>>();
  const allowed = (ref: StorageRef): Promise<boolean> => {
    const key = `${ref.threadId}/${ref.fileId}`;
    const known = verdicts.get(key);
    if (known) {
      return known;
    }
    const verdict = canRead(ref, user);
    verdicts.set(key, verdict);
    return verdict;
  };
  const urlAllowed = async (url: string | undefined): Promise<boolean> => {
    const ref = url ? parseStorageUrl(url) : null;
    return ref ? allowed(ref) : true;
  };

  let removed = 0;
  const result: ChatMessage[] = [];
  for (const message of history) {
    const metadata = message.metadata;
    if (!metadata) {
      result.push(message);
      continue;
    }

    const attachments = metadata.attachments
      ? (
          await Promise.all(
            metadata.attachments.map(async (attachment) =>
              (await urlAllowed(attachment.url)) ? attachment : null,
            ),
          )
        ).filter((attachment) => attachment !== null)
      : undefined;
    const keepMedia = await urlAllowed(metadata.generatedMedia?.url);

    let toolCall = metadata.toolCall;
    if (toolCall?.result !== undefined) {
      const refs: StorageRef[] = [];
      collectStorageRefs(toolCall.result, refs);
      const verdictList = await Promise.all(refs.map(allowed));
      if (verdictList.includes(false)) {
        toolCall = { ...toolCall, result: undefined };
        removed += 1;
      }
    }

    const droppedAttachments =
      (metadata.attachments?.length ?? 0) - (attachments?.length ?? 0);
    removed += droppedAttachments + (keepMedia ? 0 : 1);
    if (
      droppedAttachments === 0 &&
      keepMedia &&
      toolCall === metadata.toolCall
    ) {
      result.push(message);
      continue;
    }
    result.push({
      ...message,
      metadata: {
        ...metadata,
        attachments,
        generatedMedia: keepMedia ? metadata.generatedMedia : undefined,
        toolCall,
      },
    });
  }

  if (removed > 0) {
    logger.warn(
      "[Setup] Removed storage references the caller may not read from incognito history",
      { refusalDetail: { removed, historyLength: history.length } },
    );
  }
  return result;
}
