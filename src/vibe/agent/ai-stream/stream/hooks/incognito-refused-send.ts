/**
 * An incognito send the server refused before any model ran (credit or guest
 * gate, `server-rejection`), or the page held back before a request, leaves nothing on the server, but its user
 * message was already saved in this browser (shared.ts saves it before the
 * request so a missed echo never loses a prompt). Left there, the next send
 * hangs under it and replays the refused text, and its error card, in every
 * later request. Signed-in threads never store a refused send (the credit
 * check runs before the message is stored), so incognito forgets it the
 * same way: the refused user message and the error cards under it leave
 * local storage. The visible error card stays until the page reloads, as in
 * signed-in threads.
 */

import type { EndpointLogger } from "next-vibe/logger/types";

import type { ChatMessage } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { isClientOnly } from "./send-parent";
import type { StreamFailure } from "./use-ai-stream";

/**
 * Ids to drop from local storage for a refused send: the user message and
 * its error cards, or none when anything else hangs under it (a reply means
 * the server did run it).
 */
export function refusedIncognitoSendIds(
  messages: readonly ChatMessage[],
  userMessageId: string,
): string[] {
  const userMessage = messages.find(
    (message) =>
      message.id === userMessageId && message.role === ChatMessageRole.USER,
  );
  if (!userMessage) {
    return [];
  }
  const children = messages.filter(
    (message) => message.parentId === userMessageId,
  );
  if (children.some((child) => child.role !== ChatMessageRole.ERROR)) {
    return [];
  }
  return [userMessageId, ...children.map((child) => child.id)];
}

/** The server refused the message, or the page held it back before a request. */
export function neverTookSend(stage: StreamFailure["stage"]): boolean {
  return (
    stage === "server-rejection" ||
    stage === "model-choice" ||
    stage === "consent" ||
    stage === "upload-limit"
  );
}

/**
 * Removes the thread of a first message that did not go out, unless it holds
 * one that may have arrived. Returns whether it is gone.
 */
export async function forgetEmptyIncognitoThread(
  threadId: string,
  logger: EndpointLogger,
): Promise<boolean> {
  const { deleteThread, getMessagesForThread } =
    await import("../../../chat/incognito/storage");
  const stored = await getMessagesForThread(threadId, logger);
  if (
    stored.some(
      (message) =>
        message.role !== ChatMessageRole.ERROR && !isClientOnly(message),
    )
  ) {
    return false;
  }
  await deleteThread(threadId, logger);
  return true;
}

export async function forgetRefusedIncognitoSend(
  threadId: string,
  userMessageId: string,
  logger: EndpointLogger,
): Promise<void> {
  const { deleteMessage, getMessagesForThread } =
    await import("../../../chat/incognito/storage");
  const ids = refusedIncognitoSendIds(
    await getMessagesForThread(threadId, logger),
    userMessageId,
  );
  // Children first: a reload never shows an error card without its parent.
  for (const id of ids.toReversed()) {
    await deleteMessage(id, logger, threadId);
  }
}
