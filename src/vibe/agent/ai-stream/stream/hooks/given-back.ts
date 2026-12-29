/**
 * Messages the person got back because their connection carried them nowhere.
 *
 * Nobody knows the fate of such a message: a copy can still be on the wire, and
 * Chromium goes on with a keepalive request that the page stopped. The server
 * takes an id once, so everything follows from the id:
 * - Sent again unchanged it keeps its id. Changed, it names what it replaces,
 *   once the server has said that this has not arrived meanwhile.
 * - It arrives after all: the page shows it, without the error and the text.
 * - It is not wanted any more: the server is told not to answer it. The browser
 *   remembers that until the server has answered, also over a closed page.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { storage } from "next-vibe/ui/lib/storage";
import { apiClient, queryClient } from "next-vibe/unified-ui/hooks/store";
import { z } from "zod";

import type { DefaultFolderId } from "../../../../core/execution-context";
import messagesDefinition from "../../../chat/threads/[threadId]/messages/definition";
import cancelDefinitions, {
  type AiStreamCancelPostResponseOutput,
} from "../../cancel/definition";
import type { AiStreamPostRequestOutput } from "../definition";
import { cancelUntilAnswered } from "./cancel-until-answered";
import { hasCachedAdmission } from "./confirm-admitted-send";
import { useChatInputStore } from "./input-store";
import { QUESTION_TIMEOUT_MS } from "./unconfirmed-send";

/** Which message, and for the first message of a chat also which thread. */
export interface SendIdentity {
  messageId: string;
  newThreadId: string | null;
  /** Lost messages this one takes the place of: a late copy is not answered. */
  replacesMessageIds?: string[];
}

export interface Restored extends SendIdentity {
  input: string;
  files: readonly File[];
  threadId: string;
}

export interface Caller {
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
}

/** Messages the composer has back, by draft. */
const restored = new Map<string, Restored>();

function isUnchanged(
  given: { input: string; files: readonly File[] },
  now: { input: string; files: readonly File[] },
): boolean {
  return (
    given.input === now.input &&
    given.files.length === now.files.length &&
    given.files.every((file, index) => file === now.files[index])
  );
}

/**
 * The identity for a send of this draft: a restored one if it is unchanged.
 * A changed one names what it replaces and keeps the thread it was meant for.
 */
export function identityForSend(
  draftKey: string,
  input: string,
  files: readonly File[],
  isNewThread: boolean,
): SendIdentity {
  const known = restored.get(draftKey);
  restored.delete(draftKey);
  if (known && (known.newThreadId !== null) === isNewThread) {
    const { messageId, newThreadId, replacesMessageIds } = known;
    return isUnchanged(known, { input, files })
      ? { messageId, newThreadId, replacesMessageIds }
      : {
          messageId: crypto.randomUUID(),
          newThreadId,
          replacesMessageIds: [...(replacesMessageIds ?? []), messageId],
        };
  }
  return {
    messageId: crypto.randomUUID(),
    newThreadId: isNewThread ? crypto.randomUUID() : null,
  };
}

/**
 * Before a changed text goes out: the server either takes the message it
 * replaces back for good, or says that it has it already. Then the new text is
 * a message of its own, not a second beginning of the same chat. Null if there
 * is nothing to ask. Without an answer the send itself names what it replaces.
 */
export function settleReplaced(
  draftKey: string,
  now: { input: string; files: readonly File[] },
  rootFolderId: DefaultFolderId,
  caller: Caller,
  timeoutMs = QUESTION_TIMEOUT_MS,
): Promise<void> | null {
  const known = restored.get(draftKey);
  if (!known || isUnchanged(known, now)) {
    return null;
  }
  const { threadId } = known;
  const lost = [...(known.replacesMessageIds ?? []), known.messageId];
  const settle = async (): Promise<void> => {
    const answers = await Promise.all(
      lost.map((messageId) => askToWithdraw(threadId, messageId, caller)),
    );
    const hasArrived = answers.some(
      (answer) => answer.success && !answer.data.cancelled,
    );
    if (!hasArrived || restored.get(draftKey) !== known) {
      return;
    }
    restored.delete(draftKey);
    lost.forEach(sendGivenBackAgain);
    if (known.newThreadId === null) {
      // The new text follows it: the page has to know it first.
      await apiClient.refetchEndpoint(messagesDefinition.GET, caller.logger, {
        urlPathParams: { threadId },
        requestData: { rootFolderId },
      });
    }
  };
  return Promise.race([
    settle(),
    new Promise<void>((resolve) => {
      setTimeout(resolve, timeoutMs);
    }),
  ]);
}

/** Edited and repeated ones, by the message they follow: newest id last. */
const undeliveredTurns = new Map<
  string,
  { message: string; messageIds: string[] }
>();

const placeOf = (threadId: string, parentId: string | null): string =>
  `${threadId}:${parentId}`;

export function noteUndeliveredTurn(
  threadId: string,
  parentId: string | null,
  message: string,
  messageIds: string[],
): void {
  undeliveredTurns.set(placeOf(threadId, parentId), { message, messageIds });
}

/** The same turn again keeps its id, another one in its place replaces it. */
export function takeUndeliveredTurn(
  threadId: string,
  parentId: string | null,
  message: string,
): { messageId: string | undefined; replacesMessageIds: string[] } {
  const place = placeOf(threadId, parentId);
  const lost = undeliveredTurns.get(place);
  undeliveredTurns.delete(place);
  if (lost?.message !== message) {
    return {
      messageId: undefined,
      replacesMessageIds: lost?.messageIds ?? [],
    };
  }
  return {
    messageId: lost.messageIds.at(-1),
    replacesMessageIds: lost.messageIds.slice(0, -1),
  };
}

function askToWithdraw(
  threadId: string,
  messageId: string,
  { user, locale, logger }: Caller,
): Promise<ResponseType<AiStreamCancelPostResponseOutput>> {
  return apiClient.mutate(
    cancelDefinitions.POST,
    logger,
    user,
    { threadId, messageId, withdraw: true },
    undefined,
    locale,
  );
}

const TAKEN_BACK_KEY = "chat-taken-back";
/** Ids only, for the person who took the message back: nobody else can. */
const takenBackSchema = z.array(
  z.object({
    ownerId: z.string(),
    threadId: z.string(),
    messageId: z.string(),
  }),
);
type TakenBack = z.infer<typeof takenBackSchema>;

/** Messages this page is asking about now. */
const beingWithdrawn = new Set<string>();
let lastWrite: Promise<void> = Promise.resolve();

const ownerOf = ({ user }: Caller): string =>
  user.isPublic ? user.leadId : user.id;

async function readTakenBack(logger: EndpointLogger): Promise<TakenBack> {
  try {
    const saved = await storage.getItem(TAKEN_BACK_KEY, logger);
    return takenBackSchema.safeParse(JSON.parse(saved ?? "[]")).data ?? [];
  } catch {
    return [];
  }
}

/** One change after the other: each reads the list the last one wrote. */
function changeTakenBack(
  logger: EndpointLogger,
  change: (list: TakenBack) => TakenBack,
): Promise<void> {
  lastWrite = lastWrite.then(async () => {
    const list = change(await readTakenBack(logger));
    await (list.length > 0
      ? storage.setItem(TAKEN_BACK_KEY, JSON.stringify(list), logger)
      : storage.removeItem(TAKEN_BACK_KEY, logger));
    return undefined;
  });
  return lastWrite;
}

async function withdrawUntilAnswered(
  threadId: string,
  messageId: string,
  caller: Caller,
): Promise<void> {
  if (beingWithdrawn.has(messageId)) {
    return;
  }
  beingWithdrawn.add(messageId);
  const result = await cancelUntilAnswered(
    () => askToWithdraw(threadId, messageId, caller),
    () => true,
  );
  beingWithdrawn.delete(messageId);
  if (result.success || !result.noHttpResponse) {
    await changeTakenBack(caller.logger, (list) =>
      list.filter((entry) => entry.messageId !== messageId),
    );
  }
}

/**
 * Asks until the server has answered, a last time when the page closes, and
 * again on the next page if that was lost on a dead line too.
 */
function withdraw(
  threadId: string,
  messageIds: readonly string[],
  caller: Caller,
): void {
  if (messageIds.length === 0) {
    return;
  }
  const ownerId = ownerOf(caller);
  void changeTakenBack(caller.logger, (list) => [
    ...list.filter(({ messageId }) => !messageIds.includes(messageId)),
    ...messageIds.map((messageId) => ({ ownerId, threadId, messageId })),
  ]);
  for (const messageId of messageIds) {
    void withdrawUntilAnswered(threadId, messageId, caller);
  }
}

/** What an earlier page took back without ever getting an answer. */
export async function finishWithdrawals(caller: Caller): Promise<void> {
  await lastWrite;
  const ownerId = ownerOf(caller);
  await Promise.all(
    (await readTakenBack(caller.logger))
      .filter((entry) => entry.ownerId === ownerId)
      .map(({ threadId, messageId }) =>
        withdrawUntilAnswered(threadId, messageId, caller),
      ),
  );
}

/** The person closed the editor: what was lost there is not wanted any more. */
export function withdrawTurn(
  threadId: string,
  parentId: string | null,
  caller: Caller,
): void {
  const place = placeOf(threadId, parentId);
  withdraw(threadId, undeliveredTurns.get(place)?.messageIds ?? [], caller);
  undeliveredTurns.delete(place);
}

/**
 * The composer has this text back: sent unchanged it keeps its identity. If
 * the person empties the composer instead, it is withdrawn.
 */
export function keepIdentity(
  draftKey: string,
  given: Restored,
  caller: Caller,
): void {
  restored.set(draftKey, given);
  const stop = useChatInputStore.subscribe((now) => {
    if (restored.get(draftKey) !== given) {
      stop();
    } else if (
      now.draftKey === draftKey &&
      now.input === "" &&
      now.attachments.length === 0
    ) {
      restored.delete(draftKey);
      stop();
      withdraw(
        given.threadId,
        [...(given.replacesMessageIds ?? []), given.messageId],
        caller,
      );
    }
  });
}

/** Whether the composer still holds this text for a message without a fate. */
export function holdsIdentity(draftKey: string, given: Restored): boolean {
  return restored.get(draftKey) === given;
}

/**
 * It arrived after all: what the composer sends next is a message of its own.
 * True if its text went away too; one the person has changed since is theirs.
 */
export function dropArrivedDraft(
  draftKey: string,
  input: string,
  files: readonly File[],
): boolean {
  restored.delete(draftKey);
  const now = useChatInputStore.getState();
  if (
    now.draftKey !== draftKey ||
    !isUnchanged({ input, files }, { input: now.input, files: now.attachments })
  ) {
    return false;
  }
  now.consumeDraft(draftKey, true);
  return true;
}

type SentMessage = Pick<
  AiStreamPostRequestOutput,
  "operation" | "rootFolderId" | "threadId" | "userMessageId"
>;

interface GivenBack {
  /** Takes the error of the lost send off the page. */
  hideError: () => void;
  /** What else the page changed because it took the message for lost. */
  undo: (() => void)[];
  stopWatching: () => void;
}

const givenBack = new Map<string, GivenBack>();

/** The message was not delivered: from now on the thread is watched for it. */
export function watchGivenBack(
  message: SentMessage,
  logger: EndpointLogger,
  hideError: () => void,
): void {
  const id = message.userMessageId;
  if (!id) {
    return;
  }
  givenBack.get(id)?.stopWatching();
  const entry: GivenBack = {
    hideError,
    undo: [],
    stopWatching: queryClient.getQueryCache().subscribe((event) => {
      if (event.type === "updated" && event.action.type === "success") {
        settleIfArrived();
      }
    }),
  };
  // Undoing writes to the same cache: leave the notification that brought it.
  const settleIfArrived = (): void => {
    if (givenBack.get(id) !== entry || !hasCachedAdmission(message, logger)) {
      return;
    }
    givenBack.delete(id);
    entry.stopWatching();
    logger.info("A message that was given back reached the server after all", {
      threadId: message.threadId,
      userMessageId: id,
    });
    queueMicrotask(() => {
      hideError();
      for (const step of entry.undo) {
        step();
      }
    });
  };
  givenBack.set(id, entry);
}

/** Another part of the page that has something to take back. */
export function whenGivenBackArrives(
  messageId: string,
  undo: () => void,
): void {
  givenBack.get(messageId)?.undo.push(undo);
}

export function isGivenBack(messageId: string): boolean {
  return givenBack.has(messageId);
}

/**
 * The person sends it again, which settles the error of the first try. True
 * if this id was given back before.
 */
export function sendGivenBackAgain(messageId: string): boolean {
  const entry = givenBack.get(messageId);
  if (!entry) {
    return false;
  }
  givenBack.delete(messageId);
  entry.stopWatching();
  entry.hideError();
  return true;
}
