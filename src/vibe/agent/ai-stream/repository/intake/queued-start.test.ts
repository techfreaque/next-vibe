/**
 * Every way the start of a waiting message can end: its run answers it, it
 * waits again, or the chat shows why not. Never nothing.
 */

import { afterEach, beforeEach, describe, expect, it, spyOn } from "bun:test";
import { asc, eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";

import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import definitions from "../../stream/definition";
import { scopedTranslation } from "../../stream/i18n";
import {
  stoppedBeforeListening,
  stopMessage,
  turnStoppedAt,
} from "../setup/early-stop";
import { releaseOwnedRun } from "../run-state/run-heartbeat";
import { AiStreamRepository } from "../index";
import { settleActiveRuns } from "../run-state/active-loops";
import { processNextQueuedMessage } from "./queue";
import { endQueuedStart, refuseQueuedStart, requeueDeadStart } from "./queued-start";
import { takeNextQueued } from "./turn-admission";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

describe("the start of a waiting message", () => {
  let admin: Awaited<ReturnType<typeof resolveTestAdminUser>>;
  let threadId: string;
  let answerId: string;
  let waitingId: string;

  const rows = () =>
    db
      .select({
        id: chatMessages.id,
        role: chatMessages.role,
        parentId: chatMessages.parentId,
        metadata: chatMessages.metadata,
      })
      .from(chatMessages)
      .where(eq(chatMessages.threadId, threadId))
      .orderBy(asc(chatMessages.createdAt));
  const waitingRow = async () =>
    (await rows()).find(({ id }) => id === waitingId);
  const cards = async () =>
    (await rows()).filter(({ role }) => role === ChatMessageRole.ERROR);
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
  const start = () =>
    processNextQueuedMessage(
      threadId,
      logger,
      admin,
      defaultLocale,
      t,
      DefaultFolderId.PRIVATE,
      0,
    );

  beforeEach(async () => {
    admin = await resolveTestAdminUser();
    threadId = crypto.randomUUID();
    answerId = crypto.randomUUID();
    waitingId = crypto.randomUUID();
    await db.insert(chatThreads).values({
      id: threadId,
      userId: admin.id,
      leadId: admin.leadId,
      title: "queued start test",
      rootFolderId: DefaultFolderId.PRIVATE,
      streamingState: ThreadStreamingState.IDLE,
    });
    await db.insert(chatMessages).values([
      {
        id: answerId,
        threadId,
        role: ChatMessageRole.ASSISTANT,
        content: "the finished answer",
        isAI: true,
        createdAt: new Date(Date.now() - 2000),
      },
      {
        id: waitingId,
        threadId,
        role: ChatMessageRole.USER,
        content: "sent while it was running",
        parentId: answerId,
        authorId: admin.id,
        metadata: { isQueued: true, queueDelivery: "after-reply" },
        createdAt: new Date(Date.now() - 1000),
      },
    ]);
  }, 60_000);

  afterEach(async () => {
    const row = await thread();
    if (row?.runId) {
      releaseOwnedRun(row.runId);
    }
    await db.delete(chatMessages).where(eq(chatMessages.threadId, threadId));
    await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
  });

  it("stores the reason below the message when its run is refused", async () => {
    const setup = spyOn(
      AiStreamRepository,
      "runAiStreamWithSetup",
    ).mockResolvedValue(
      fail({
        message: t("route.errors.creditValidationFailed"),
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      }),
    );
    try {
      expect(await start()).toBe(false);
    } finally {
      setup.mockRestore();
    }
    const [card, ...more] = await cards();
    expect(more).toEqual([]);
    expect(card?.parentId).toBe(waitingId);
    const row = await waitingRow();
    expect(row?.metadata?.isQueued).toBeUndefined();
    expect(row?.metadata?.startingRunId).toBeUndefined();
    expect(await thread()).toEqual({
      state: ThreadStreamingState.IDLE,
      runId: null,
    });
  }, 60_000);

  it("tells a guest too, whose card used to be dropped", async () => {
    await db
      .update(chatThreads)
      .set({ userId: null })
      .where(eq(chatThreads.id, threadId));
    const start = { messageId: waitingId, runId: crypto.randomUUID() };
    await refuseQueuedStart({
      start,
      failure: fail({
        message: t("route.errors.creditValidationFailed"),
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      }),
      data: {
        ...definitions.POST.requestSchema.parse(
          definitions.POST.examples.requests?.default,
        ),
        threadId,
        rootFolderId: DefaultFolderId.PRIVATE,
        userMessageId: waitingId,
      },
      user: { isPublic: true, leadId: admin.leadId, roles: [UserPermissionRole.PUBLIC] },
      logger,
    });
    expect((await cards()).map(({ parentId }) => parentId)).toEqual([
      waitingId,
    ]);
  }, 60_000);

  it("stores a reason when the start throws", async () => {
    const setup = spyOn(
      AiStreamRepository,
      "runAiStreamWithSetup",
    ).mockRejectedValue(new Error("connection lost"));
    try {
      await start();
    } finally {
      setup.mockRestore();
    }
    const stored = await cards();
    expect(stored.map(({ parentId }) => parentId)).toEqual([waitingId]);
    expect((await thread())?.runId).toBeNull();
  }, 60_000);

  it("shows no card for a start the person stopped", async () => {
    const setup = spyOn(
      AiStreamRepository,
      "runAiStreamWithSetup",
    ).mockResolvedValue(
      fail({
        message: t("post.errors.serviceUnavailable.title"),
        errorType: ErrorResponseTypes.CONFLICT,
        expected: true,
      }),
    );
    try {
      await start();
    } finally {
      setup.mockRestore();
    }
    expect(await cards()).toEqual([]);
    expect((await waitingRow())?.metadata?.startingRunId).toBeUndefined();
  }, 60_000);

  it("counts the started run as work of this process until it has answered", async () => {
    const answer = Promise.withResolvers<void>();
    const setup = spyOn(
      AiStreamRepository,
      "runAiStreamWithSetup",
    ).mockImplementation(async ({ onAccepted }) => {
      // A real run is accepted after its first database answers.
      await Promise.resolve();
      onAccepted?.({ threadId, messageId: waitingId, runId: "started-run" });
      await answer.promise;
      return success({
        success: true,
        messageId: waitingId,
        responseThreadId: threadId,
      });
    });
    const settled: string[] = [];
    try {
      expect(await start()).toBe(true);
      const exit = settleActiveRuns(new AbortController().signal).then(() =>
        settled.push("exit"),
      );
      await new Promise((resolve) => {
        setTimeout(resolve, 600);
      });
      expect(settled).toEqual([]);
      answer.resolve();
      await exit;
    } finally {
      answer.resolve();
      setup.mockRestore();
    }
    expect(settled).toEqual(["exit"]);
  }, 60_000);

  it("puts the message back once when the process dies while starting it", async () => {
    const first = await takeNextQueued({ threadId, logger });
    const deadRun = first.next?.claim.runId ?? "none";
    expect((await waitingRow())?.metadata?.startingRunId).toBe(deadRun);
    // Another run's death does not concern it.
    expect(await requeueDeadStart(threadId, crypto.randomUUID())).toBeNull();
    expect(await requeueDeadStart(threadId, deadRun)).toBe(waitingId);
    expect((await waitingRow())?.metadata?.isQueued).toBe(true);
    releaseOwnedRun(deadRun);
    await db
      .update(chatThreads)
      .set({ streamingState: ThreadStreamingState.IDLE, streamingRunId: null })
      .where(eq(chatThreads.id, threadId));

    // The message that dies twice is not started a third time.
    const second = await takeNextQueued({ threadId, logger });
    expect(second.next?.message.id).toBe(waitingId);
    expect(
      await requeueDeadStart(threadId, second.next?.claim.runId ?? "none"),
    ).toBeNull();
  });

  it("never restarts a message whose run was accepted or wrote an answer", async () => {
    const { next } = await takeNextQueued({ threadId, logger });
    const runId = next?.claim.runId ?? "none";
    await db.insert(chatMessages).values({
      id: crypto.randomUUID(),
      threadId,
      role: ChatMessageRole.ASSISTANT,
      content: "half an ans",
      parentId: waitingId,
      isAI: true,
    });
    expect(await requeueDeadStart(threadId, runId)).toBeNull();
    await endQueuedStart({ messageId: waitingId, runId });
    expect(await requeueDeadStart(threadId, runId)).toBeNull();
    expect((await waitingRow())?.metadata?.startAttempts).toBeUndefined();
  });
});

describe("a Stop that comes before the run listens", () => {
  it("ends the run of exactly that message, for exactly that person", async () => {
    const user = await resolveTestAdminUser();
    const messageId = crypto.randomUUID();
    const claim = undefined;
    expect(
      await stoppedBeforeListening({ user, messageId, claim }),
    ).toBeNull();
    await stopMessage(user, messageId);
    expect(await stoppedBeforeListening({ user, messageId, claim })).toBe(
      "cancel-request",
    );
    expect(
      await stoppedBeforeListening({
        user,
        messageId: crypto.randomUUID(),
        claim,
      }),
    ).toBeNull();
    expect(
      await stoppedBeforeListening({
        user: { ...user, id: crypto.randomUUID() },
        messageId,
        claim,
      }),
    ).toBeNull();
  }, 60_000);

  it("keeps the time of the first Stop when the page sends it again", async () => {
    const user = await resolveTestAdminUser();
    const messageId = crypto.randomUUID();
    const runId = crypto.randomUUID();
    expect(await turnStoppedAt(user, [messageId, runId, null])).toBeNull();
    const before = Date.now();
    await stopMessage(user, messageId);
    const first = await turnStoppedAt(user, [messageId, runId]);
    expect(first?.getTime()).toBeGreaterThanOrEqual(before);
    await new Promise((resolve) => {
      setTimeout(resolve, 20);
    });
    await stopMessage(user, messageId);
    await stopMessage(user, runId);
    expect(await turnStoppedAt(user, [runId, messageId])).toEqual(first);
  }, 60_000);

  it("sees a thread that was stopped or taken over in the meantime", async () => {
    const user = await resolveTestAdminUser();
    const threadId = crypto.randomUUID();
    const runId = crypto.randomUUID();
    await db.insert(chatThreads).values({
      id: threadId,
      userId: user.id,
      leadId: user.leadId,
      title: "early stop test",
      rootFolderId: DefaultFolderId.PRIVATE,
      streamingState: ThreadStreamingState.STREAMING,
      streamingRunId: runId,
    });
    const check = () =>
      stoppedBeforeListening({
        user,
        messageId: null,
        claim: { threadId, runId },
      });
    try {
      expect(await check()).toBeNull();
      await db
        .update(chatThreads)
        .set({ streamingState: ThreadStreamingState.ABORTING })
        .where(eq(chatThreads.id, threadId));
      expect(await check()).toBe("cancel-request");
      // Another task parked or released the thread: nobody pressed Stop.
      for (const streamingState of [
        ThreadStreamingState.IDLE,
        ThreadStreamingState.WAITING,
      ]) {
        await db
          .update(chatThreads)
          .set({ streamingState })
          .where(eq(chatThreads.id, threadId));
        expect(await check()).toBeNull();
      }
      // A Stop that names only the thread still counts after its cleanup.
      await stopMessage(user, runId);
      expect(await check()).toBe("cancel-request");
      await db
        .update(chatThreads)
        .set({
          streamingState: ThreadStreamingState.STREAMING,
          streamingRunId: crypto.randomUUID(),
        })
        .where(eq(chatThreads.id, threadId));
      expect(await check()).toBe("replacement");
    } finally {
      await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
    }
  }, 60_000);
});
