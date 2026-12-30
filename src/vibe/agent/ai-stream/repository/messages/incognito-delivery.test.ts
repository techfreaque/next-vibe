import { beforeEach, describe, expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { AnyEndpointEventEnvelope } from "next-vibe/realtime/core/structured-events";
import {
  DEFAULT_REPLAY_LIMITS,
  MemoryReplayBuffer,
} from "next-vibe/realtime/server/replay-buffer";

import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import { ChatModelId } from "../../models";
import { CHAT_RUN_LEASE_MS } from "../../stale-runs/constants";
import { StreamErrorType } from "../run-state/constants";
import { scopedTranslation as resumeTranslation } from "../../resume/i18n";
import { AiStreamResumeRepository } from "../../resume/repository";
import {
  acknowledgeIncognitoDelivery,
  IncognitoTurnDeliveryCollector,
  readIncognitoDelivery,
  resetIncognitoDeliveryStoreForTest,
} from "./incognito-delivery";
import {
  createMemoryDeliveryStore,
  type IncognitoDeliveryStore,
} from "./incognito-delivery-store";

function makeEnvelope(
  channel: string,
  eventName: string,
  responseData: AnyEndpointEventEnvelope["responseData"],
): AnyEndpointEventEnvelope {
  return {
    endpointPath: ["vibe", "agent", "chat", "threads", "[threadId]", "messages"],
    endpointMethod: "GET",
    eventName,
    responseData,
    requestData: undefined,
    urlPathParams: {},
    payload: undefined,
    channel,
  };
}

const ownerGuest: JwtPayloadType = {
  isPublic: true,
  leadId: "lead-owner-170",
  roles: [],
};

const otherGuest: JwtPayloadType = {
  isPublic: true,
  leadId: "lead-other-999",
  roles: [],
};

const ownerAccount: JwtPayloadType = {
  isPublic: false,
  id: "user-owner-170",
  leadId: "lead-account-170",
  roles: [],
};

describe("IncognitoTurnDeliveryCollector & AiStreamResumeRepository (T-170)", () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = resumeTranslation.scopedT(defaultLocale);

  beforeEach(() => {
    resetIncognitoDeliveryStoreForTest(createMemoryDeliveryStore());
  });

  it("returns an expired turn with a stable retryable error even before its first token", async () => {
    const threadId = crypto.randomUUID();
    const questionId = crypto.randomUUID();
    const memoryStore = createMemoryDeliveryStore();
    const saved = Promise.withResolvers<void>();
    const store: IncognitoDeliveryStore = {
      ...memoryStore,
      write: async (key, value, ttlMs) => {
        const written = await memoryStore.write(key, value, ttlMs);
        saved.resolve();
        return written;
      },
    };
    resetIncognitoDeliveryStoreForTest(store);
    const collector = new IncognitoTurnDeliveryCollector(ownerGuest, threadId, store);
    collector.start(questionId);
    await saved.promise;
    const read = () => AiStreamResumeRepository.getPendingDelivery(
      { threadId }, ownerGuest, t, logger, defaultLocale,
    );
    const running = await read();
    expect(running).toMatchObject({
      success: true,
      data: { streamingState: ThreadStreamingState.STREAMING, messages: [] },
    });
    const pending = await readIncognitoDelivery(ownerGuest, threadId, store);
    const deliveryId = pending?.deliveryId;
    expect(deliveryId).toBeDefined();
    await expect(
      acknowledgeIncognitoDelivery(ownerGuest, threadId, deliveryId, store),
    ).resolves.toBe(false);
    const future = Date.now() + CHAT_RUN_LEASE_MS + 1_000;
    const clock = spyOn(Date, "now").mockReturnValue(future);
    try {
      const first = await read();
      expect(first).toMatchObject({
        success: true,
        data: {
          streamingState: ThreadStreamingState.IDLE,
          messages: [expect.objectContaining({
            parentId: questionId,
            errorType: StreamErrorType.STREAM_OWNER_LOST,
          })],
        },
      });
      expect(await read()).toEqual(first);
      await expect(
        acknowledgeIncognitoDelivery(ownerGuest, threadId, deliveryId, store),
      ).resolves.toBe(true);
    } finally {
      clock.mockRestore();
      await collector.finish(ThreadStreamingState.IDLE);
    }
  });

  it("coalesces checkpoints even when the mailbox keeps up with the stream", async () => {
    const threadId = crypto.randomUUID();
    const id = crypto.randomUUID();
    const channel = "user/lead-owner-170/ws-messages";
    const memoryStore = createMemoryDeliveryStore();
    const checkpoint = Promise.withResolvers<void>();
    let writes = 0;
    const collector = new IncognitoTurnDeliveryCollector(ownerGuest, threadId, {
      ...memoryStore,
      write: async (key, value, ttlMs) => {
        const written = await memoryStore.write(key, value, ttlMs);
        if (++writes === 2) {
          checkpoint.resolve();
        }
        return written;
      },
    });
    collector.observePublish(
      "message-created",
      makeEnvelope(channel, "message-created", {
        messages: [{ id, threadId, role: ChatMessageRole.ASSISTANT }],
      }),
    );
    await Bun.sleep(0);
    expect(writes).toBe(1);
    for (let count = 1; count <= 12; count++) {
      collector.observePublish(
        "tokens-updated",
        makeEnvelope(channel, "tokens-updated", {
          messages: [{ id, metadata: { completionTokens: count } }],
        }),
      );
      await Bun.sleep(0);
    }

    await checkpoint.promise;
    const streaming = await readIncognitoDelivery(ownerGuest, threadId, memoryStore);
    expect(writes).toBe(2);
    expect(streaming).toMatchObject({
      streamingState: ThreadStreamingState.STREAMING,
      messages: [{ id, metadata: { completionTokens: 12 } }],
    });
    collector.observePublish(
      "content-done",
      makeEnvelope(channel, "content-done", {
        messages: [{ id, content: "Complete" }],
      }),
    );
    await collector.finish(ThreadStreamingState.IDLE);
    const finished = await readIncognitoDelivery(ownerGuest, threadId, memoryStore);
    expect(writes).toBe(3);
    expect(finished).toMatchObject({
      streamingState: ThreadStreamingState.IDLE,
      messages: [{ id, content: "Complete" }],
    });
  });

  it("writes the latest complete reply when token updates outpace mailbox IO", async () => {
    const threadId = crypto.randomUUID();
    const messageId = crypto.randomUUID();
    const channel = "user/lead-owner-170/ws-messages";
    const firstWrite = Promise.withResolvers<void>();
    const unblock = Promise.withResolvers<void>();
    const memoryStore = createMemoryDeliveryStore();
    let writes = 0;
    const collector = new IncognitoTurnDeliveryCollector(ownerGuest, threadId, {
      ...memoryStore,
      write: async (key, value, ttlMs) => {
        writes++;
        if (writes === 1) {
          firstWrite.resolve();
          await unblock.promise;
        }
        return memoryStore.write(key, value, ttlMs);
      },
    });
    const publish = (
      event: string,
      messages: AnyEndpointEventEnvelope["responseData"],
    ): void => {
      collector.observePublish(event, makeEnvelope(channel, event, messages));
    };
    publish("message-created", {
      messages: [{
        id: messageId,
        threadId,
        role: ChatMessageRole.ASSISTANT,
        model: ChatModelId.KIMI_K2_5,
        content: "Opening",
        isAI: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }],
    });
    await firstWrite.promise;
    for (let count = 0; count < 100; count++) {
      publish("tokens-updated", {
        messages: [{ id: messageId, metadata: { completionTokens: count } }],
      });
    }
    publish("content-done", {
      messages: [{ id: messageId, content: "Complete", metadata: { completionTokens: 111 } }],
    });
    const completed = collector.finish(ThreadStreamingState.IDLE);
    publish("content-done", {
      messages: [{ id: messageId, content: "Late patch" }],
    });
    expect(writes).toBe(1);
    unblock.resolve();
    await completed;
    resetIncognitoDeliveryStoreForTest(memoryStore);
    const resumed = await AiStreamResumeRepository.getPendingDelivery(
      { threadId },
      ownerGuest,
      t,
      logger,
      defaultLocale,
    );
    expect(writes).toBe(2);
    expect(resumed).toMatchObject({
      success: true,
      data: {
        streamingState: ThreadStreamingState.IDLE,
        messages: [{ id: messageId, content: "Complete", metadata: { completionTokens: 111 } }],
      },
    });
  });

  it("delivers a changed row of the browser's chat whole, in its place", async () => {
    const threadId = crypto.randomUUID();
    const question = crypto.randomUUID();
    const waiting = crypto.randomUUID();
    const now = new Date();
    const row = {
      id: waiting,
      threadId,
      role: ChatMessageRole.TOOL,
      content: null,
      parentId: question,
      sequenceId: null,
      authorId: null,
      authorName: null,
      isAI: true,
      model: ChatModelId.KIMI_K2_5,
      skill: "thea",
      errorType: null,
      errorMessage: null,
      errorCode: null,
      metadata: {
        toolCall: {
          toolCallId: "call-1",
          toolName: "generate_image",
          args: { model: "flux-3-klein" },
          waitingForConfirmation: true,
        },
      },
      upvotes: 0,
      downvotes: 0,
      createdAt: now,
      updatedAt: now,
    };
    const collector = new IncognitoTurnDeliveryCollector(
      ownerGuest,
      threadId,
      undefined,
      [row],
    );
    const confirmed = {
      toolCallId: "call-1",
      toolName: "generate_image",
      args: { model: "flux-3-klein" },
      isConfirmed: true,
      result: { creditCost: 1 },
    };
    collector.observePublish(
      "tool-result",
      makeEnvelope(`thread:${threadId}`, "tool-result", {
        messages: [
          { id: waiting, metadata: { toolCall: confirmed } },
          // No row the browser sent and none this run made.
          { id: crypto.randomUUID(), metadata: { toolCall: confirmed } },
        ],
      }),
    );
    await collector.finish(ThreadStreamingState.IDLE);

    const delivered = await readIncognitoDelivery(ownerGuest, threadId);
    expect(delivered?.messages).toHaveLength(1);
    expect(delivered?.messages[0]).toMatchObject({
      id: waiting,
      role: ChatMessageRole.TOOL,
      parentId: question,
      skill: "thea",
      metadata: { toolCall: { isConfirmed: true, result: { creditCost: 1 } } },
    });
  });

  it("delivers a completed incognito reply after >120 s WS disconnect when the replay buffer evicted it", async () => {
    let nowMs = 1_700_000_000_000;
    const replay = new MemoryReplayBuffer(DEFAULT_REPLAY_LIMITS, () => nowMs);
    const channel = "user/lead-owner-170/ws-messages-t170";
    const threadId = crypto.randomUUID();
    const userMessageId = crypto.randomUUID();
    const assistantMessageId = crypto.randomUUID();

    // Client subscribes before the stream starts and records its initial cursor.
    const initial = replay.prepare(channel, undefined);
    const since = initial.cursor;

    // Server runs a 108 s incognito turn while the client is disconnected.
    const collector = new IncognitoTurnDeliveryCollector(ownerGuest, threadId);

    nowMs += 5_000;
    const createdEnvelope = makeEnvelope(channel, "message-created", {
      streamingState: ThreadStreamingState.STREAMING,
      messages: [
        {
          id: assistantMessageId,
          threadId,
          role: ChatMessageRole.ASSISTANT,
          content: "First chunk",
          parentId: userMessageId,
          sequenceId: null,
          authorId: null,
          authorName: null,
          isAI: true,
          model: ChatModelId.KIMI_K2_5,
          skill: "default",
          errorType: null,
          errorMessage: null,
          errorCode: null,
          metadata: { isStreaming: true },
          upvotes: 0,
          downvotes: 0,
          createdAt: new Date(nowMs),
          updatedAt: new Date(nowMs),
        },
      ],
    });
    replay.append(channel, "message-created", createdEnvelope);
    collector.observePublish("message-created", createdEnvelope);

    // Streaming deltas are ephemeral (ignored by collector, buffered by WS replay).
    for (let i = 0; i < 10; i++) {
      nowMs += 10_000;
      const deltaEnvelope = makeEnvelope(channel, "content-delta", {
        messages: [{ id: assistantMessageId, content: ` chunk-${i}` }],
      });
      replay.append(channel, "content-delta", deltaEnvelope);
      collector.observePublish("content-delta", deltaEnvelope);
    }

    // Turn finishes at ~108 s with final content and token/credit metadata.
    nowMs += 3_000;
    const fullReply =
      "Complete 108-second incognito reply that cost 14.4 credits.";
    const doneEnvelope = makeEnvelope(channel, "content-done", {
      messages: [
        {
          id: assistantMessageId,
          content: fullReply,
          metadata: {
            totalTokens: 2400,
            promptTokens: 600,
            completionTokens: 1800,
            finishReason: "stop",
            isStreaming: false,
          },
        },
      ],
    });
    replay.append(channel, "content-done", doneEnvelope);
    collector.observePublish("content-done", doneEnvelope);

    const tokensEnvelope = makeEnvelope(channel, "tokens-updated", {
      messages: [
        {
          id: assistantMessageId,
          metadata: {
            creditCost: 14.4,
          },
        },
      ],
    });
    replay.append(channel, "tokens-updated", tokensEnvelope);
    collector.observePublish("tokens-updated", tokensEnvelope);

    await collector.finish(ThreadStreamingState.IDLE);
    replay.append(
      channel,
      "stream-finished",
      makeEnvelope(channel, "stream-finished", {
        streamingState: ThreadStreamingState.IDLE,
      }),
    );

    // Client stays disconnected past the 120 s replay window (150 s after finish).
    nowMs += DEFAULT_REPLAY_LIMITS.windowMs + 30_000;

    // WS replay buffer has evicted the events and signals incomplete replay.
    const reconnectReplay = replay.prepare(channel, since);
    expect(reconnectReplay.complete).toBe(false);
    expect(reconnectReplay.events).toHaveLength(0);

    // Owner fetches the resume endpoint: receives the full reply + metadata.
    const resumed = await AiStreamResumeRepository.getPendingDelivery(
      { threadId },
      ownerGuest,
      t,
      logger,
      defaultLocale,
    );
    expect(resumed.success).toBe(true);
    if (!resumed.success) {
      return;
    }
    expect(resumed.data.deliveryId).not.toBeNull();
    expect(resumed.data.streamingState).toBe(ThreadStreamingState.IDLE);
    expect(resumed.data.messages).toHaveLength(1);
    expect(resumed.data.messages[0]?.id).toBe(assistantMessageId);
    expect(resumed.data.messages[0]?.content).toBe(fullReply);
    expect(resumed.data.messages[0]?.metadata?.creditCost).toBe(14.4);
    expect(resumed.data.messages[0]?.metadata?.finishReason).toBe("stop");

    // Another lead cannot read or acknowledge this delivery.
    const foreignRead = await AiStreamResumeRepository.getPendingDelivery(
      { threadId },
      otherGuest,
      t,
      logger,
      defaultLocale,
    );
    expect(foreignRead.success).toBe(true);
    if (foreignRead.success) {
      expect(foreignRead.data.deliveryId).toBeNull();
      expect(foreignRead.data.messages).toHaveLength(0);
    }
    const foreignAck = await AiStreamResumeRepository.acknowledgeDelivery(
      { threadId, deliveryId: resumed.data.deliveryId ?? undefined },
      otherGuest,
      t,
      logger,
    );
    expect(foreignAck.success).toBe(true);
    if (foreignAck.success) {
      expect(foreignAck.data.acknowledged).toBe(false);
    }

    // Owner acknowledges receipt -> mailbox entry is deleted.
    const ack = await AiStreamResumeRepository.acknowledgeDelivery(
      { threadId, deliveryId: resumed.data.deliveryId ?? undefined },
      ownerGuest,
      t,
      logger,
    );
    expect(ack.success).toBe(true);
    if (ack.success) {
      expect(ack.data.acknowledged).toBe(true);
    }

    // Subsequent fetch is empty.
    const afterAck = await AiStreamResumeRepository.getPendingDelivery(
      { threadId },
      ownerGuest,
      t,
      logger,
      defaultLocale,
    );
    expect(afterAck.success).toBe(true);
    if (afterAck.success) {
      expect(afterAck.data.deliveryId).toBeNull();
      expect(afterAck.data.messages).toHaveLength(0);
    }
  });

  it("does not let a stale deliveryId ACK wipe a newer turn or a still-streaming checkpoint", async () => {
    const channel = "user/user-owner-170/ws-messages-t170";
    const threadId = crypto.randomUUID();
    const msg1 = crypto.randomUUID();
    const msg2 = crypto.randomUUID();

    const turn1 = new IncognitoTurnDeliveryCollector(ownerAccount, threadId);
    turn1.observePublish(
      "message-created",
      makeEnvelope(channel, "message-created", {
        messages: [
          {
            id: msg1,
            threadId,
            role: ChatMessageRole.ASSISTANT,
            content: "Turn 1",
          },
        ],
      }),
    );
    await turn1.finish(ThreadStreamingState.IDLE);

    const firstRead = await AiStreamResumeRepository.getPendingDelivery(
      { threadId },
      ownerAccount,
      t,
      logger,
      defaultLocale,
    );
    expect(firstRead.success).toBe(true);
    const staleDeliveryId = firstRead.success
      ? (firstRead.data.deliveryId ?? undefined)
      : undefined;

    // A second turn starts and checkpoints while still streaming.
    const turn2 = new IncognitoTurnDeliveryCollector(ownerAccount, threadId);
    turn2.observePublish(
      "message-created",
      makeEnvelope(channel, "message-created", {
        messages: [
          {
            id: msg2,
            threadId,
            role: ChatMessageRole.ASSISTANT,
            content: "Turn 2 partial",
          },
        ],
      }),
    );
    // Finish turn 2 so both turns are in the unacked mailbox.
    await turn2.finish(ThreadStreamingState.IDLE);

    // Stale ACK from turn 1 must be rejected.
    const staleAck = await AiStreamResumeRepository.acknowledgeDelivery(
      { threadId, deliveryId: staleDeliveryId },
      ownerAccount,
      t,
      logger,
    );
    expect(staleAck.success).toBe(true);
    if (staleAck.success) {
      expect(staleAck.data.acknowledged).toBe(false);
    }

    // Both turns' messages are preserved in order.
    const secondRead = await AiStreamResumeRepository.getPendingDelivery(
      { threadId },
      ownerAccount,
      t,
      logger,
      defaultLocale,
    );
    expect(secondRead.success).toBe(true);
    if (secondRead.success) {
      expect(secondRead.data.messages.map((m) => m.id)).toEqual([msg1, msg2]);
    }
  });

  it("preserves a turn that finishes while the previous delivery is being acknowledged", async () => {
    const threadId = crypto.randomUUID();
    const original = createMemoryDeliveryStore();
    const deleting = Promise.withResolvers<void>();
    const resumeDelete = Promise.withResolvers<void>();
    const store: IncognitoDeliveryStore = {
      ...original,
      deleteIfUnchanged: async (key, observed) => {
        deleting.resolve();
        await resumeDelete.promise;
        return original.deleteIfUnchanged(key, observed);
      },
    };
    const first = new IncognitoTurnDeliveryCollector(ownerGuest, threadId, store);
    await first.finish(ThreadStreamingState.IDLE);
    const previous = await readIncognitoDelivery(ownerGuest, threadId, store);
    const acknowledging = acknowledgeIncognitoDelivery(
      ownerGuest,
      threadId,
      previous?.deliveryId,
      store,
    );
    await deleting.promise;
    const second = new IncognitoTurnDeliveryCollector(ownerGuest, threadId, store);
    await second.finish(ThreadStreamingState.IDLE);
    resumeDelete.resolve();

    await expect(acknowledging).resolves.toBe(false);
    const pending = await readIncognitoDelivery(ownerGuest, threadId, store);
    expect(pending).not.toBeNull();
    expect(pending?.deliveryId).not.toBe(previous?.deliveryId);
  });

  it("keeps the result of a call that finished after the Stop, and the state of a newer turn", async () => {
    const threadId = crypto.randomUUID();
    const callId = crypto.randomUUID();
    const channel = "user/lead-owner-170/ws-messages";
    const row = (id: string, content: string): AnyEndpointEventEnvelope =>
      makeEnvelope(channel, "message-created", {
        messages: [{ id, threadId, role: ChatMessageRole.TOOL, content }],
      });
    const stopped = new IncognitoTurnDeliveryCollector(ownerGuest, threadId);
    stopped.observePublish("message-created", row(callId, "at work"));
    await stopped.finish(ThreadStreamingState.IDLE);
    const before = await readIncognitoDelivery(ownerGuest, threadId);

    stopped.observePublish("message-created", row(callId, "done"));
    await stopped.deliverAfterStop();
    const late = await readIncognitoDelivery(ownerGuest, threadId);
    expect(late?.messages.map((message) => message.content)).toEqual(["done"]);
    expect(late?.streamingState).toBe(ThreadStreamingState.IDLE);
    // The browser may confirm the first delivery at this moment.
    expect(late?.deliveryId).not.toBe(before?.deliveryId);

    const newer = new IncognitoTurnDeliveryCollector(ownerGuest, threadId);
    newer.observePublish("message-created", row(crypto.randomUUID(), "next"));
    await Bun.sleep(5);
    await stopped.deliverAfterStop();
    const running = await readIncognitoDelivery(ownerGuest, threadId);
    expect(running?.streamingState).toBe(ThreadStreamingState.STREAMING);
    expect(running?.messages.map((message) => message.content)).toEqual([
      "done",
      "next",
    ]);
  });

  it("sends a long row once, and none of it to a page that waits for the end", async () => {
    const threadId = crypto.randomUUID();
    const longId = crypto.randomUUID();
    const answerId = crypto.randomUUID();
    const memoryStore = createMemoryDeliveryStore();
    const sentRows: string[][] = [];
    const store: IncognitoDeliveryStore = {
      ...memoryStore,
      write: (key, update, ttlMs) => {
        sentRows.push(Object.keys(update.rows));
        return memoryStore.write(key, update, ttlMs);
      },
    };
    resetIncognitoDeliveryStoreForTest(store);
    const publish = (
      collector: IncognitoTurnDeliveryCollector,
      event: string,
      messages: AnyEndpointEventEnvelope["responseData"],
    ): void =>
      collector.observePublish(event, makeEnvelope("user/x", event, messages));

    const first = new IncognitoTurnDeliveryCollector(ownerGuest, threadId);
    publish(first, "message-created", {
      messages: [
        {
          id: longId,
          threadId,
          role: ChatMessageRole.TOOL,
          content: "x".repeat(1_000_000),
          metadata: { creditCost: 3 },
        },
      ],
    });
    await first.finish(ThreadStreamingState.IDLE);

    const second = new IncognitoTurnDeliveryCollector(ownerGuest, threadId);
    second.start(longId);
    publish(second, "message-created", {
      messages: [{ id: answerId, threadId, role: ChatMessageRole.ASSISTANT }],
    });
    await Bun.sleep(5);
    const waiting = await AiStreamResumeRepository.getPendingDelivery(
      { threadId, onlySettled: true },
      ownerGuest,
      t,
      logger,
      defaultLocale,
    );
    expect(waiting).toMatchObject({
      success: true,
      data: { streamingState: ThreadStreamingState.STREAMING, messages: [] },
    });
    publish(second, "content-done", {
      messages: [{ id: answerId, content: "Done" }],
    });
    await second.finish(ThreadStreamingState.IDLE);
    expect(sentRows.flat().filter((id) => id === longId)).toHaveLength(1);
    const settled = await AiStreamResumeRepository.getPendingDelivery(
      { threadId, onlySettled: true },
      ownerGuest,
      t,
      logger,
      defaultLocale,
    );
    expect(settled).toMatchObject({
      success: true,
      data: {
        streamingState: ThreadStreamingState.IDLE,
        messages: [
          { id: longId, metadata: { creditCost: 3 } },
          { id: answerId, content: "Done" },
        ],
      },
    });
  });
});
