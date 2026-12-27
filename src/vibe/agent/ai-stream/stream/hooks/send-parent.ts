/**
 * Parent resolution for a new user message.
 *
 * The server stores the message under the parent the client names. Naming an
 * id the server never stored makes it re-parent the message to the thread's
 * newest row ("createUserMessage: parent not committed"), which can land on
 * the wrong branch. Client-only rows are the source of those ids.
 */

import type { ChatMessage } from "../../../chat/db";

/**
 * Optimistic messages, local error bubbles and streamed tool-input previews
 * have no server row to parent a new message until a creation event replaces
 * them.
 */
export function isClientOnly(m: ChatMessage): boolean {
  return (
    m.metadata?.isOptimistic === true ||
    m.metadata?.isLocalOnly === true ||
    m.metadata?.toolCall?.isInputStreaming === true
  );
}

/** The loaded chat has messages, and the named parent is not one of them. */
export function isParentOfAnotherChat(params: {
  threadMessages: readonly ChatMessage[];
  explicitParentId: string | null;
}): boolean {
  const { threadMessages, explicitParentId } = params;
  return (
    explicitParentId !== null &&
    threadMessages.length > 0 &&
    !threadMessages.some((m) => m.id === explicitParentId)
  );
}

/**
 * Pick the parent for a new user message from the cached thread messages.
 *
 * - An explicit parent (reply / continue on a specific message) is used as
 *   is, unless it is a client-only row: a reply to an optimistic placeholder
 *   or a local error bubble that outlived its turn names an id the server
 *   never stored. An explicit local error uses its closest stored ancestor so
 *   continuing an interrupted reply stays on that branch. An optimistic
 *   placeholder is resolved like a client-only leaf.
 * - An explicit parent this chat does not hold is a message of another chat
 *   (prod 2026-12-24 eJqPy_Ui: Continue sent while the open chat changed). The
 *   server would put the message under the newest row of any branch, so it
 *   goes to the end of the branch on screen. With nothing loaded there is
 *   nothing to compare: the server decides.
 * - Otherwise walk DOWN from the start message (the explicit client-only
 *   parent, else leafMessageId) following the latest server-known child at
 *   each level. A client-only start climbs to its nearest server-known
 *   ancestor first. leafMessageId is kept up to date by auto-switch
 *   (including wakeUp revival chains), so it points to the current branch's
 *   true leaf. No usable start: the newest server-known message.
 */
export function resolveSendParentId(params: {
  threadMessages: readonly ChatMessage[];
  explicitParentId: string | null;
  leafMessageId: string | null;
}): string | null {
  const { threadMessages, explicitParentId, leafMessageId } = params;
  const allById = new Map(threadMessages.map((m) => [m.id, m]));

  const explicitParent = explicitParentId
    ? allById.get(explicitParentId)
    : undefined;
  const explicitParentIsClientOnly =
    explicitParent !== undefined && isClientOnly(explicitParent);
  if (
    explicitParentId &&
    !explicitParentIsClientOnly &&
    !isParentOfAnotherChat({ threadMessages, explicitParentId })
  ) {
    return explicitParentId;
  }
  if (threadMessages.length === 0) {
    return null;
  }

  const serverMessages = threadMessages.filter((m) => !isClientOnly(m));
  const childrenByParent = new Map<string | null, ChatMessage[]>();
  for (const msg of serverMessages) {
    const key = msg.parentId ?? null;
    const arr = childrenByParent.get(key) ?? [];
    arr.push(msg);
    childrenByParent.set(key, arr);
  }
  for (const [key, arr] of childrenByParent.entries()) {
    childrenByParent.set(
      key,
      arr.toSorted(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      ),
    );
  }

  const startFromId = explicitParentIsClientOnly
    ? explicitParentId
    : leafMessageId;
  let startMsg = startFromId ? allById.get(startFromId) : undefined;
  const visited = new Set<string>();
  while (startMsg && isClientOnly(startMsg) && !visited.has(startMsg.id)) {
    visited.add(startMsg.id);
    startMsg = startMsg.parentId ? allById.get(startMsg.parentId) : undefined;
  }
  if (explicitParent?.metadata?.isLocalOnly === true) {
    return startMsg && !isClientOnly(startMsg) ? startMsg.id : null;
  }
  const startId = startMsg
    ? startMsg.id
    : (serverMessages.toSorted(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )[0]?.id ?? null);
  if (!startId) {
    return null;
  }

  let currentId: string = startId;
  while (true) {
    const kids = childrenByParent.get(currentId);
    const latestKid = kids?.[kids.length - 1];
    if (!latestKid) {
      return currentId;
    }
    currentId = latestKid.id;
  }
}
