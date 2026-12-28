/**
 * The text of a message that is on its way, kept until the server has it.
 *
 * The composer is emptied when the user sends, but the request can wait on a
 * dead connection for a minute and more. Closing or reloading the page in that
 * time ended the request, and the text was gone. Now it waits in the browser's
 * storage: the next page that opens this chat asks the server for the message
 * and, if it never arrived, puts text and files back into the composer. Sent
 * unchanged it keeps its message id, which the server takes only once, so a
 * first copy that arrives late can never make a second answer.
 *
 * Incognito chats store their messages in the browser before the request.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { getTabLocks } from "next-vibe/ui/lib/storage";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useEffect } from "react";
import { z } from "zod";

import { DefaultFolderId } from "../../../../core/execution-context";
import messageDefinition from "../../../chat/threads/[threadId]/messages/[messageId]/definition";
import { useChatInputStore } from "./input-store";
import {
  clearDraft,
  loadDraft,
  loadDraftAttachments,
  saveDraft,
  saveDraftAttachments,
} from "./use-input-autosave";

/** Which message, and for the first message of a chat also which thread. */
export interface SendIdentity {
  messageId: string;
  newThreadId: string | null;
}

const unsentSchema = z.object({
  messageId: z.string(),
  threadId: z.string(),
  isNewThread: z.boolean(),
  rootFolderId: z.enum(DefaultFolderId),
  input: z.string(),
});
type UnsentMessage = z.infer<typeof unsentSchema>;

const listKey = (draftKey: string): string => `chat-draft:unsent:${draftKey}`;
const filesKey = (messageId: string): string =>
  `chat-draft:unsent:${messageId}`;

/** Sends of this page: message id to the function that ends its lock. */
const onTheirWay = new Map<string, () => void>();
/** Restored messages by draft: sent unchanged they keep their identity. */
const restored = new Map<string, SendIdentity & { input: string }>();
let lastWrite: Promise<void> = Promise.resolve();

async function readList(
  draftKey: string,
  logger: EndpointLogger,
): Promise<UnsentMessage[]> {
  const saved = await loadDraft(listKey(draftKey), logger);
  if (!saved) {
    return [];
  }
  try {
    return z.array(unsentSchema).safeParse(JSON.parse(saved)).data ?? [];
  } catch {
    return [];
  }
}

/** One change after the other: each reads the list the last one wrote. */
function changeList(
  draftKey: string,
  logger: EndpointLogger,
  change: (list: UnsentMessage[]) => UnsentMessage[],
): Promise<void> {
  lastWrite = lastWrite.then(async () => {
    const list = change(await readList(draftKey, logger));
    await saveDraft(
      listKey(draftKey),
      list.length > 0 ? JSON.stringify(list) : "",
      logger,
    );
    return undefined;
  });
  return lastWrite;
}

/** The browser frees the lock when this page is gone, however it ends. */
function holdWhileSending(messageId: string): void {
  const sending = Promise.withResolvers<void>();
  onTheirWay.set(messageId, () => sending.resolve());
  void getTabLocks()
    ?.request(filesKey(messageId), () => sending.promise)
    .catch(() => undefined);
}

/** A page that is still open is sending it and will report how that ends. */
async function isStillBeingSent(messageId: string): Promise<boolean> {
  if (onTheirWay.has(messageId)) {
    return true;
  }
  const locks = getTabLocks();
  return locks
    ? locks
        .request(
          filesKey(messageId),
          { ifAvailable: true },
          async (lock) => lock === null,
        )
        .catch(() => false)
    : false;
}

/** The identity for a send of this draft: a restored one if it is unchanged. */
export function identityForSend(
  draftKey: string,
  input: string,
  isNewThread: boolean,
): SendIdentity {
  const known = restored.get(draftKey);
  restored.delete(draftKey);
  return known?.input === input && (known.newThreadId !== null) === isNewThread
    ? { messageId: known.messageId, newThreadId: known.newThreadId }
    : {
        messageId: crypto.randomUUID(),
        newThreadId: isNewThread ? crypto.randomUUID() : null,
      };
}

export function keepUnsentMessage(
  draftKey: string,
  message: UnsentMessage,
  files: File[],
  logger: EndpointLogger,
): void {
  if (message.rootFolderId === DefaultFolderId.INCOGNITO) {
    return;
  }
  holdWhileSending(message.messageId);
  void changeList(draftKey, logger, (list) => [
    ...list.filter(({ messageId }) => messageId !== message.messageId),
    message,
  ]);
  if (files.length > 0) {
    void saveDraftAttachments(filesKey(message.messageId), files, logger);
  }
}

/** The send ended: the server has the message, or the composer has it back. */
export async function forgetUnsentMessage(
  draftKey: string,
  messageId: string,
  logger: EndpointLogger,
): Promise<void> {
  await changeList(draftKey, logger, (list) =>
    list.filter((message) => message.messageId !== messageId),
  );
  await clearDraft(filesKey(messageId), logger);
  onTheirWay.get(messageId)?.();
  onTheirWay.delete(messageId);
}

/** Puts back what an earlier page could not deliver. */
export async function restoreUnsentMessages(
  draftKey: string,
  logger: EndpointLogger,
  wasDelivered: (message: UnsentMessage) => Promise<boolean>,
): Promise<void> {
  const lost: UnsentMessage[] = [];
  const files: File[] = [];
  for (const message of await readList(draftKey, logger)) {
    if (await isStillBeingSent(message.messageId)) {
      continue;
    }
    if (!(await wasDelivered(message))) {
      lost.push(message);
      files.push(
        ...(await loadDraftAttachments(filesKey(message.messageId), logger)),
      );
    }
  }
  if (lost.length === 0) {
    return;
  }
  // The composer may not have read its own saved draft yet: never write over it.
  const savedText = await loadDraft(draftKey, logger);
  const savedFiles = await loadDraftAttachments(draftKey, logger);
  const composer = useChatInputStore.getState();
  // The user went on to another chat: the next visit finds it again.
  if (composer.draftKey !== draftKey) {
    return;
  }
  const typed = composer.input || savedText;
  const [first] = lost;
  const input = [...lost.map((message) => message.input), typed]
    .filter(Boolean)
    .join("\n\n");
  composer.prefillDraft(draftKey, input, logger);
  if (files.length > 0) {
    composer.setAttachments((current) => [
      ...files,
      ...(current.length > 0 ? current : savedFiles),
    ]);
  }
  if (first && lost.length === 1 && !typed) {
    restored.set(draftKey, {
      input,
      messageId: first.messageId,
      newThreadId: first.isNewThread ? first.threadId : null,
    });
  }
  for (const { messageId } of lost) {
    await forgetUnsentMessage(draftKey, messageId, logger);
  }
}

export function useRestoreUnsentMessages({
  draftKey,
  user,
  locale,
  logger,
}: {
  draftKey: string;
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
}): void {
  useEffect(() => {
    void restoreUnsentMessages(draftKey, logger, async (message) => {
      const { messageId, threadId, rootFolderId } = message;
      const stored = await apiClient.fetch(
        messageDefinition.GET,
        logger,
        user,
        { rootFolderId, admissionCheck: true },
        { threadId, messageId },
        locale,
      );
      if (stored.success) {
        await forgetUnsentMessage(draftKey, messageId, logger);
      }
      return stored.success;
    });
  }, [draftKey, user, locale, logger]);
}
