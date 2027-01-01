/**
 * The text of a message that is on its way, kept until the server has it.
 *
 * The composer is emptied when the user sends, but the request can wait on a
 * dead connection for a minute and more. Closing or reloading the page in that
 * time ended the request, and the text was gone. Now it waits in the browser's
 * storage: the next page that opens this chat asks the server for the message
 * and, if it has not arrived, puts text and files back into the composer. Sent
 * unchanged it keeps its message id, which the server takes only once, so a
 * first copy that arrives late can never make a second answer. The browser
 * finishes some requests of a page that is gone, so the page goes on asking
 * and opens the chat when the message did arrive.
 *
 * An incognito chat is stored in the browser before the request, text and files
 * with it. Here only its ids wait: the page's address still says "new" during
 * the first send, so the next page opens the chat the person had started.
 */

import type { EndpointLogger } from "next-vibe/logger/types";
import { useSilentHistory } from "next-vibe/ui/hooks/use-navigation";
import { getTabLocks } from "next-vibe/ui/lib/storage";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useEffect } from "react";
import { z } from "zod";

import { DefaultFolderId } from "../../../../core/execution-context";
import { useChatNavigationStoreApi } from "../../../chat/hooks/use-chat-navigation-store";
import messageDefinition from "../../../chat/threads/[threadId]/messages/[messageId]/definition";
import { usesLargeUpload } from "../../../chat/uploads/constants";
import { getCommittedThreadUrl } from "../widget/send-navigation";
import {
  type Caller,
  dropArrivedDraft,
  finishWithdrawals,
  holdsIdentity,
  keepIdentity,
  type Restored,
} from "./given-back";
import { useChatInputStore } from "./input-store";
import {
  isKeptByThisPage,
  noteKeptMessage,
  releaseKeptMessage,
} from "./kept-message";
import {
  clearDraft,
  DRAFT_ATTACHMENTS_MAX_BYTES,
  loadDraft,
  loadDraftAttachments,
  saveDraft,
  saveDraftAttachments,
} from "./use-input-autosave";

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

/** Pauses between the questions, longer than a dead connection lasts. */
const ASK_AGAIN_AFTER_MS = [
  1_000, 2_000, 3_000, 5_000, 10_000, 20_000, 40_000, 80_000, 160_000,
] as const;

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
function holdWhileSending(messageId: string, whole: boolean): void {
  // Not Promise.withResolvers: Safari before 17.4 has none.
  const sending = new Promise<void>((resolve) => {
    noteKeptMessage(messageId, {
      keptAt: Date.now(),
      whole,
      release: resolve,
    });
  });
  void getTabLocks()
    ?.request(filesKey(messageId), () => sending)
    .catch(() => undefined);
}

/** A page that is still open is sending it and will report how that ends. */
async function isStillBeingSent(messageId: string): Promise<boolean> {
  if (isKeptByThisPage(messageId)) {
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

export function keepUnsentMessage(
  draftKey: string,
  message: UnsentMessage,
  files: File[],
  logger: EndpointLogger,
): void {
  const isIncognito = message.rootFolderId === DefaultFolderId.INCOGNITO;
  holdWhileSending(
    message.messageId,
    isIncognito
      ? // Such a file is uploaded before the chat is stored with its link.
        !files.some(usesLargeUpload)
      : files.reduce((sum, { size }) => sum + size, 0) <=
          DRAFT_ATTACHMENTS_MAX_BYTES,
  );
  void changeList(draftKey, logger, (list) => [
    ...list.filter(({ messageId }) => messageId !== message.messageId),
    isIncognito ? { ...message, input: "" } : message,
  ]);
  if (files.length > 0 && !isIncognito) {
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
  releaseKeptMessage(messageId);
}

/** The answer of a message that arrived late runs: its text must not wait here. */
async function watchForArrival(
  draftKey: string,
  given: Restored,
  lost: readonly UnsentMessage[],
  wasDelivered: (message: UnsentMessage) => Promise<boolean>,
  openThread: (message: UnsentMessage) => void,
  pauses: readonly number[],
): Promise<void> {
  for (const pause of pauses) {
    await new Promise((resolve) => {
      setTimeout(resolve, pause);
    });
    // The person looks at another chat: this text is not on the page now.
    if (useChatInputStore.getState().draftKey !== draftKey) {
      continue;
    }
    for (const message of lost) {
      if (!holdsIdentity(draftKey, given)) {
        return;
      }
      if ((await wasDelivered(message)) && holdsIdentity(draftKey, given)) {
        if (
          dropArrivedDraft(
            draftKey,
            lost.length === 1 ? message.input : "",
            given.files,
          ) &&
          message.isNewThread
        ) {
          openThread(message);
        }
        return;
      }
    }
  }
}

/** The chat an earlier page was closed on during its first message. */
async function reopenIncognitoChat(
  draftKey: string,
  message: UnsentMessage,
  isStored: (message: UnsentMessage) => Promise<boolean>,
  openThread: (message: UnsentMessage) => void,
  logger: EndpointLogger,
): Promise<void> {
  const stored = message.isNewThread && (await isStored(message));
  // The user went on to another chat: the next visit finds it again.
  if (useChatInputStore.getState().draftKey !== draftKey) {
    return;
  }
  await forgetUnsentMessage(draftKey, message.messageId, logger);
  if (stored) {
    openThread(message);
  }
}

/** Puts back what an earlier page could not deliver. */
export async function restoreUnsentMessages(
  draftKey: string,
  caller: Caller,
  wasDelivered: (message: UnsentMessage) => Promise<boolean>,
  openThread: (message: UnsentMessage) => void = () => undefined,
  pauses: readonly number[] = ASK_AGAIN_AFTER_MS,
): Promise<void> {
  const { logger } = caller;
  const lost: UnsentMessage[] = [];
  const files: File[] = [];
  for (const message of await readList(draftKey, logger)) {
    if (await isStillBeingSent(message.messageId)) {
      continue;
    }
    if (message.rootFolderId === DefaultFolderId.INCOGNITO) {
      await reopenIncognitoChat(
        draftKey,
        message,
        wasDelivered,
        openThread,
        logger,
      );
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
  if (first && lost.every(({ threadId }) => threadId === first.threadId)) {
    const isWhole = lost.length === 1 && !typed;
    const given: Restored = {
      input,
      files: useChatInputStore.getState().attachments,
      // Several texts in one, or one with more text, are a new message.
      messageId: isWhole ? first.messageId : crypto.randomUUID(),
      ...(!isWhole && {
        replacesMessageIds: lost.map(({ messageId }) => messageId),
      }),
      newThreadId: first.isNewThread ? first.threadId : null,
      threadId: first.threadId,
    };
    keepIdentity(draftKey, given, caller);
    void watchForArrival(
      draftKey,
      given,
      lost,
      wasDelivered,
      openThread,
      pauses,
    );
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
}: Caller & { draftKey: string }): void {
  const navigation = useChatNavigationStoreApi();
  const { replaceState } = useSilentHistory();
  useEffect(() => {
    void finishWithdrawals({ user, locale, logger });
  }, [user, locale, logger]);
  useEffect(() => {
    void restoreUnsentMessages(
      draftKey,
      { user, locale, logger },
      async ({ messageId, threadId, rootFolderId }) => {
        if (rootFolderId === DefaultFolderId.INCOGNITO) {
          const { getMessagesForThread } =
            await import("../../../chat/incognito/storage");
          return (await getMessagesForThread(threadId, logger)).some(
            ({ id }) => id === messageId,
          );
        }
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
      },
      ({ threadId }) => {
        navigation.getState().setNavigation({ activeThreadId: threadId });
        navigation.getState().setLeafMessageId(null);
        const url = getCommittedThreadUrl(locale, navigation.getState(), {
          success: true,
          createdThreadId: threadId,
        });
        if (url) {
          replaceState(url);
        }
      },
    );
  }, [draftKey, user, locale, logger, navigation, replaceState]);
}
