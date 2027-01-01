import { expect, it, mock, spyOn } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { errorResponseSchema } from "next-vibe/core/route/error-response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import * as realLocationModule from "next-vibe/ui/lib/location";
import * as realStoreModule from "next-vibe/unified-ui/hooks/store";

import { NEW_MESSAGE_ID, ThreadStatus } from "../../../../enum";
import { useChatStore } from "../../../../hooks/store";
import { createChatNavigationStore } from "../../../../hooks/use-chat-navigation-store";
import { scopedTranslation } from "../i18n";

interface ListRow {
  id: string;
}
interface ListCache {
  success: true;
  data: { items?: ListRow[]; threads?: ListRow[]; totalCount?: number };
}
interface CacheWrite {
  path: string;
  options: Record<string, Record<string, string | null>>;
  next: ListCache | undefined;
}

const threadId = crypto.randomUUID();
const otherId = crypto.randomUUID();
const cacheWrites: CacheWrite[] = [];
const replacedUrls: string[] = [];

// Snapshot the real exports before the module mocks replace them.
const realStore = { ...realStoreModule };
void mock.module("next-vibe/unified-ui/hooks/store", () => ({
  ...realStore,
  apiClient: {
    ...realStore.apiClient,
    updateEndpointData: (
      endpoint: { path: readonly string[] },
      _logger: ReturnType<typeof createEndpointLogger>,
      updater: (old: ListCache | undefined) => ListCache | undefined,
      options: Record<string, Record<string, string | null>>,
    ): void => {
      cacheWrites.push({
        path: endpoint.path.join("/"),
        options,
        next: updater({
          success: true,
          data: {
            items: [{ id: threadId }, { id: otherId }],
            threads: [{ id: threadId }, { id: otherId }],
            totalCount: 2,
          },
        }),
      });
    },
  },
}));
const realLocation = { ...realLocationModule };
void mock.module("next-vibe/ui/lib/location", () => ({
  ...realLocation,
  getCurrentUrl: (): string => "",
  silentReplaceState: (url: string): void => {
    replacedUrls.push(url);
  },
}));

it("tells a deleted thread apart from one that is not written yet", async () => {
  const { isGoneThreadResponse } = await import("./gone-thread");
  const notFound = {
    message: scopedTranslation
      .scopedT(defaultLocale)
      .t("get.errors.notFound.title"),
    errorType: ErrorResponseTypes.NOT_FOUND,
  };
  expect(isGoneThreadResponse(fail({ ...notFound, gone: true }))).toBe(true);
  // The flag crosses the wire: callApi parses error bodies with this schema.
  const wire = errorResponseSchema.safeParse(
    JSON.parse(JSON.stringify(fail({ ...notFound, gone: true }))),
  );
  expect(wire.success && isGoneThreadResponse(wire.data)).toBe(true);
  expect(isGoneThreadResponse(fail(notFound))).toBe(false);
  expect(isGoneThreadResponse(success({ messages: [] }))).toBe(false);
  expect(isGoneThreadResponse(undefined)).toBe(false);
});

it("leaves another account's thread only for a signed-in caller", async () => {
  const { shouldLeaveThread } = await import("./gone-thread");
  const t = scopedTranslation.scopedT(defaultLocale).t;
  const forbidden = fail({
    message: t("get.errors.notFound.title"),
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
  const notFoundArgs = {
    message: t("get.errors.notFound.title"),
    errorType: ErrorResponseTypes.NOT_FOUND,
  };
  const notFound = fail(notFoundArgs);
  // A new account on the old account's private thread (prod 12-08 08:39).
  expect(shouldLeaveThread(forbidden, true)).toBe(true);
  // A lapsed session reads as a guest: signing in again restores access.
  expect(shouldLeaveThread(forbidden, false)).toBe(false);
  // Not written yet stays; deleted leaves for everyone.
  expect(shouldLeaveThread(notFound, true)).toBe(false);
  expect(shouldLeaveThread(fail({ ...notFoundArgs, gone: true }), false)).toBe(
    true,
  );
  expect(shouldLeaveThread(success({ messages: [] }), true)).toBe(false);
});

it("drops a gone thread from the stores and opens a new chat once", async () => {
  const { leaveGoneThread } = await import("./gone-thread");
  const logger = createEndpointLogger(false, defaultLocale);
  const navigationStore = createChatNavigationStore({
    activeThreadId: threadId,
    currentRootFolderId: DefaultFolderId.PRIVATE,
    currentSubFolderId: null,
    leafMessageId: null,
    isEmbedded: false,
  });
  const deleteThread = spyOn(useChatStore.getState(), "deleteThread");
  const setNavigation = spyOn(navigationStore.getState(), "setNavigation");
  try {
    const leave = (): Promise<void> =>
      leaveGoneThread({
        threadId,
        rootFolderId: DefaultFolderId.PRIVATE,
        subFolderId: null,
        locale: defaultLocale,
        logger,
        navigation: navigationStore.getState(),
        deleted: true,
      });
    await leave();

    expect(setNavigation).toHaveBeenCalledTimes(1);
    expect(setNavigation).toHaveBeenCalledWith({
      activeThreadId: NEW_MESSAGE_ID,
      currentRootFolderId: DefaultFolderId.PRIVATE,
      currentSubFolderId: null,
    });
    // The thread view (and its message query) is gone: nothing left to refetch.
    expect(navigationStore.getState().activeThreadId).toBe(NEW_MESSAGE_ID);
    expect(replacedUrls).toEqual([
      `/${defaultLocale}/threads/${DefaultFolderId.PRIVATE}/${NEW_MESSAGE_ID}`,
    ]);
    expect(deleteThread).toHaveBeenCalledWith(threadId, logger);
    // Deleted for good: showing it again in this tab leaves at once.
    expect(useChatStore.getState().deletedThreadIds.has(threadId)).toBe(true);
    expect(cacheWrites).toEqual([
      {
        path: "vibe/agent/chat/folder-contents/[rootFolderId]",
        options: {
          urlPathParams: { rootFolderId: DefaultFolderId.PRIVATE },
          requestData: { subFolderId: null, threadIds: null },
        },
        next: expect.objectContaining({
          data: expect.objectContaining({ items: [{ id: otherId }] }),
        }),
      },
      {
        path: "vibe/agent/chat/threads",
        options: {
          requestData: {
            rootFolderId: DefaultFolderId.PRIVATE,
            subFolderId: null,
          },
        },
        next: expect.objectContaining({
          data: expect.objectContaining({
            threads: [{ id: otherId }],
            totalCount: 1,
          }),
        }),
      },
    ]);

    // A second gone answer for the same thread (list and branch reads both
    // answer) does not navigate again: the tab already left it.
    await leave();
    expect(setNavigation).toHaveBeenCalledTimes(1);
    expect(replacedUrls).toHaveLength(1);
  } finally {
    deleteThread.mockRestore();
    setNavigation.mockRestore();
  }
});

it("leaves a thread this tab learned was deleted, even with cached messages", async () => {
  const { isDeletedThread } = await import("./gone-thread");
  const cached = success({ messages: [] });
  // prod 2026-12-11: the tab still rendered a deleted thread from its cache
  // (no gone answer, the list read never ran again) and requested its images.
  expect(isDeletedThread(cached, true)).toBe(true);
  expect(isDeletedThread(undefined, true)).toBe(true);
  expect(isDeletedThread(cached, false)).toBe(false);
  const t = scopedTranslation.scopedT(defaultLocale).t;
  expect(
    isDeletedThread(
      fail({
        message: t("get.errors.notFound.title"),
        errorType: ErrorResponseTypes.NOT_FOUND,
        gone: true,
      }),
      false,
    ),
  ).toBe(true);
});

it("marks a thread deleted from the thread-deleted event", async () => {
  const deletedId = crypto.randomUUID();
  const { default: threadByIdDefinition } = await import("../../definition");
  const onEvent = threadByIdDefinition.DELETE.events?.["thread-deleted"]?.onEvent;
  expect(onEvent).toBeDefined();
  const user: JwtPayloadType = {
    isPublic: true,
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.PUBLIC],
  };
  await onEvent?.({
    responseData: {
      userId: null,
      title: "Deleted thread",
      rootFolderId: DefaultFolderId.PRIVATE,
      folderId: null,
      status: ThreadStatus.ACTIVE,
      description: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    requestData: { rootFolderId: DefaultFolderId.PRIVATE },
    urlPathParams: { threadId: deletedId },
    payload: undefined,
    user,
    logger: createEndpointLogger(false, defaultLocale),
    locale: defaultLocale,
  });
  expect(useChatStore.getState().deletedThreadIds.has(deletedId)).toBe(true);
});

it("keeps another account's thread reopenable (403 is not a delete)", async () => {
  const { leaveGoneThread } = await import("./gone-thread");
  const forbiddenId = crypto.randomUUID();
  const navigationStore = createChatNavigationStore({
    activeThreadId: forbiddenId,
    currentRootFolderId: DefaultFolderId.PRIVATE,
    currentSubFolderId: null,
    leafMessageId: null,
    isEmbedded: false,
  });
  await leaveGoneThread({
    threadId: forbiddenId,
    rootFolderId: DefaultFolderId.PRIVATE,
    subFolderId: null,
    locale: defaultLocale,
    logger: createEndpointLogger(false, defaultLocale),
    navigation: navigationStore.getState(),
    deleted: false,
  });
  expect(navigationStore.getState().activeThreadId).toBe(NEW_MESSAGE_ID);
  expect(useChatStore.getState().deletedThreadIds.has(forbiddenId)).toBe(false);
});

it("leaves the rollback of a refused first message to its composer", async () => {
  const { isMarkedDeleted } = await import("./gone-thread");
  const refusedId = crypto.randomUUID();
  const store = useChatStore.getState();
  store.markThreadPendingCreate(refusedId);
  store.markThreadDeleted(refusedId);
  expect(isMarkedDeleted(useChatStore.getState(), refusedId)).toBe(false);

  store.clearThreadPendingCreate(refusedId);
  expect(isMarkedDeleted(useChatStore.getState(), refusedId)).toBe(true);
  expect(isMarkedDeleted(useChatStore.getState(), null)).toBe(false);
});
