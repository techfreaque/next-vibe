"use client";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { useWidgetSelector } from "next-vibe/unified-ui/_shared/use-widget-context";

import { useChatBootContext } from "../../../../hooks/context";
import { useChatStore } from "../../../../hooks/store";
import type messagesDefinition from "../definition";

export function useCanModeratePublicMessage(
  rootFolderId: DefaultFolderId | null | undefined,
  user: JwtPayloadType,
): boolean {
  const allowed = useWidgetSelector<typeof messagesDefinition.GET>()(
    (data) => data?.canModerateMessages,
  );
  return canModeratePublicMessage(rootFolderId, user, allowed);
}

function canModeratePublicMessage(
  rootFolderId: DefaultFolderId | null | undefined,
  user: JwtPayloadType,
  allowed: boolean | undefined,
): boolean {
  return (
    rootFolderId === DefaultFolderId.PUBLIC &&
    !user.isPublic &&
    (allowed ?? user.roles.includes(UserRole.ADMIN))
  );
}

/**
 * Public and shared threads can open directly before the sidebar has loaded
 * their permissions. Only show Delete there with a known allowance or authorship.
 */
export function canDeleteChatMessage(params: {
  canDeleteThread?: boolean;
  canModerateMessages?: boolean;
  authorId: string | null | undefined;
  user: JwtPayloadType;
  rootFolderId?: DefaultFolderId | null;
  clientOnly?: boolean;
}): boolean {
  const { canDeleteThread, authorId, user, rootFolderId, clientOnly } = params;
  return (
    canModeratePublicMessage(rootFolderId, user, params.canModerateMessages) ||
    clientOnly === true ||
    rootFolderId === DefaultFolderId.INCOGNITO ||
    (canDeleteThread ??
      (rootFolderId !== DefaultFolderId.PUBLIC &&
        rootFolderId !== DefaultFolderId.SHARED)) ||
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
  const canModerateMessages = useCanModeratePublicMessage(
    params.rootFolderId,
    params.user,
  );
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
    canModerateMessages,
    canDeleteThread:
      storePermission ?? threadPermission ?? folderPermission ?? undefined,
  });
}
