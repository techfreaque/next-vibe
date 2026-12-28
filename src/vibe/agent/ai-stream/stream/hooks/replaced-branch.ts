import type { EndpointLogger } from "next-vibe/logger/types";

import type { DefaultFolderId } from "../../../../core/execution-context";
import type { ChatMessage } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import {
  getCachedMessages,
  patchMessage,
} from "../../../chat/threads/[threadId]/messages/hooks/update-messages";

/** Which branch the page shows, read and changed at the moment of the call. */
export interface ShownBranch {
  getLeafMessageId: () => string | null;
  setLeafMessageId: (messageId: string) => void;
}

/**
 * An edit or a retry opens a branch of its own. When it was not delivered that
 * branch holds nothing but the error, and the conversation with the open
 * editor and its text sits in the other one. This remembers where the person
 * was; the returned function brings them back there, with the error below.
 */
export function rememberReplacedBranch({
  threadId,
  rootFolderId,
  logger,
  shown,
}: {
  threadId: string;
  rootFolderId: DefaultFolderId;
  logger: EndpointLogger;
  shown: ShownBranch;
}): (undelivered: Pick<ChatMessage, "id" | "parentId">) => void {
  const before = getCachedMessages(threadId, rootFolderId, logger);
  const known = new Set(before.map(({ id }) => id));
  // After a reload the address can name a message that was only ever here (an
  // error card). The page then shows the latest branch, and so do we.
  const named = shown.getLeafMessageId();
  const leaf =
    named !== null && known.has(named)
      ? named
      : before.reduce<ChatMessage | null>(
          (latest, message) =>
            latest && latest.createdAt >= message.createdAt ? latest : message,
          null,
        )?.id;
  return (undelivered) => {
    const now = getCachedMessages(threadId, rootFolderId, logger);
    const current = shown.getLeafMessageId();
    if (
      !leaf ||
      !now.some(({ id }) => id === leaf) ||
      // Kept with its text (incognito): the error hangs below it.
      now.some(({ id }) => id === undelivered.id) ||
      // The person has gone to another branch meanwhile.
      (current !== null && known.has(current))
    ) {
      return;
    }
    const card = now.find(
      (message) =>
        !known.has(message.id) &&
        message.role === ChatMessageRole.ERROR &&
        message.metadata?.isLocalOnly === true &&
        message.parentId === undelivered.parentId,
    );
    if (card) {
      patchMessage(threadId, rootFolderId, logger, card.id, { parentId: leaf });
    }
    shown.setLeafMessageId(card?.id ?? leaf);
  };
}
