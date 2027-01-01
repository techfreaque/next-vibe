import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import type { StoredItem } from "next-vibe/ui/lib/storage";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  failInline,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import * as realtime from "next-vibe/realtime/client/client";
import { buildUserWsChannel } from "next-vibe/realtime/core/channel";
import { markNetworkReachable } from "next-vibe/unified-ui/hooks/network-reachable";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { z } from "zod";

import { useAIStreamStore } from "../../../../../ai-stream/stream/hooks/store";
import type { ChatMessage } from "../../../../db";
import { ChatMessageRole, ThreadStreamingState } from "../../../../enum";
import threadsDefinition from "../../../definition";

const stored = new Map<string, string>();
void mock.module("next-vibe/ui/lib/dom", () => ({
  getVisibilityState: (): DocumentVisibilityState => "visible",
  addDocumentListener: (): (() => void) => (): void => undefined,
  addWindowListener: (): (() => void) => (): void => undefined,
}));
void mock.module("next-vibe/ui/lib/storage", () => ({
  largeStorage: {
    async readItem(key: string): Promise<StoredItem> {
      return { readable: true, value: stored.get(key) ?? null };
    },
    async getItem(key: string): Promise<string | null> {
      return stored.get(key) ?? null;
    },
    async setItem(key: string, value: string): Promise<void> {
      stored.set(key, value);
    },
    async removeItem(key: string): Promise<void> {
      stored.delete(key);
    },
  },
}));

let getMessagesForThread: typeof import("../../../../incognito/storage").getMessagesForThread;
let getCachedMessages: typeof import("./update-messages").getCachedMessages;
let upsertMessage: typeof import("./update-messages").upsertMessage;
let recoverIncognitoThreadDelivery: typeof import("./use-incognito-replay-recovery").recoverIncognitoThreadDelivery;
let watchIncognitoDeliveryCompletion: typeof import("./use-incognito-replay-recovery").watchIncognitoDeliveryCompletion;

beforeAll(async () => {
  ({ getMessagesForThread } = await import("../../../../incognito/storage"));
  ({ getCachedMessages, upsertMessage } = await import("./update-messages"));
  ({ recoverIncognitoThreadDelivery, watchIncognitoDeliveryCompletion } =
    await import("./use-incognito-replay-recovery"));
});

const guestUser: JwtPayloadType = {
  isPublic: true,
  leadId: "lead-incognito-recovery",
  roles: [],
};

function makeAssistantMessage(
  threadId: string,
  parentId: string,
  content: string,
): ChatMessage {
  const now = new Date("2026-12-20T12:30:00.000Z");
  return {
    id: crypto.randomUUID(),
    threadId,
    role: ChatMessageRole.ASSISTANT,
    content,
    parentId,
    sequenceId: null,
    authorId: null,
    authorName: null,
    isAI: true,
    model: null,
    skill: null,
    errorType: null,
    errorMessage: null,
    errorCode: null,
    metadata: { isStreaming: false, finishReason: "stop" },
    upvotes: 0,
    downvotes: 0,
    createdAt: now,
    updatedAt: now,
  };
}

describe("recoverIncognitoThreadDelivery (T-170 client recovery)", () => {
  const logger = createEndpointLogger(false, defaultLocale);
  let fetchSpy: ReturnType<typeof spyOn> | undefined;
  let mutateSpy: ReturnType<typeof spyOn> | undefined;
  const hadWindow = "window" in globalThis;

  beforeEach(() => {
    stored.clear();
    if (!hadWindow) {
      Object.defineProperty(globalThis, "window", {
        configurable: true,
        writable: true,
        value: globalThis,
      });
    }
  });

  afterEach(() => {
    fetchSpy?.mockRestore();
    mutateSpy?.mockRestore();
    if (!hadWindow) {
      Reflect.deleteProperty(globalThis, "window");
    }
  });

  it("restores a finished incognito reply into cache and localStorage and ACKs the server delivery", async () => {
    const threadId = crypto.randomUUID();
    const userMessageId = crypto.randomUUID();
    const optimisticId = crypto.randomUUID();
    const deliveryId = crypto.randomUUID();
    const deliveredAssistant = makeAssistantMessage(
      threadId,
      userMessageId,
      "Recovered reply after >120 s disconnect",
    );

    // Seed cache with user message + optimistic placeholder + active stream flag.
    upsertMessage(threadId, DefaultFolderId.INCOGNITO, logger, {
      ...makeAssistantMessage(threadId, userMessageId, "User prompt"),
      id: userMessageId,
      role: ChatMessageRole.USER,
      parentId: null,
      isAI: false,
      metadata: null,
    });
    upsertMessage(threadId, DefaultFolderId.INCOGNITO, logger, {
      ...makeAssistantMessage(threadId, userMessageId, ""),
      id: optimisticId,
      metadata: { isOptimistic: true },
    });
    useAIStreamStore.getState().addIncognitoStream(threadId);

    fetchSpy = spyOn(apiClient, "fetch").mockResolvedValue(
      success({
        deliveryId,
        streamingState: ThreadStreamingState.IDLE,
        messages: [deliveredAssistant],
      }),
    );
    const ackCalls: Array<Record<string, string | undefined>> = [];
    const ackPayloadSchema = z.object({
      threadId: z.string().optional(),
      deliveryId: z.string().optional(),
    });
    mutateSpy = spyOn(apiClient, "mutate").mockImplementation(
      async (_endpoint, _log, _usr, data) => {
        const parsed = ackPayloadSchema.safeParse(data);
        if (parsed.success) {
          ackCalls.push({
            threadId: parsed.data.threadId,
            deliveryId: parsed.data.deliveryId,
          });
        }
        return success({ acknowledged: true });
      },
    );

    const recovered = await recoverIncognitoThreadDelivery({
      threadId,
      user: guestUser,
      logger,
      locale: defaultLocale,
      fromReplayGap: true,
    });

    expect(recovered).toBe(true);

    // Assistant reply is in the query cache and optimistic placeholder is gone.
    const cached = getCachedMessages(
      threadId,
      DefaultFolderId.INCOGNITO,
      logger,
    );
    expect(cached.some((m) => m.id === deliveredAssistant.id)).toBe(true);
    expect(cached.find((m) => m.id === deliveredAssistant.id)?.content).toBe(
      "Recovered reply after >120 s disconnect",
    );
    expect(cached.some((m) => m.id === optimisticId)).toBe(false);

    // Assistant reply is persisted in incognito storage.
    const persisted = await getMessagesForThread(threadId, logger);
    expect(persisted.some((m) => m.id === deliveredAssistant.id)).toBe(true);

    // Local stream tracking cleared and server ACK sent with matching deliveryId.
    expect(useAIStreamStore.getState().incognitoStreams.has(threadId)).toBe(
      false,
    );
    expect(ackCalls).toEqual([{ threadId, deliveryId }]);
  });

  it("recovers a new thread from the list completion when its own events are missing", async () => {
    const threadId = crypto.randomUUID();
    const deliveryId = crypto.randomUUID();
    const assistant = makeAssistantMessage(
      threadId,
      crypto.randomUUID(),
      "Reply from a turn without its own live events",
    );
    const settled = Promise.withResolvers<void>();
    fetchSpy = spyOn(apiClient, "fetch")
      .mockResolvedValueOnce(
        success({
          deliveryId,
          streamingState: ThreadStreamingState.STREAMING,
          messages: [],
        }),
      )
      .mockResolvedValueOnce(
        success({
          deliveryId,
          streamingState: ThreadStreamingState.IDLE,
          messages: [assistant],
        }),
      );
    mutateSpy = spyOn(apiClient, "mutate").mockImplementation(async () => {
      settled.resolve();
      return success({ acknowledged: true });
    });
    const subscribe = spyOn(realtime, "subscribeToChannel").mockReturnValue(
      () => undefined,
    );
    const ownerId = "fixture-account";
    const user: JwtPayloadType = {
      isPublic: false,
      id: ownerId,
      leadId: "fixture-lead",
      roles: [],
    };
    let activeThreadId: string | null = null;
    const unsubscribe = watchIncognitoDeliveryCompletion(
      user,
      logger,
      defaultLocale,
      () => activeThreadId,
    );
    try {
      const [channel, , deliver] = subscribe.mock.calls[0] ?? [];
      expect(channel).toBe(
        buildUserWsChannel<CreateApiEndpointAny>(
          threadsDefinition.GET,
          ownerId,
          {},
          { rootFolderId: DefaultFolderId.INCOGNITO, subFolderId: null },
          logger,
        ),
      );
      deliver?.({
        eventName: "stream-finished",
        responseData: { threads: [{ id: threadId }] },
      });
      expect(fetchSpy).not.toHaveBeenCalled();

      activeThreadId = threadId;
      useAIStreamStore.getState().addIncognitoStream(threadId);
      await recoverIncognitoThreadDelivery({
        threadId,
        user,
        logger,
        locale: defaultLocale,
        fromReplayGap: false,
      });
      expect(mutateSpy).not.toHaveBeenCalled();

      deliver?.({
        eventName: "stream-finished",
        responseData: { threads: [{ id: threadId }] },
      });
      await settled.promise;
      expect(mutateSpy).toHaveBeenCalledTimes(1);
      expect(
        getCachedMessages(threadId, DefaultFolderId.INCOGNITO, logger),
      ).toContainEqual(assistant);
      expect(useAIStreamStore.getState().incognitoStreams.has(threadId)).toBe(
        false,
      );
    } finally {
      unsubscribe?.();
      subscribe.mockRestore();
      useAIStreamStore.getState().removeIncognitoStream(threadId);
    }
  });

  it("loads the saved reply when another tab already acknowledged it", async () => {
    const threadId = crypto.randomUUID();
    const assistant = makeAssistantMessage(
      threadId,
      crypto.randomUUID(),
      "Reply already saved by another tab",
    );
    const { saveMessage } = await import("../../../../incognito/storage");
    await saveMessage(assistant, logger);
    fetchSpy = spyOn(apiClient, "fetch").mockResolvedValue(
      success({ deliveryId: null, streamingState: null, messages: [] }),
    );
    mutateSpy = spyOn(apiClient, "mutate");
    await recoverIncognitoThreadDelivery({
      threadId,
      user: guestUser,
      logger,
      locale: defaultLocale,
      fromReplayGap: false,
      finishedOnServer: true,
    });
    expect(
      getCachedMessages(threadId, DefaultFolderId.INCOGNITO, logger),
    ).toContainEqual(assistant);
    expect(mutateSpy).not.toHaveBeenCalled();
  });

  it("keeps local stream active and does not ACK when the recovered delivery is still streaming", async () => {
    const threadId = crypto.randomUUID();
    const userMessageId = crypto.randomUUID();
    const deliveryId = crypto.randomUUID();
    const partialAssistant = makeAssistantMessage(
      threadId,
      userMessageId,
      "Partial reply while still running",
    );

    useAIStreamStore.getState().addIncognitoStream(threadId);
    fetchSpy = spyOn(apiClient, "fetch").mockResolvedValue(
      success({
        deliveryId,
        streamingState: ThreadStreamingState.STREAMING,
        messages: [partialAssistant],
      }),
    );
    mutateSpy = spyOn(apiClient, "mutate").mockResolvedValue(
      success({ acknowledged: true }),
    );

    const recovered = await recoverIncognitoThreadDelivery({
      threadId,
      user: guestUser,
      logger,
      locale: defaultLocale,
      fromReplayGap: true,
    });

    expect(recovered).toBe(true);
    expect(useAIStreamStore.getState().incognitoStreams.has(threadId)).toBe(
      true,
    );
    expect(mutateSpy).not.toHaveBeenCalled();
    useAIStreamStore.getState().removeIncognitoStream(threadId);
  });

  it("keeps the active run when the replay-gap mailbox read fails", async () => {
    const threadId = crypto.randomUUID();
    useAIStreamStore.getState().addIncognitoStream(threadId);
    fetchSpy = spyOn(apiClient, "fetch").mockResolvedValue(
      failInline({
        message: "Failed to fetch",
        errorType: ErrorResponseTypes.HTTP_ERROR,
      }),
    );
    mutateSpy = spyOn(apiClient, "mutate");

    try {
      const recovered = await recoverIncognitoThreadDelivery({
        threadId,
        user: guestUser,
        logger,
        locale: defaultLocale,
        fromReplayGap: true,
      });

      expect(recovered).toBe(false);
      expect(useAIStreamStore.getState().incognitoStreams.has(threadId)).toBe(
        true,
      );
      expect(mutateSpy).not.toHaveBeenCalled();
    } finally {
      useAIStreamStore.getState().removeIncognitoStream(threadId);
    }
  });

  it("reads a mailbox the network lost again when another request gets an answer, twice at most", async () => {
    const threadId = crypto.randomUUID();
    fetchSpy = spyOn(apiClient, "fetch").mockResolvedValue({
      ...failInline({
        message: "Failed to fetch",
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      }),
      noHttpResponse: true as const,
    });
    await recoverIncognitoThreadDelivery({
      threadId,
      user: guestUser,
      logger,
      locale: defaultLocale,
      fromReplayGap: false,
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    for (const reads of [2, 3, 3]) {
      markNetworkReachable();
      await Bun.sleep(5);
      expect(fetchSpy).toHaveBeenCalledTimes(reads);
    }
  });

  it("replaces a held incognito mailbox read when a fresh snapshot is required", async () => {
    const threadId = crypto.randomUUID();
    const deliveryId = crypto.randomUUID();
    const assistant = makeAssistantMessage(
      threadId,
      crypto.randomUUID(),
      "Reply buffered while the tab was away",
    );
    const started = Promise.withResolvers<void>();
    const abandoned = Promise.withResolvers<ReturnType<typeof failInline>>();
    const aborted = failInline({
      message: "Read cancelled",
      errorType: ErrorResponseTypes.HTTP_ERROR,
    });
    let firstSignal: AbortSignal | undefined;
    fetchSpy = spyOn(apiClient, "fetch")
      .mockImplementationOnce(
        (_endpoint, _logger, _user, _data, _path, _locale, options) => {
          firstSignal = options?.signal;
          const stop = (): void => abandoned.resolve(aborted);
          firstSignal?.addEventListener("abort", stop, { once: true });
          started.resolve();
          return abandoned.promise;
        },
      )
      .mockResolvedValue(
        success({
          deliveryId,
          streamingState: ThreadStreamingState.IDLE,
          messages: [assistant],
        }),
      );
    mutateSpy = spyOn(apiClient, "mutate").mockResolvedValue(
      success({ acknowledged: true }),
    );
    const params = {
      threadId,
      user: guestUser,
      logger,
      locale: defaultLocale,
      fromReplayGap: false,
    };
    const pending = recoverIncognitoThreadDelivery(params);
    await started.promise;
    const fresh = recoverIncognitoThreadDelivery({
      ...params,
      freshReadRequired: true,
    });
    const joined = recoverIncognitoThreadDelivery({
      ...params,
      freshReadRequired: true,
    });
    try {
      expect(firstSignal?.aborted).toBe(true);
      expect(await Promise.all([pending, fresh, joined])).toEqual([
        false,
        true,
        true,
      ]);
      expect(fetchSpy).toHaveBeenCalledTimes(2);
      expect(mutateSpy).toHaveBeenCalledTimes(1);
      expect(
        (await getMessagesForThread(threadId, logger)).map((item) => item.id),
      ).toContain(assistant.id);
    } finally {
      abandoned.resolve(aborted);
      await Promise.all([pending, fresh, joined]);
    }
  });

  it("rechecks the mailbox when an in-flight foreground read predates a replay gap", async () => {
    const threadId = crypto.randomUUID();
    useAIStreamStore.getState().addIncognitoStream(threadId);
    const empty = success({
      deliveryId: null,
      streamingState: null,
      messages: [],
    });
    const delivery = Promise.withResolvers<typeof empty>();
    fetchSpy = spyOn(apiClient, "fetch")
      .mockReturnValueOnce(delivery.promise)
      .mockResolvedValue(empty);
    const params = { threadId, user: guestUser, logger, locale: defaultLocale };

    try {
      const foreground = recoverIncognitoThreadDelivery({
        ...params,
        fromReplayGap: false,
      });
      const resync = recoverIncognitoThreadDelivery({
        ...params,
        fromReplayGap: true,
      });
      delivery.resolve(empty);
      await Promise.all([foreground, resync]);

      expect(fetchSpy).toHaveBeenCalledTimes(2);
      expect(useAIStreamStore.getState().incognitoStreams.has(threadId)).toBe(
        false,
      );
    } finally {
      useAIStreamStore.getState().removeIncognitoStream(threadId);
    }
  });
});
