"use client";

import type { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { success } from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import { silentReplaceState } from "next-vibe/ui/lib/location";
import { apiClient } from "next-vibe/unified-ui/hooks/store";

import { NEW_MESSAGE_ID } from "../../../../enum";
import { useChatStore } from "../../../../hooks/store";
import type { ChatNavigationState } from "../../../../hooks/use-chat-navigation-store";

/**
 * The server answered that this thread was deleted for good (`gone: true`
 * on a 404). Only a tombstoned thread gets it; a 404 without it is still a
 * new thread the stream has not written yet.
 */
export function isGoneThreadResponse<TData>(
  response: ResponseType<TData> | undefined,
): boolean {
  return response?.success === false && response.gone === true;
}

/**
 * The thread is gone for this caller: deleted on the server, or a signed-in
 * caller got 403 for its messages because it belongs to another account
 * (prod 2026-12-08 08:39: a new account created while the old account's
 * private thread was open; the read, the subscribe and the send were all
 * refused correctly, but the chat stayed on the thread with a composer that
 * could only fail). A guest keeps the thread: a lapsed session reads as a
 * guest, and signing in again restores access.
 */
export function shouldLeaveThread<TData>(
  response: ResponseType<TData> | undefined,
  isSignedIn: boolean,
): boolean {
  return (
    isGoneThreadResponse(response) ||
    (isSignedIn &&
      response?.success === false &&
      response.errorType?.errorCode === 403)
  );
}

/**
 * The active thread was deleted: the server answered `gone`, or this tab
 * learned of the delete (the `thread-deleted` event, a delete from this tab).
 * The thread's messages stay cached after the delete; a tab that went on
 * rendering them asked for attachments the server no longer serves (prod
 * 2026-12-11: an image of a thread its owner deleted 66 s earlier, requested
 * from /threads/private/new).
 */
export function isDeletedThread<TData>(
  response: ResponseType<TData> | undefined,
  markedDeleted: boolean,
): boolean {
  return markedDeleted || isGoneThreadResponse(response);
}

/**
 * This tab deleted the thread. One that is still being created belongs to its
 * composer: a refused first message takes its text back before it leaves.
 */
export function isMarkedDeleted(
  state: Pick<
    ReturnType<typeof useChatStore.getState>,
    "deletedThreadIds" | "isThreadPendingCreate"
  >,
  threadId: string | null,
): boolean {
  return (
    threadId !== null &&
    state.deletedThreadIds.has(threadId) &&
    !state.isThreadPendingCreate(threadId)
  );
}

/**
 * Leave a thread the server deleted: drop it from the sidebar lists and the
 * thread store, then open a new chat in the same root folder, the same place
 * deleting the open thread from the sidebar lands. Navigating away unmounts
 * the thread's message query, so resume and reconnect stop asking for it.
 * A tab already showing another thread only drops the rows.
 */
export async function leaveGoneThread(params: {
  threadId: string;
  rootFolderId: DefaultFolderId;
  subFolderId: string | null;
  locale: CountryLanguage;
  logger: EndpointLogger;
  navigation: Pick<ChatNavigationState, "activeThreadId" | "setNavigation">;
  /** Deleted for good (not a 403): reopening it in this tab leaves again. */
  deleted: boolean;
}): Promise<void> {
  const {
    threadId,
    rootFolderId,
    subFolderId,
    locale,
    logger,
    navigation,
    deleted,
  } = params;
  const wasActive = navigation.activeThreadId === threadId;
  logger.debug("Chat: Leaving a thread the server deleted", {
    threadId,
    wasActive,
  });
  if (wasActive) {
    navigation.setNavigation({
      activeThreadId: NEW_MESSAGE_ID,
      currentRootFolderId: rootFolderId,
      currentSubFolderId: null,
    });
    silentReplaceState(`/${locale}/threads/${rootFolderId}/${NEW_MESSAGE_ID}`);
  }
  if (deleted) {
    useChatStore.getState().markThreadDeleted(threadId);
  }
  useChatStore.getState().deleteThread(threadId, logger);

  const [folderContents, threads] = await Promise.all([
    import("../../../../folder-contents/[rootFolderId]/definition"),
    import("../../../definition"),
  ]);
  apiClient.updateEndpointData(
    folderContents.default.GET,
    logger,
    (old) => {
      if (!old?.success || !old.data.items.some((i) => i.id === threadId)) {
        return old;
      }
      return success({
        ...old.data,
        items: old.data.items.filter((i) => i.id !== threadId),
      });
    },
    {
      urlPathParams: { rootFolderId },
      requestData: { subFolderId, threadIds: null },
    },
  );
  apiClient.updateEndpointData(
    threads.default.GET,
    logger,
    (old) => {
      if (!old?.success || !old.data.threads.some((r) => r.id === threadId)) {
        return old;
      }
      return success({
        ...old.data,
        threads: old.data.threads.filter((r) => r.id !== threadId),
        totalCount: Math.max(0, old.data.totalCount - 1),
      });
    },
    { requestData: { rootFolderId, subFolderId } },
  );
}
