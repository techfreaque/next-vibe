/**
 * Background summary (prod 2026-12-19 ppUNMVzoFQKiG50p: 33 s before the first
 * token for a summary). A summary made after the reply is used only for the
 * exact history it covers, billed when used, and booked as our cost when not.
 */
import { describe, expect, it, spyOn, mock } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";

import type { ChatMessage } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { createMessagesEmitter } from "../../../chat/threads/[threadId]/messages/emitter";
import { ChatModelId } from "../../models";
import { deductAndEmitCredits } from "../messages/db-writer/credits";
import type { DeductAndEmitCreditsParams } from "../messages/db-writer/credits";
import { ToolExecutionContextImpl } from "../run-state/stream";
import {
  BACKGROUND_SUMMARY_ACTIVE_GAP_MS,
  BackgroundSummaryStore,
  type BackgroundSummaryUnusedReason,
  isActiveConversation,
  matchPreparedSummary,
  type PreparedSummary,
} from "./background-summary";
import { CompactingHandler } from "./pre-stream";

const threadId = "00000000-0000-4000-8000-00000000b5a1";
const userId = "00000000-0000-4000-8000-00000000b5a2";
const logger = createEndpointLogger(false, defaultLocale);
const user: JwtPayloadType = {
  id: userId,
  leadId: userId,
  isPublic: false,
  roles: [UserPermissionRole.CUSTOMER],
};

function message(role: ChatMessageRole, createdAt: Date): ChatMessage {
  return {
    id: crypto.randomUUID(),
    threadId,
    role,
    content: role === ChatMessageRole.USER ? "question" : "answer",
    parentId: null,
    sequenceId: null,
    authorId: null,
    authorName: null,
    isAI: role !== ChatMessageRole.USER,
    model: null,
    skill: null,
    errorType: null,
    errorMessage: null,
    errorCode: null,
    metadata: null,
    upvotes: 0,
    downvotes: 0,
    createdAt,
    updatedAt: createdAt,
  };
}

const history = [
  message(ChatMessageRole.USER, new Date("2026-12-19T14:30:00Z")),
  message(ChatMessageRole.ASSISTANT, new Date("2026-12-19T14:31:00Z")),
  message(ChatMessageRole.USER, new Date("2026-12-19T14:34:00Z")),
  message(ChatMessageRole.ASSISTANT, new Date("2026-12-19T14:35:00Z")),
];

const charge: DeductAndEmitCreditsParams = {
  user,
  amount: 2.5,
  feature: `compacting-${ChatModelId.KIMI_K2_5}`,
  type: "model",
  model: ChatModelId.KIMI_K2_5,
  providerJob: { providerJobId: "gen-bg-1" },
  meterChargeKey: "compacting:bg",
  meterMessageId: "bg",
};

function prepared(): PreparedSummary {
  const id = crypto.randomUUID();
  return {
    id,
    threadId,
    userId,
    summarizerModelId: ChatModelId.KIMI_K2_5,
    baselineCompactingId: null,
    messagesToCompact: history,
    done: {
      messageId: id,
      threadId,
      content: "Summary of the conversation so far.",
      inputTokens: 15_500,
      outputTokens: 2_700,
      totalTokens: 18_200,
      uncachedInputTokens: 15_500,
      model: ChatModelId.KIMI_K2_5,
      messagesToCompact: history,
      user,
      creditCost: 2.5,
    },
    charges: [{ ...charge, meterMessageId: id }],
    request: {
      apiProvider: "openuncensored",
      providerModel: "kimi-k3.1-pro-uncensored",
      startedAtMs: 0,
      endedAtMs: 0,
    },
  };
}

const sameHistory = {
  userId,
  summarizerModelId: ChatModelId.KIMI_K2_5,
  baselineCompactingId: null,
  messagesToCompactIds: history.map((m) => m.id),
};

function store(): {
  store: BackgroundSummaryStore;
  absorbed: Array<{ id: string; reason: BackgroundSummaryUnusedReason }>;
} {
  const absorbed: Array<{ id: string; reason: BackgroundSummaryUnusedReason }> =
    [];
  return {
    absorbed,
    store: new BackgroundSummaryStore({
      absorb: async (
        summary: PreparedSummary,
        reason: BackgroundSummaryUnusedReason,
        _logger: EndpointLogger,
      ): Promise<void> => {
        absorbed.push({ id: summary.id, reason });
      },
      ttlMs: 60_000,
    }),
  };
}

describe("background summary use", () => {
  it("releases a cancelled turn before the summary finishes and absorbs the later result", async () => {
    const { store: summaries, absorbed } = store();
    const summary = prepared();
    const pending = Promise.withResolvers<PreparedSummary>();
    const turn = new AbortController();
    summaries.put(threadId, userId, pending.promise, logger);

    const taking = summaries.take(threadId, sameHistory, logger, turn.signal);
    turn.abort();

    expect(await taking).toBeNull();
    expect(absorbed).toEqual([]);
    expect(summaries.has(threadId)).toBe(false);

    pending.resolve(summary);
    await pending.promise;
    expect(absorbed).toEqual([{ id: summary.id, reason: "cancelled" }]);
  });

  it("reports the wait for a summary still being written as the supplier's (prod 2027-01-01 r1VohPNv)", async () => {
    const { store: summaries } = store();
    const recordCompactionProvider = mock();
    let now = 1_000;
    const clock = spyOn(performance, "now").mockImplementation(() => now);
    try {
      const pending = Promise.withResolvers<PreparedSummary>();
      summaries.put(threadId, userId, pending.promise, logger);
      now = 10_000;
      const taking = summaries.take(
        threadId,
        sameHistory,
        logger,
        new AbortController().signal,
        { recordCompactionProvider },
      );
      // Written from 2 s on, done 39 s after the turn began to wait.
      const summary = prepared();
      pending.resolve({
        ...summary,
        request: { ...summary.request, startedAtMs: 2_000, endedAtMs: 49_000 },
      });
      await taking;
      expect(recordCompactionProvider).toHaveBeenCalledWith(
        expect.objectContaining({
          apiProvider: "openuncensored",
          sdkProviderMs: 39_000,
        }),
      );

      // A summary that was ready made the turn wait for nobody.
      recordCompactionProvider.mockClear();
      summaries.put(threadId, userId, Promise.resolve(summary), logger);
      await summaries.take(
        threadId,
        sameHistory,
        logger,
        new AbortController().signal,
        { recordCompactionProvider },
      );
      expect(recordCompactionProvider).not.toHaveBeenCalled();
    } finally {
      clock.mockRestore();
    }
  });

  it("does not wait for a summary the turn must refuse (prod 2027-01-02 r1VohPNv)", async () => {
    const { store: summaries, absorbed } = store();
    const summary = prepared();
    const pending = Promise.withResolvers<PreparedSummary>();
    summaries.put(
      threadId,
      userId,
      pending.promise,
      logger,
      Promise.resolve(summary),
    );

    // The person switched the model while the summary was still being written.
    const taken = await summaries.take(
      threadId,
      { ...sameHistory, summarizerModelId: ChatModelId.GPT_5_MINI },
      logger,
      new AbortController().signal,
    );
    expect(taken).toBeNull();
    expect(absorbed).toEqual([]);

    pending.resolve(summary);
    await pending.promise;
    expect(absorbed).toEqual([{ id: summary.id, reason: "model-changed" }]);
  });

  it("is used for the exact history it covers and billed by the using turn", async () => {
    const { store: summaries, absorbed } = store();
    const summary = prepared();
    summaries.put(threadId, userId, Promise.resolve(summary), logger);

    const taken = await summaries.take(
      threadId,
      sameHistory,
      logger,
      new AbortController().signal,
    );
    expect(taken?.id).toBe(summary.id);
    expect(absorbed).toEqual([]);
    expect(summaries.has(threadId)).toBe(false);

    // The using turn writes the compacting message and replays the debit.
    const ctx = new ToolExecutionContextImpl({
      sequenceId: crypto.randomUUID(),
      initialParentId: null,
      initialAssistantMessageId: crypto.randomUUID(),
      isIncognito: true,
      logger,
      creditsT: creditsScopedTranslation.scopedT(defaultLocale).t,
      locale: defaultLocale,
      wsEmit: createMessagesEmitter(logger, user, {
        threadId,
        rootFolderId: DefaultFolderId.PRIVATE,
      }),
      emitTitle: () => undefined,
      streamRunId: undefined,
      toolExecutionContext: rootlessToolExecutionContext(),
    });
    const done = spyOn(ctx.dbWriter, "emitCompactingDone").mockResolvedValue(
      undefined,
    );
    spyOn(ctx.dbWriter, "emitCompactingMessageCreated").mockResolvedValue(
      undefined,
    );
    const result = await CompactingHandler.applyPreparedSummary({
      prepared: summary,
      currentUserMessage: null,
      threadId,
      parentId: history.at(-1)?.id ?? null,
      sequenceId: crypto.randomUUID(),
      ctx,
      isIncognito: true,
      userId,
      user,
      model: ChatModelId.KIMI_K2_5,
      skill: null,
      compactingMessageCreatedAt: new Date(),
      logger,
    });
    expect(result).toMatchObject({
      success: true,
      compactingMessageId: summary.id,
      compactedSummary: summary.done.content,
    });
    // The shared writer settles the stored charge for the summary once.
    const charges = done.mock.calls[0]?.[0].deferredCharges;
    expect(charges).toHaveLength(1);
    expect(charges?.[0]?.amount).toBe(2.5);
    expect(charges?.[0]?.meterMessageId).toBe(summary.id);
  });

  it("is unused when the history moved past its anchor", async () => {
    const { store: summaries, absorbed } = store();
    const summary = prepared();
    summaries.put(threadId, userId, Promise.resolve(summary), logger);
    const later = message(
      ChatMessageRole.ASSISTANT,
      new Date("2026-12-19T14:36:00Z"),
    );
    const taken = await summaries.take(
      threadId,
      {
        ...sameHistory,
        messagesToCompactIds: [...sameHistory.messagesToCompactIds, later.id],
      },
      logger,
      new AbortController().signal,
    );
    expect(taken).toBeNull();
    expect(absorbed).toEqual([{ id: summary.id, reason: "stale-anchor" }]);
    // A newer summary of the thread is a moved anchor too.
    expect(
      matchPreparedSummary(summary, {
        ...sameHistory,
        baselineCompactingId: crypto.randomUUID(),
      }),
    ).toBe("stale-anchor");
  });

  it("is unused after an edit, a regenerate or a branch switch", async () => {
    const { store: summaries, absorbed } = store();
    const summary = prepared();
    summaries.put(threadId, userId, Promise.resolve(summary), logger);
    const edited = message(
      ChatMessageRole.USER,
      new Date("2026-12-19T14:34:30Z"),
    );
    const ids = [...sameHistory.messagesToCompactIds];
    ids[2] = edited.id;
    const taken = await summaries.take(
      threadId,
      { ...sameHistory, messagesToCompactIds: ids },
      logger,
      new AbortController().signal,
    );
    expect(taken).toBeNull();
    expect(absorbed).toEqual([{ id: summary.id, reason: "branch-changed" }]);
    // Another summarizer never substitutes (same-model rule).
    expect(
      matchPreparedSummary(summary, {
        ...sameHistory,
        summarizerModelId: ChatModelId.GLM_5_1,
      }),
    ).toBe("model-changed");
  });

  it("is booked as our cost when no turn uses it", async () => {
    const { store: summaries, absorbed } = store();
    const summary = prepared();
    summaries.put(threadId, userId, Promise.resolve(summary), logger);
    summaries.discard(threadId, "not-needed", logger);
    await Bun.sleep(0);
    expect(absorbed).toEqual([{ id: summary.id, reason: "not-needed" }]);
    expect(
      await summaries.take(
        threadId,
        sameHistory,
        logger,
        new AbortController().signal,
      ),
    ).toBeNull();

    // A newer reply replaces it; the older one is unused.
    const first = prepared();
    const second = prepared();
    summaries.put(threadId, userId, Promise.resolve(first), logger);
    summaries.put(threadId, userId, Promise.resolve(second), logger);
    await Bun.sleep(0);
    expect(absorbed.at(-1)).toEqual({ id: first.id, reason: "replaced" });

    // Nobody came back in time.
    const short = new BackgroundSummaryStore({
      absorb: async (s, reason): Promise<void> => {
        absorbed.push({ id: s.id, reason });
      },
      ttlMs: 5,
    });
    const idle = prepared();
    short.put(threadId, userId, Promise.resolve(idle), logger);
    await Bun.sleep(30);
    expect(absorbed.at(-1)).toEqual({ id: idle.id, reason: "expired" });
  });
});

describe("background summary memory", () => {
  it("lets go of a turn that needed no summary, and only of that one", async () => {
    const { store: summaries } = store();
    summaries.put(threadId, userId, Promise.resolve(null), logger);
    await Bun.sleep(0);
    expect(summaries.has(threadId)).toBe(false);

    const first = Promise.withResolvers<PreparedSummary | null>();
    summaries.put(threadId, userId, first.promise, logger);
    summaries.put(threadId, userId, Promise.resolve(prepared()), logger);
    first.resolve(null);
    await Bun.sleep(0);
    expect(summaries.has(threadId)).toBe(true);
    summaries.discard(threadId, "replaced", logger);
  });
});

describe("background summary admission", () => {
  it("runs only in an active conversation", () => {
    expect(isActiveConversation(history)).toBe(true);
    const slow = [
      message(ChatMessageRole.USER, new Date("2026-12-19T14:00:00Z")),
      message(
        ChatMessageRole.USER,
        new Date(
          new Date("2026-12-19T14:00:00Z").getTime() +
            BACKGROUND_SUMMARY_ACTIVE_GAP_MS +
            1,
        ),
      ),
    ];
    expect(isActiveConversation(slow)).toBe(false);
    expect(isActiveConversation(history.slice(0, 2))).toBe(false);
  });

  it("collects the run's debits instead of charging (charge at use)", async () => {
    const ctx = new ToolExecutionContextImpl({
      sequenceId: crypto.randomUUID(),
      initialParentId: null,
      initialAssistantMessageId: crypto.randomUUID(),
      isIncognito: true,
      logger,
      creditsT: creditsScopedTranslation.scopedT(defaultLocale).t,
      locale: defaultLocale,
      wsEmit: createMessagesEmitter(logger, user, {
        threadId,
        rootFolderId: DefaultFolderId.PRIVATE,
      }),
      emitTitle: () => undefined,
      streamRunId: undefined,
      toolExecutionContext: rootlessToolExecutionContext(),
    });
    const deferred: DeductAndEmitCreditsParams[] = [];
    ctx.dbWriter.deferredCharges = deferred;
    await deductAndEmitCredits(ctx.dbWriter, {
      ...charge,
      settlesHoldIds: [],
    });
    expect(deferred).toHaveLength(1);
    expect(deferred[0]?.amount).toBe(2.5);
    expect(ctx.dbWriter.totalCreditsDeducted).toBe(0);
  });
});
