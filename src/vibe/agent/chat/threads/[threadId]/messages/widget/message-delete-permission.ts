"use client";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import { useChatBootContext } from "../../../../hooks/context";
import { useChatStore } from "../../../../hooks/store";

/**
 * Public threads can open directly before the sidebar has loaded their
 * permissions. Only show Delete there with a known allowance or authorship.
 */
export function canDeleteChatMessage(params: {
  canDeleteThread?: boolean;
  authorId: string | null | undefined;
  user: JwtPayloadType;
  rootFolderId?: DefaultFolderId | null;
  clientOnly?: boolean;
}): boolean {
  const { canDeleteThread, authorId, user, rootFolderId, clientOnly } = params;
  return (
    clientOnly === true ||
    rootFolderId === DefaultFolderId.INCOGNITO ||
    (canDeleteThread ?? rootFolderId !== DefaultFolderId.PUBLIC) ||
    (!user.isPublic && authorId === user.id)
  );
}

export function useCanDeleteMessage(params: {
  threadId: string;
  authorId: string | null | undefined;
  user: JwtPayloadType;
  rootFolderId?: DefaultFolderId | null;
  clientOnly?: boolean;
}): boolean {
  const storePermission = useChatStore(
    (s) => s.threads[params.threadId]?.canDelete,
  );
  const boot = useChatBootContext();
  const threadPermission = boot.initialThreadsData?.threads.find(
    (thread) => thread.id === params.threadId,
  )?.canDelete;
  const folderPermission = [
    ...(boot.initialSubFolderContentsData?.items ?? []),
    ...(boot.initialFolderContentsData?.items ?? []),
  ].find(
    (item) => item.type === "thread" && item.id === params.threadId,
  )?.canDelete;
  return canDeleteChatMessage({
    ...params,
    canDeleteThread:
      storePermission ?? threadPermission ?? folderPermission ?? undefined,
  });
}
