"use client";

import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import { useChatBootContext } from "../../../../hooks/context";
import { type ChatThread, useChatStore } from "../../../../hooks/store";

/**
 * Whether the viewer may delete a message, by the server's rule
 * (permissions.ts canDeleteMessage): its author, or anyone whose thread
 * permission covers deleting (admin, thread admin roles). The thread's
 * canDelete flag carries that permission (chat store, else the page's
 * server-rendered thread list or folder contents); while it is unknown the
 * button stays, the server decides.
 *
 * Prod 2026-12-15: a guest reading someone's public thread saw the delete
 * button on every message and got three 403s ("request refused
 * [errorTypes.forbidden / 403]") tapping it.
 */
export function canDeleteChatMessage(params: {
  thread: Pick<ChatThread, "canDelete"> | null | undefined;
  authorId: string | null | undefined;
  user: JwtPayloadType;
}): boolean {
  const { thread, authorId, user } = params;
  if (thread?.canDelete !== false) {
    return true;
  }
  return !user.isPublic && !!authorId && authorId === user.id;
}

export function useCanDeleteMessage(params: {
  threadId: string;
  authorId: string | null | undefined;
  user: JwtPayloadType;
}): boolean {
  const storeThread = useChatStore((s) => s.threads[params.threadId]);
  const boot = useChatBootContext();
  const thread =
    storeThread ??
    boot.initialThreadsData?.threads.find((t) => t.id === params.threadId) ??
    [
      ...(boot.initialSubFolderContentsData?.items ?? []),
      ...(boot.initialFolderContentsData?.items ?? []),
    ].find((item) => item.type === "thread" && item.id === params.threadId);
  return canDeleteChatMessage({
    thread,
    authorId: params.authorId,
    user: params.user,
  });
}
