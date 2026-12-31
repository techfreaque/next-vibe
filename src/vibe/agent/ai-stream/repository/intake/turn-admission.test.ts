/**
 * Who runs a thread next, at every order the end of a run, a new send and the
 * queued message's start can happen in. The steps are called one by one, so
 * each gap is forced instead of timed.
 */

import { afterEach, beforeEach, describe, expect, it, spyOn } from "bun:test";
import { asc, eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";

import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import { ThreadsRepository } from "../../../chat/threads/repository";
import { agentEnv } from "../../../env";
import * as envAvailability from "../../../availability/env-availability";
import definitions from "../../stream/definition";
import { scopedTranslation } from "../../stream/i18n";
import { releaseOwnedRun } from "../run-state/run-heartbeat";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { AiStreamRepository } from "../index";
import { CreditValidatorHandler } from "../billing/credit-validator-handler";
import { StreamControl } from "../run-state/stream-control";
import { clearStreamingState } from "../run-state/stream";
import { createUserMessageWithAttachments } from "./messages";
import { runAutoQueueBranch } from "./queue";
import {
  admitReplacing,
  admitSend,
  passThread,
  takeNextQueued,
  type TurnLease,
} from "./turn-admission";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

describe("turn admission", () => {
  let admin: Awaited<ReturnType<typeof resolveTestAdminUser>>;
  let threadId: string;
  let answerId: string;
  const runId = crypto.randomUUID();

  const setThread = async (
    state: ThreadStreamingState,
    owner: string | null,
  ): Promise<void> => {
    await db
      .update(chatThreads)
      .set({ streamingState: state, streamingRunId: owner })
      .where(eq(chatThreads.id, threadId));
  };

  const thread = async () => {
    const [row] = await db
      .select({
        state: chatThreads.streamingState,
        runId: chatThreads.streamingRunId,
      })
      .from(chatThreads)
      .where(eq(chatThreads.id, threadId));
    return row;
  };

  const waiting = async (): Promise<string[]> => {
    const rows = await db
      .select({ id: chatMessages.id, metadata: chatMessages.metadata })
      .from(chatMessages)
      .where(eq(chatMessages.threadId, threadId))
      .orderBy(asc(chatMessages.createdAt));
    return rows.filter((row) => row.metadata?.isQueued).map((row) => row.id);
  };

  /** What the server does with a send, up to the start of its run. */
  const send = async (
    id: string,
    parentMessageId: string,
    headless?: boolean,
  ): Promise<{ accepted: boolean; lease: TurnLease }> => {
    const lease: TurnLease = {};
    const result = await runAutoQueueBranch({
      data: {
        ...definitions.POST.requestSchema.parse(
          definitions.POST.examples.requests?.default,
        ),
        operation: "send",
        threadId,
        rootFolderId: DefaultFolderId.PRIVATE,
        userMessageId: id,
        parentMessageId,
      },
      user: admin,
      userId: admin.id,
      t,
      logger,
      fixtureScopeId: undefined,
      headless,
      lease,
    });
    return { accepted: result?.success === true, lease };
  };

  beforeEach(async () => {
    admin = await resolveTestAdminUser();
    threadId = crypto.randomUUID();
    answerId = crypto.randomUUID();
    await db.insert(chatThreads).values({
      id: threadId,
      userId: admin.id,
      leadId: admin.leadId,
      title: "turn admission test",
      rootFolderId: DefaultFolderId.PRIVATE,
      streamingState: ThreadStreamingState.STREAMING,
      streamingRunId: runId,
    });
    await db.insert(chatMessages).values({
      id: answerId,
      threadId,
      role: ChatMessageRole.ASSISTANT,
      content: "the running answer",
      isAI: true,
    });
  }, 60_000);

  afterEach(async () => {
    const row = await thread();
    if (row?.runId) {
      releaseOwnedRun(row.runId);
    }
    await db.delete(chatMessages).where(eq(chatMessages.threadId, threadId));
    await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
  });

  it("marks a waiting message as a run's order only when a run wrote it", async () => {
    const typed = crypto.randomUUID();
    const ordered = crypto.randomUUID();
    await send(typed, answerId, false);
    await send(ordered, typed, true);
    expect(await waiting()).toEqual([typed, ordered]);
    const rows = await db
      .select({ id: chatMessages.id, metadata: chatMessages.metadata })
      .from(chatMessages)
      .where(eq(chatMessages.threadId, threadId));
    expect(
      rows.filter((row) => row.metadata?.isRunOrder).map((row) => row.id),
    ).toEqual([ordered]);
  });

  it("answers a send that lands between a run's end and the queued message's start", async () => {
    const second = crypto.randomUUID();
    const third = crypto.randomUUID();
    expect((await send(second, answerId)).accepted).toBe(true);

    // The run ends: the thread is idle and `second` has not started yet.
    await clearStreamingState(threadId, logger, admin, runId);
    expect(await thread()).toEqual({
      state: ThreadStreamingState.IDLE,
      runId: null,
    });

    // The browser hangs the new send below the message still waiting.
    const gap = await send(third, second);
    expect(gap.accepted).toBe(true);
    expect(gap.lease.claim).toBeUndefined();
    expect(await waiting()).toEqual([second, third]);

    // Both the gap send and the ended run now ask for the next turn.
    const taken = await Promise.all([
      takeNextQueued({ threadId, logger }),
      takeNextQueued({ threadId, logger, endedRunId: runId }),
    ]);
    const started = taken.flatMap(({ next }) => (next ? [next] : []));
    expect(started.map(({ message }) => message.id)).toEqual([second]);
    expect(taken.flatMap(({ released }) => released)).toEqual([]);
    const secondRun = started[0]?.claim.runId ?? "none";
    expect(started[0]?.parentId).toBe(answerId);
    expect(await thread()).toEqual({
      state: ThreadStreamingState.STREAMING,
      runId: secondRun,
    });
    expect(await waiting()).toEqual([third]);

    // `third` gets its own run when that one ends.
    await clearStreamingState(threadId, logger, admin, secondRun);
    const last = await takeNextQueued({
      threadId,
      logger,
      endedRunId: secondRun,
    });
    expect(last.next?.message.id).toBe(third);
    expect(await waiting()).toEqual([]);
  });

  it("starts a waiting message under the answer it waited for, not beside it", async () => {
    const questionId = crypto.randomUUID();
    const second = crypto.randomUUID();
    await db.insert(chatMessages).values({
      id: questionId,
      threadId,
      role: ChatMessageRole.USER,
      content: "the question",
    });
    await db
      .update(chatMessages)
      .set({ parentId: questionId })
      .where(eq(chatMessages.id, answerId));
    // The sender's screen shows no answer yet, and the running turn writes no
    // further message that would move the waiting one.
    expect((await send(second, questionId)).accepted).toBe(true);
    await clearStreamingState(threadId, logger, admin, runId);
    const { next } = await takeNextQueued({
      threadId,
      logger,
      endedRunId: runId,
    });
    expect(next?.message.id).toBe(second);
    expect(next?.parentId).toBe(answerId);
  });

  it("starts a send that was stored as waiting after the run had already ended", async () => {
    const late = crypto.randomUUID();
    // The run's end looks for waiting messages before the send is stored.
    await setThread(ThreadStreamingState.STREAMING, runId);
    const decision = await admitSend(threadId, logger);
    expect(decision).toBe("wait");
    await clearStreamingState(threadId, logger, admin, runId);
    expect(
      (await takeNextQueued({ threadId, logger, endedRunId: runId })).next,
    ).toBeNull();
    await db.insert(chatMessages).values({
      id: late,
      threadId,
      role: ChatMessageRole.USER,
      content: "stored late",
      parentId: answerId,
      metadata: { isQueued: true },
    });
    // The send asks again after storing itself (index.ts startWaiting).
    expect((await takeNextQueued({ threadId, logger })).next?.message.id).toBe(
      late,
    );
  });

  it("gives an idle thread to exactly one of several sends", async () => {
    await setThread(ThreadStreamingState.IDLE, null);
    const decisions = await Promise.all(
      Array.from({ length: 6 }, () => admitSend(threadId, logger)),
    );
    const claims = decisions.flatMap((decision) =>
      decision === "wait" ? [] : [decision.runId],
    );
    expect(claims).toHaveLength(1);
    expect((await thread())?.runId).toBe(claims[0] ?? "none");
  });

  it("replaces an aborting run and names it", async () => {
    await setThread(ThreadStreamingState.ABORTING, runId);
    const decision = await admitSend(threadId, logger);
    expect(decision === "wait" ? null : decision.replacedRunId).toBe(runId);
  });

  it("lets a retry take the thread from exactly the run it replaces", async () => {
    // A retry and a new send arrive together: whoever is first, one run holds
    // the thread and the send is answered or waits.
    const [retry, sent] = await Promise.all([
      admitReplacing(threadId, logger),
      admitSend(threadId, logger),
    ]);
    expect(sent).toBe("wait");
    expect(retry?.replacedRunId).toBe(runId);
    expect((await thread())?.runId).toBe(retry?.runId ?? "none");
    // A second retry replaces the first, not the run before it.
    const again = await admitReplacing(threadId, logger);
    expect(again?.replacedRunId).toBe(retry?.runId ?? "none");
    // The replaced run's own end leaves the thread to its new owner.
    const ended = await clearStreamingState(threadId, logger, admin, runId);
    expect(ended.superseded).toBe(true);
    expect((await thread())?.runId).toBe(again?.runId ?? "none");
  });

  it("leaves the running answer alone when a retry is refused for credits", async () => {
    const refuse = spyOn(
      CreditValidatorHandler,
      "validateCredits",
    ).mockResolvedValue(
      fail({
        message: t("route.errors.creditValidationFailed"),
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      }),
    );
    const replace = spyOn(StreamControl, "replace");
    // The model needs a key to get as far as the credit check. Nothing is sent.
    const nanoGptKey = agentEnv.NANO_GPT_API_KEY;
    const offered = await envAvailability.getEnvAvailability();
    const offer = spyOn(
      envAvailability,
      "getEnvAvailability",
    ).mockResolvedValue({ ...offered, nanoGPT: true });
    agentEnv.NANO_GPT_API_KEY = "local-provider-fixture";
    try {
      const refused = await AiStreamRepository.createAiStream({
        data: {
          ...definitions.POST.requestSchema.parse(
            definitions.POST.examples.requests?.default,
          ),
          operation: "retry",
          threadId,
          rootFolderId: DefaultFolderId.PRIVATE,
          parentMessageId: answerId,
        },
        locale: defaultLocale,
        logger,
        user: admin,
        request: undefined,
        t,
        subAgentDepth: 0,
      });
      expect(refused.success).toBe(false);
      expect(refuse).toHaveBeenCalled();
      expect(replace).not.toHaveBeenCalled();
      expect(await thread()).toEqual({
        state: ThreadStreamingState.STREAMING,
        runId,
      });
    } finally {
      agentEnv.NANO_GPT_API_KEY = nanoGptKey;
      offer.mockRestore();
      refuse.mockRestore();
      replace.mockRestore();
    }
  }, 60_000);

  it("takes a free thread before the checks, a running one only after them", async () => {
    expect(
      await admitReplacing(threadId, logger, { unlessRunning: true }),
    ).toBeNull();
    await setThread(ThreadStreamingState.IDLE, null);
    const early = await admitReplacing(threadId, logger, {
      unlessRunning: true,
    });
    expect(early?.replacedRunId).toBeUndefined();
    expect((await thread())?.runId).toBe(early?.runId ?? "none");
  });

  it("passes a thread to the ended run's follow-up without an idle moment", async () => {
    const [claim, sent] = await Promise.all([
      passThread({ threadId, endedRunId: runId, logger }),
      admitSend(threadId, logger),
    ]);
    expect(sent).toBe("wait");
    expect(claim?.replacedRunId).toBeUndefined();
    expect(await thread()).toEqual({
      state: ThreadStreamingState.STREAMING,
      runId: claim?.runId ?? "none",
    });
    // A run that no longer holds the thread passes nothing.
    expect(
      await passThread({ threadId, endedRunId: runId, logger }),
    ).toBeNull();
  });

  it("creates a thread that already belongs to its first run", async () => {
    const id = crypto.randomUUID();
    const first = crypto.randomUUID();
    const created = await ThreadsRepository.ensureThread({
      threadId: id,
      rootFolderId: DefaultFolderId.PRIVATE,
      subFolderId: null,
      userId: admin.id,
      leadId: admin.leadId,
      isIncognito: false,
      logger,
      user: admin,
      locale: defaultLocale,
      streamingRunId: first,
    });
    expect(created.success && created.data.isNew).toBe(true);
    // A second message sent while the first is still being prepared.
    expect(await admitSend(id, logger)).toBe("wait");
    const [row] = await db
      .select({ runId: chatThreads.streamingRunId })
      .from(chatThreads)
      .where(eq(chatThreads.id, id));
    expect(row?.runId).toBe(first);
    await db.delete(chatThreads).where(eq(chatThreads.id, id));
  });

  it("starts a waiting message over a background wait only at the end of a run", async () => {
    const queued = crypto.randomUUID();
    expect((await send(queued, answerId)).accepted).toBe(true);
    await setThread(ThreadStreamingState.WAITING, null);
    expect(await admitSend(threadId, logger)).toBe("wait");
    expect((await takeNextQueued({ threadId, logger })).next).toBeNull();
    const taken = await takeNextQueued({ threadId, logger, endedRunId: runId });
    expect(taken.next?.message.id).toBe(queued);
    expect(taken.next?.claim.restoreState).toBe(ThreadStreamingState.WAITING);
  });

  it("answers a send once when its copy was queued during the run's setup", async () => {
    const id = crypto.randomUUID();
    await setThread(ThreadStreamingState.IDLE, null);
    expect((await send(id, answerId)).lease.claim).toBeDefined();
    // The browser's second copy arrives before the first run stored the row.
    expect((await send(id, answerId)).accepted).toBe(true);
    expect(await waiting()).toEqual([id]);
    const stored = await createUserMessageWithAttachments({
      userMessageId: id,
      operation: "send",
      hasToolConfirmations: false,
      isIncognito: false,
      threadId,
      rootFolderId: DefaultFolderId.PRIVATE,
      effectiveRole: ChatMessageRole.USER,
      effectiveContent: "sent twice",
      effectiveParentMessageId: answerId,
      userId: admin.id,
      user: admin,
      logger,
      t,
    });
    expect(stored.success).toBe(true);
    expect(await waiting()).toEqual([]);
  });
});
