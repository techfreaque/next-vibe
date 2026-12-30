import { afterEach, describe, expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db as realDb } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";

import { DEFAULT_CHAT_MODEL_ID } from "../../constants";
import { QueueRegistry } from "../run-state/stream";
import type { QueuedInjectState } from "./inject-queued-message";

const returning =
  mock<() => Promise<Array<{ id: string; content: string | null }>>>();
const where = (): { returning: typeof returning } => ({ returning });
const set = (): { where: typeof where } => ({ where });
const update = (): { set: typeof set } => ({ set });

// Only `update` is stubbed. Everything else delegates to the real db: module
// import now builds db-functions queries (db.select) in transitive imports
// (credits/db-functions.ts), which a bare `{ update }` stub cannot serve.
void mock.module("next-vibe/database", () => ({
  db: Object.assign(Object.create(realDb), { update }),
}));

function makeState(params: {
  threadId: string;
  currentParentId: string;
  sequenceId: string;
  wsEmit: QueuedInjectState["p"]["ctx"]["dbWriter"]["wsEmit"];
}): QueuedInjectState {
  const logger = createEndpointLogger(false, defaultLocale);
  return {
    p: {
      threadId: params.threadId,
      model: DEFAULT_CHAT_MODEL_ID,
      skill: "default",
      logger,
      ctx: {
        currentParentId: params.currentParentId,
        lastParentId: params.currentParentId,
        sequenceId: params.sequenceId,
        queueInjectedInStream: false,
        dbWriter: {
          runMessages: new Map(),
          wsEmit: params.wsEmit,
        },
      },
    },
  };
}

describe("QueueRegistry.remove and injectQueuedMessage", () => {
  const threadIds: string[] = [];

  afterEach(() => {
    for (const id of threadIds.splice(0)) {
      QueueRegistry.clear(id);
    }
    returning.mockReset();
  });

  it("removes a deleted queued message without disturbing remaining entries", () => {
    const threadId = crypto.randomUUID();
    threadIds.push(threadId);
    const firstId = crypto.randomUUID();
    const secondId = crypto.randomUUID();

    QueueRegistry.push(threadId, {
      id: firstId,
      content: "first",
      metadata: { isQueued: true },
      createdAt: new Date(),
    });
    QueueRegistry.push(threadId, {
      id: secondId,
      content: "second",
      metadata: { isQueued: true },
      createdAt: new Date(),
    });

    expect(QueueRegistry.remove(threadId, firstId)).toBe(true);
    expect(QueueRegistry.remove(threadId, firstId)).toBe(false);
    expect(QueueRegistry.hasQueued(threadId)).toBe(true);
    expect(QueueRegistry.shift(threadId)?.id).toBe(secondId);
    expect(QueueRegistry.hasQueued(threadId)).toBe(false);
  });

  it("skips a queued message whose DB row was deleted before prepareStep", async () => {
    const { injectQueuedMessage } = await import("./inject-queued-message");
    const threadId = crypto.randomUUID();
    threadIds.push(threadId);
    const deletedId = crypto.randomUUID();
    const committedTip = crypto.randomUUID();
    const originalSequence = crypto.randomUUID();
    const wsEmit = mock<QueuedInjectState["p"]["ctx"]["dbWriter"]["wsEmit"]>(
      () => undefined,
    );

    QueueRegistry.push(threadId, {
      id: deletedId,
      content: "cancelled before inject",
      metadata: { isQueued: true },
      createdAt: new Date(),
    });
    returning.mockResolvedValueOnce([]);

    const state = makeState({
      threadId,
      currentParentId: committedTip,
      sequenceId: originalSequence,
      wsEmit,
    });

    const result = await injectQueuedMessage(state, [], 1);

    expect(result).toBeNull();
    expect(wsEmit).not.toHaveBeenCalled();
    expect(state.p.ctx.currentParentId).toBe(committedTip);
    expect(state.p.ctx.lastParentId).toBe(committedTip);
    expect(state.p.ctx.sequenceId).toBe(originalSequence);
    expect(state.p.ctx.queueInjectedInStream).toBe(false);
  });

  it("skips a deleted queued row and injects the next live queued message with its DB content", async () => {
    const { injectQueuedMessage } = await import("./inject-queued-message");
    const threadId = crypto.randomUUID();
    threadIds.push(threadId);
    const deletedId = crypto.randomUUID();
    const liveId = crypto.randomUUID();
    const committedTip = crypto.randomUUID();
    const originalSequence = crypto.randomUUID();
    const wsEmit = mock<QueuedInjectState["p"]["ctx"]["dbWriter"]["wsEmit"]>(
      () => undefined,
    );

    QueueRegistry.push(threadId, {
      id: deletedId,
      content: "deleted entry",
      metadata: { isQueued: true },
      createdAt: new Date(),
    });
    QueueRegistry.push(threadId, {
      id: liveId,
      content: "original text",
      metadata: { isQueued: true },
      createdAt: new Date(),
    });
    returning
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ id: liveId, content: "edited live text" }]);

    const state = makeState({
      threadId,
      currentParentId: committedTip,
      sequenceId: originalSequence,
      wsEmit,
    });

    const result = await injectQueuedMessage(state, [], 1);

    expect(result).toEqual({
      messages: [{ role: "user", content: "edited live text" }],
    });
    expect(wsEmit).toHaveBeenCalledTimes(1);
    // The bubble turns into "Added to the reply" (T-165).
    const emitted = wsEmit.mock.calls[0]?.[1]?.responseData?.messages?.[0];
    expect(emitted?.metadata?.isQueued).toBe(false);
    expect(emitted?.metadata?.queueDelivery).toBe("added-to-reply");
    expect(state.p.ctx.currentParentId).toBe(liveId);
    expect(state.p.ctx.lastParentId).toBe(liveId);
    expect(state.p.ctx.sequenceId).not.toBe(originalSequence);
    expect(state.p.ctx.queueInjectedInStream).toBe(true);
    expect([...state.p.ctx.dbWriter.runMessages]).toEqual([
      [liveId, { kind: "queued-user", parentId: committedTip, landed: true }],
    ]);
  });
});

describe("takeForcedAnswerStep", () => {
  it("forces the answer step once when nobody waits", async () => {
    const { takeForcedAnswerStep } = await import("./prepare-next-step");
    const ctx = { forceAnswerNextStep: true };
    expect(takeForcedAnswerStep(ctx, false)).toBe("answer");
    expect(ctx.forceAnswerNextStep).toBe(false);
    expect(takeForcedAnswerStep(ctx, false)).toBe("none");
  });

  it("gives the step to a message sent during the reply (T-165)", async () => {
    const { takeForcedAnswerStep } = await import("./prepare-next-step");
    const ctx = { forceAnswerNextStep: true };
    expect(takeForcedAnswerStep(ctx, true)).toBe("yield-to-queue");
    expect(ctx.forceAnswerNextStep).toBe(false);
  });
});
