import { describe, expect, it } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { pageBusyReasons } from "next-vibe/logger/page-busy";
import { createEndpointLogger } from "next-vibe/logger/server";
import { queryClient } from "next-vibe/unified-ui/hooks/store";

import { resolveSendParentId } from "../../../../../ai-stream/stream/hooks/send-parent";
import { useAIStreamStore } from "../../../../../ai-stream/stream/hooks/store";
import type { ChatMessage } from "../../../../db";
import { ChatMessageRole, ThreadStreamingState } from "../../../../enum";
import {
  addErrorMessageToChat,
  discardOptimisticTurn,
  getCachedMessages,
  isAiReplyActive,
  removeMessage,
  upsertMessage,
} from "./update-messages";

function makeMessage(params: {
  id: string;
  threadId: string;
  role: ChatMessage["role"];
  parentId: string | null;
  createdAt: Date;
  isOptimistic?: boolean;
  isTranscribing?: boolean;
}): ChatMessage {
  return {
    id: params.id,
    threadId: params.threadId,
    role: params.role,
    content: params.role === ChatMessageRole.USER ? "user prompt" : "",
    parentId: params.parentId,
    sequenceId: null,
    authorId: null,
    authorName: null,
    isAI: params.role !== ChatMessageRole.USER,
    model: null,
    skill: null,
    errorType: null,
    errorMessage: null,
    errorCode: null,
    metadata: params.isOptimistic
      ? { isStreaming: true, isOptimistic: true }
      : params.isTranscribing
        ? { isTranscribing: true }
        : {},
    upvotes: 0,
    downvotes: 0,
    createdAt: params.createdAt,
    updatedAt: params.createdAt,
  };
}

describe("removeMessage", () => {
  it("does not invent an empty thread when the list is not loaded (prod vk3lhr2fZ5oiMnnO)", () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const threadId = crypto.randomUUID();
    const messageId = crypto.randomUUID();
    const cachedLists = (): number =>
      queryClient
        .getQueryCache()
        .getAll()
        .filter(
          (query) =>
            JSON.stringify(query.queryKey).includes(threadId) &&
            query.state.data !== undefined,
        ).length;

    removeMessage(threadId, DefaultFolderId.PRIVATE, logger, messageId);
    expect(cachedLists()).toBe(0);

    upsertMessage(
      threadId,
      DefaultFolderId.PRIVATE,
      logger,
      makeMessage({
        id: messageId,
        threadId,
        role: ChatMessageRole.USER,
        parentId: null,
        createdAt: new Date("2026-12-23T00:48:00.000Z"),
      }),
    );
    expect(cachedLists()).toBe(1);
    removeMessage(threadId, DefaultFolderId.PRIVATE, logger, messageId);
    expect(
      getCachedMessages(threadId, DefaultFolderId.PRIVATE, logger),
    ).toEqual([]);
  });
});

describe("discardOptimisticTurn", () => {
  it("drops the unsent user message even when the optimistic assistant placeholder has a newer timestamp", () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const threadId = crypto.randomUUID();
    const committedToolId = crypto.randomUUID();
    const unsentUserId = crypto.randomUUID();
    const optimisticAssistantId = crypto.randomUUID();

    upsertMessage(
      threadId,
      DefaultFolderId.PRIVATE,
      logger,
      makeMessage({
        id: committedToolId,
        threadId,
        role: ChatMessageRole.TOOL,
        parentId: null,
        createdAt: new Date("2026-12-05T23:31:43.736Z"),
      }),
    );
    upsertMessage(
      threadId,
      DefaultFolderId.PRIVATE,
      logger,
      makeMessage({
        id: unsentUserId,
        threadId,
        role: ChatMessageRole.USER,
        parentId: committedToolId,
        createdAt: new Date("2026-12-05T23:35:06.100Z"),
      }),
    );
    upsertMessage(
      threadId,
      DefaultFolderId.PRIVATE,
      logger,
      makeMessage({
        id: optimisticAssistantId,
        threadId,
        role: ChatMessageRole.ASSISTANT,
        parentId: unsentUserId,
        createdAt: new Date("2026-12-05T23:35:06.105Z"),
        isOptimistic: true,
      }),
    );

    discardOptimisticTurn(threadId, DefaultFolderId.PRIVATE, logger);

    const remaining = getCachedMessages(
      threadId,
      DefaultFolderId.PRIVATE,
      logger,
    );
    expect(remaining.map((m) => m.id)).toEqual([committedToolId]);
    expect(
      resolveSendParentId({
        threadMessages: remaining,
        explicitParentId: null,
        leafMessageId: unsentUserId,
      }),
    ).toBe(committedToolId);
  });

  it("removes the targeted unsent userMessageId without removing an earlier committed user message", () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const threadId = crypto.randomUUID();
    const committedUserId = crypto.randomUUID();
    const unsentUserId = crypto.randomUUID();
    const optimisticAssistantId = crypto.randomUUID();

    upsertMessage(
      threadId,
      DefaultFolderId.PRIVATE,
      logger,
      makeMessage({
        id: committedUserId,
        threadId,
        role: ChatMessageRole.USER,
        parentId: null,
        createdAt: new Date("2026-12-05T23:31:20.000Z"),
      }),
    );
    upsertMessage(
      threadId,
      DefaultFolderId.PRIVATE,
      logger,
      makeMessage({
        id: unsentUserId,
        threadId,
        role: ChatMessageRole.USER,
        parentId: committedUserId,
        createdAt: new Date("2026-12-05T23:35:06.100Z"),
      }),
    );
    upsertMessage(
      threadId,
      DefaultFolderId.PRIVATE,
      logger,
      makeMessage({
        id: optimisticAssistantId,
        threadId,
        role: ChatMessageRole.ASSISTANT,
        parentId: unsentUserId,
        createdAt: new Date("2026-12-05T23:35:06.105Z"),
        isOptimistic: true,
      }),
    );

    discardOptimisticTurn(
      threadId,
      DefaultFolderId.PRIVATE,
      logger,
      unsentUserId,
    );

    expect(
      getCachedMessages(threadId, DefaultFolderId.PRIVATE, logger).map(
        (m) => m.id,
      ),
    ).toEqual([committedUserId]);

    // A second discard targeting an already-absent id leaves committed rows alone.
    discardOptimisticTurn(
      threadId,
      DefaultFolderId.PRIVATE,
      logger,
      unsentUserId,
    );
    expect(
      getCachedMessages(threadId, DefaultFolderId.PRIVATE, logger).map(
        (m) => m.id,
      ),
    ).toEqual([committedUserId]);
  });
});

describe("addErrorMessageToChat", () => {
  /**
   * Call-mode thread 2f316757 (Atlas 2026-12-09): a voice clip's STT failed
   * in setup. The server's ERROR card (parent = the previous user turn)
   * arrived over WS before the HTTP 500, so the leaf was already that error
   * and the old patch-in-place path left the "transcribing" bubble and the
   * "thinking" placeholder beside it: a 1/2 - 2/2 branch per failure.
   */
  function seedFailedVoiceSend(): {
    logger: ReturnType<typeof createEndpointLogger>;
    threadId: string;
    previousUserId: string;
    unsentVoiceId: string;
    serverErrorId: string;
  } {
    const logger = createEndpointLogger(false, defaultLocale);
    const threadId = crypto.randomUUID();
    const previousUserId = crypto.randomUUID();
    const unsentVoiceId = crypto.randomUUID();
    const serverErrorId = crypto.randomUUID();
    const add = (message: ChatMessage): void =>
      upsertMessage(threadId, DefaultFolderId.PRIVATE, logger, message);
    add(
      makeMessage({
        id: previousUserId,
        threadId,
        role: ChatMessageRole.USER,
        parentId: null,
        createdAt: new Date("2026-12-09T21:41:51.600Z"),
      }),
    );
    add(
      makeMessage({
        id: unsentVoiceId,
        threadId,
        role: ChatMessageRole.USER,
        parentId: previousUserId,
        createdAt: new Date("2026-12-09T21:41:57.000Z"),
        isTranscribing: true,
      }),
    );
    add(
      makeMessage({
        id: crypto.randomUUID(),
        threadId,
        role: ChatMessageRole.ASSISTANT,
        parentId: unsentVoiceId,
        createdAt: new Date("2026-12-09T21:41:57.001Z"),
        isOptimistic: true,
      }),
    );
    add({
      ...makeMessage({
        id: serverErrorId,
        threadId,
        role: ChatMessageRole.ERROR,
        parentId: previousUserId,
        createdAt: new Date("2026-12-09T21:41:59.617Z"),
      }),
      errorType: "500",
    });
    return { logger, threadId, previousUserId, unsentVoiceId, serverErrorId };
  }

  it("reverts the failed voice send when the server error card is already the leaf", () => {
    const { logger, threadId, previousUserId, serverErrorId } =
      seedFailedVoiceSend();

    const id = addErrorMessageToChat(
      threadId,
      DefaultFolderId.PRIVATE,
      "failed",
      "HTTP_ERROR",
      null,
      null,
      logger,
    );

    expect(id).toBe(serverErrorId);
    const messages = getCachedMessages(threadId, DefaultFolderId.PRIVATE, logger);
    expect(messages.map((m) => m.id).toSorted()).toEqual(
      [previousUserId, serverErrorId].toSorted(),
    );
    // One child per parent: linear, no branch switcher.
    expect(messages.filter((m) => m.parentId === previousUserId)).toHaveLength(
      1,
    );
  });

  it("removes exactly the named failed user message and keeps another pending clip", () => {
    const { logger, threadId, previousUserId, unsentVoiceId } =
      seedFailedVoiceSend();
    const laterClipId = crypto.randomUUID();
    upsertMessage(
      threadId,
      DefaultFolderId.PRIVATE,
      logger,
      makeMessage({
        id: laterClipId,
        threadId,
        role: ChatMessageRole.USER,
        parentId: previousUserId,
        createdAt: new Date("2026-12-09T21:42:00.000Z"),
        isTranscribing: true,
      }),
    );

    addErrorMessageToChat(
      threadId,
      DefaultFolderId.PRIVATE,
      "failed",
      "HTTP_ERROR",
      null,
      null,
      logger,
      undefined,
      unsentVoiceId,
    );

    const ids = getCachedMessages(threadId, DefaultFolderId.PRIVATE, logger).map(
      (m) => m.id,
    );
    expect(ids).not.toContain(unsentVoiceId);
    expect(ids).toContain(laterClipId);
  });

  it("keeps the failed incognito user message and hangs a local error card off it on transport loss (T-170)", () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const threadId = crypto.randomUUID();
    const priorAssistantId = crypto.randomUUID();
    const failedUserId = crypto.randomUUID();
    const optimisticAssistantId = crypto.randomUUID();

    upsertMessage(
      threadId,
      DefaultFolderId.INCOGNITO,
      logger,
      makeMessage({
        id: priorAssistantId,
        threadId,
        role: ChatMessageRole.ASSISTANT,
        parentId: null,
        createdAt: new Date("2026-12-20T12:20:00.000Z"),
      }),
    );
    upsertMessage(
      threadId,
      DefaultFolderId.INCOGNITO,
      logger,
      makeMessage({
        id: failedUserId,
        threadId,
        role: ChatMessageRole.USER,
        parentId: priorAssistantId,
        createdAt: new Date("2026-12-20T12:23:11.000Z"),
      }),
    );
    upsertMessage(
      threadId,
      DefaultFolderId.INCOGNITO,
      logger,
      makeMessage({
        id: optimisticAssistantId,
        threadId,
        role: ChatMessageRole.ASSISTANT,
        parentId: failedUserId,
        createdAt: new Date("2026-12-20T12:23:11.001Z"),
        isOptimistic: true,
      }),
    );

    const errorId = addErrorMessageToChat(
      threadId,
      DefaultFolderId.INCOGNITO,
      "Your connection dropped. Check it and try again.",
      "HTTP_ERROR",
      null,
      null,
      logger,
      {
        key: "errorTypes.internal_error",
        status: 500,
        requestId: "78239efc-3b99-451b-af98-4e2ef7d4405c",
        reportedByTransport: true,
      },
      failedUserId,
    );

    const messages = getCachedMessages(
      threadId,
      DefaultFolderId.INCOGNITO,
      logger,
    );
    const ids = messages.map((m) => m.id);
    expect(ids).toContain(failedUserId);
    expect(ids).not.toContain(optimisticAssistantId);
    const errorMsg = messages.find((m) => m.id === errorId);
    expect(errorMsg?.role).toBe(ChatMessageRole.ERROR);
    expect(errorMsg?.parentId).toBe(failedUserId);
    expect(errorMsg?.metadata?.isLocalOnly).toBe(true);
  });

  it("keeps the failed incognito user message and retryable error card when a send never left the client (offline / no reportedByTransport)", () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const threadId = crypto.randomUUID();
    const failedUserId = crypto.randomUUID();
    const optimisticAssistantId = crypto.randomUUID();

    upsertMessage(
      threadId,
      DefaultFolderId.INCOGNITO,
      logger,
      makeMessage({
        id: failedUserId,
        threadId,
        role: ChatMessageRole.USER,
        parentId: null,
        createdAt: new Date("2026-12-20T00:24:00.000Z"),
      }),
    );
    upsertMessage(
      threadId,
      DefaultFolderId.INCOGNITO,
      logger,
      makeMessage({
        id: optimisticAssistantId,
        threadId,
        role: ChatMessageRole.ASSISTANT,
        parentId: failedUserId,
        createdAt: new Date("2026-12-20T00:24:00.001Z"),
        isOptimistic: true,
      }),
    );

    const errorId = addErrorMessageToChat(
      threadId,
      DefaultFolderId.INCOGNITO,
      "Your connection dropped. Check it and try again.",
      "HTTP_ERROR",
      null,
      null,
      logger,
      {
        key: "errorTypes.network_error",
        status: 500,
      },
      failedUserId,
    );

    const messages = getCachedMessages(
      threadId,
      DefaultFolderId.INCOGNITO,
      logger,
    );
    expect(messages.some((m) => m.id === failedUserId)).toBe(true);
    expect(messages.some((m) => m.id === optimisticAssistantId)).toBe(false);
    const errorMsg = messages.find((m) => m.id === errorId);
    expect(errorMsg?.role).toBe(ChatMessageRole.ERROR);
    expect(errorMsg?.parentId).toBe(failedUserId);
    expect(errorMsg?.metadata?.isLocalOnly).toBe(true);
  });
});

describe("AI reply keeps a stale tab from reloading", () => {
  it("is busy while a send waits, an incognito stream runs or a cached thread streams", () => {
    const key = ["stale-tab-busy-test"];
    try {
      expect(isAiReplyActive()).toBe(false);
      useAIStreamStore.getState().setPending("t-busy", true);
      expect(isAiReplyActive()).toBe(true);
      expect(pageBusyReasons()).toContain("ai-stream");
      useAIStreamStore.getState().setPending("t-busy", false);
      queryClient.setQueryData(key, {
        success: true,
        data: { streamingState: ThreadStreamingState.STREAMING, messages: [] },
      });
      expect(isAiReplyActive()).toBe(true);
      queryClient.setQueryData(key, {
        success: true,
        data: { streamingState: ThreadStreamingState.IDLE, messages: [] },
      });
      expect(isAiReplyActive()).toBe(false);
    } finally {
      useAIStreamStore.getState().setPending("t-busy", false);
      queryClient.removeQueries({ queryKey: key });
    }
  });
});
