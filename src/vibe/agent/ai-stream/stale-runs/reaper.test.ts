/**
 * Stale-run reaper.
 *
 * Regression for prod (11 threads stuck 'streaming' 2026-07-08..2026-11-12):
 * a deploy recreated the app mid-answer, the dead process kept its claim, the
 * thread spun forever and every new message queued behind a run that no longer
 * existed. The reaper must free exactly those threads and never a live one,
 * including a live run on the other HA node (shared DB, heartbeat).
 */

import { and, eq, inArray, sql } from "drizzle-orm";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../chat/enum";
import messagesDefinition from "../../chat/threads/[threadId]/messages/definition";
import { StreamErrorType } from "../repository/run-state/constants";
import {
  beatOwnedRuns,
  registerOwnedRun,
  releaseOwnedRun,
} from "../repository/run-state/run-heartbeat";
import {
  type ProcessQueuedFn,
  type SeenLeases,
  type StaleRunCandidate,
  StaleRunReaperRepository,
} from "./repository";

import { CHAT_RUN_HEARTBEAT_MS, CHAT_RUN_LEASE_MS } from "./constants";
import { startStaleRunWorker } from "./worker";

const logger = createEndpointLogger(false, defaultLocale);
const MIN = 60_000;
const ago = (minutes: number): Date => new Date(Date.now() - minutes * MIN);

const LOCAL_MIN = 10;
const REMOTE_MIN = 30;
const cutoffs = (): { local: Date; remote: Date } => ({
  local: ago(LOCAL_MIN),
  remote: ago(REMOTE_MIN),
});

interface ThreadSpec {
  heartbeatAt: Date | null;
  updatedAt: Date;
  loopInstanceId?: string;
  state?: ThreadStreamingState;
  /** Last message write (assistant partial answer). */
  lastMessageAt: Date;
  /** Minutes ago the user queued a message behind the run. */
  queuedMinutesAgo?: number;
}

describe("stale-run reaper", () => {
  let admin: JwtPrivatePayloadType;
  const ids = {
    stale: crypto.randomUUID(),
    liveLocal: crypto.randomUUID(),
    livePeerOldCode: crypto.randomUUID(),
    remoteLive: crypto.randomUUID(),
    remoteStale: crypto.randomUUID(),
    concurrent: crypto.randomUUID(),
    queued: crypto.randomUUID(),
    queuedLongAgo: crypto.randomUUID(),
    beating: crypto.randomUUID(),
    deadStart: crypto.randomUUID(),
    notStarted: crypto.randomUUID(),
  };
  const allIds = Object.values(ids);
  const runIdOf = (threadId: string): string => `run-${threadId}`;
  const assistantIdOf = new Map<string, string>();

  async function seedThread(threadId: string, spec: ThreadSpec): Promise<void> {
    await db.insert(chatThreads).values({
      id: threadId,
      userId: admin.id,
      leadId: admin.leadId,
      title: "stale-run reaper test",
      rootFolderId: DefaultFolderId.PRIVATE,
      streamingState: spec.state ?? ThreadStreamingState.STREAMING,
      streamingRunId: spec.loopInstanceId ? null : runIdOf(threadId),
      streamingHeartbeatAt: spec.heartbeatAt,
      loopInstanceId: spec.loopInstanceId ?? null,
      createdAt: spec.updatedAt,
      updatedAt: spec.updatedAt,
    });
    const userMessageId = crypto.randomUUID();
    const assistantId = crypto.randomUUID();
    assistantIdOf.set(threadId, assistantId);
    await db.insert(chatMessages).values([
      {
        id: userMessageId,
        threadId,
        role: ChatMessageRole.USER,
        content: "question",
        authorId: admin.id,
        createdAt: spec.updatedAt,
        updatedAt: spec.updatedAt,
      },
      {
        id: assistantId,
        threadId,
        role: ChatMessageRole.ASSISTANT,
        content: "partial answer that was being writ",
        parentId: userMessageId,
        isAI: true,
        metadata: { isStreaming: true },
        createdAt: new Date(spec.updatedAt.getTime() + 1000),
        updatedAt: spec.lastMessageAt,
      },
    ]);
    if (spec.queuedMinutesAgo !== undefined) {
      // A user waiting on the dead run is not run activity.
      const queuedAt = ago(spec.queuedMinutesAgo);
      await db.insert(chatMessages).values({
        id: crypto.randomUUID(),
        threadId,
        role: ChatMessageRole.USER,
        content: "anyone there?",
        authorId: admin.id,
        metadata: { isQueued: true },
        createdAt: queuedAt,
        updatedAt: queuedAt,
      });
    }
  }

  async function candidateFor(
    threadId: string,
  ): Promise<StaleRunCandidate | undefined> {
    const all = await StaleRunReaperRepository.findCandidates(cutoffs(), 1000);
    return all.find((c) => c.id === threadId);
  }

  async function threadRow(threadId: string): Promise<{
    state: ThreadStreamingState;
    runId: string | null;
  }> {
    const [row] = await db
      .select({
        state: chatThreads.streamingState,
        runId: chatThreads.streamingRunId,
      })
      .from(chatThreads)
      .where(eq(chatThreads.id, threadId));
    if (!row) {
      return { state: ThreadStreamingState.IDLE, runId: "missing" };
    }
    return row;
  }

  async function interruptions(threadId: string): Promise<
    Array<{
      parentId: string | null;
      errorType: string | null;
    }>
  > {
    return db
      .select({
        parentId: chatMessages.parentId,
        errorType: chatMessages.errorType,
      })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.threadId, threadId),
          eq(chatMessages.role, ChatMessageRole.ERROR),
        ),
      );
  }

  const noQueue: ProcessQueuedFn = () => Promise.resolve(false);

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    // Owner died 20 min ago: no beat since.
    await seedThread(ids.stale, {
      heartbeatAt: ago(20),
      updatedAt: ago(25),
      lastMessageAt: ago(0.2),
    });
    // Live on this or the peer node: beat a minute ago (long silent answer).
    await seedThread(ids.liveLocal, {
      heartbeatAt: ago(1),
      updatedAt: ago(14),
      lastMessageAt: ago(14),
    });
    // Peer node still on pre-heartbeat code: no beat, but writing right now.
    await seedThread(ids.livePeerOldCode, {
      heartbeatAt: null,
      updatedAt: ago(12),
      lastMessageAt: ago(0.2),
    });
    // Live relay: no relayed messages within the stale window, but its owner beats.
    await seedThread(ids.remoteLive, {
      heartbeatAt: ago(1),
      updatedAt: ago(120),
      lastMessageAt: ago(120),
      loopInstanceId: "test-peer",
    });
    // Loop on another instance, nothing relayed for 2 hours.
    await seedThread(ids.remoteStale, {
      heartbeatAt: null,
      updatedAt: ago(120),
      lastMessageAt: ago(120),
      loopInstanceId: "test-peer",
    });
    await seedThread(ids.concurrent, {
      heartbeatAt: ago(30),
      updatedAt: ago(31),
      lastMessageAt: ago(30),
      state: ThreadStreamingState.ABORTING,
    });
    await seedThread(ids.queued, {
      heartbeatAt: ago(15),
      updatedAt: ago(16),
      lastMessageAt: ago(15),
      queuedMinutesAgo: 0,
    });
    // Queue abandoned three days ago: freed, but not replayed.
    await seedThread(ids.queuedLongAgo, {
      heartbeatAt: ago(4400),
      updatedAt: ago(4400),
      lastMessageAt: ago(4400),
      queuedMinutesAgo: 4320,
    });
    await seedThread(ids.deadStart, {
      heartbeatAt: ago(13),
      updatedAt: ago(14),
      lastMessageAt: ago(13),
    });
    await seedThread(ids.notStarted, {
      heartbeatAt: ago(13),
      updatedAt: ago(14),
      lastMessageAt: ago(13),
    });
    await seedThread(ids.beating, {
      heartbeatAt: ago(40),
      updatedAt: ago(41),
      lastMessageAt: ago(40),
    });
  });

  afterAll(async () => {
    releaseOwnedRun(runIdOf(ids.beating));
    await db.delete(chatMessages).where(inArray(chatMessages.threadId, allIds));
    await db.delete(chatThreads).where(inArray(chatThreads.id, allIds));
  });

  it("selects only the dead runs (dry run changes nothing)", async () => {
    const res = await StaleRunReaperRepository.reap(
      {
        localThresholdMinutes: LOCAL_MIN,
        remoteThresholdMinutes: REMOTE_MIN,
        batchSize: 1000,
        dryRun: true,
      },
      logger,
      defaultLocale,
      noQueue,
    );
    expect(res.success, JSON.stringify(res)).toBe(true);
    if (!res.success) {
      return;
    }
    const listed = new Set(res.data.threadIds.split(", "));
    expect(listed.has(ids.stale)).toBe(true);
    expect(listed.has(ids.remoteStale)).toBe(true);
    expect(listed.has(ids.concurrent)).toBe(true);
    expect(listed.has(ids.queued)).toBe(true);
    expect(listed.has(ids.liveLocal)).toBe(false);
    expect(listed.has(ids.livePeerOldCode)).toBe(false);
    expect(listed.has(ids.remoteLive)).toBe(false);
    expect((await threadRow(ids.stale)).state).toBe(
      ThreadStreamingState.STREAMING,
    );
  });

  it("reaps a dead local run: keeps the partial answer, marks it interrupted", async () => {
    const candidate = await candidateFor(ids.stale);
    expect(candidate).toBeDefined();
    if (!candidate) {
      return;
    }
    const warn = vi.fn<typeof logger.warn>();
    const result = await StaleRunReaperRepository.reapThread(
      candidate,
      cutoffs(),
      defaultLocale,
      { ...logger, warn },
      noQueue,
    );
    expect(result.outcome).toBe("reaped");
    expect(warn).toHaveBeenCalledWith(
      "[StaleRuns] Reaped stale streaming run",
      expect.objectContaining({
        streamFailureEvidence: expect.objectContaining({
          latestTurnMessageRole: ChatMessageRole.ASSISTANT,
          latestTurnMessageUpdatedAt: expect.any(String),
          previousClaimPresent: true,
        }),
      }),
    );

    const row = await threadRow(ids.stale);
    expect(row.state).toBe(ThreadStreamingState.IDLE);
    expect(row.runId).toBeNull();

    const [assistant] = await db
      .select({
        content: chatMessages.content,
        metadata: chatMessages.metadata,
      })
      .from(chatMessages)
      .where(eq(chatMessages.id, assistantIdOf.get(ids.stale) ?? ""));
    expect(assistant?.content).toBe("partial answer that was being writ");
    expect(assistant?.metadata?.isStreaming).toBe(false);

    const errors = await interruptions(ids.stale);
    expect(errors).toHaveLength(1);
    expect(errors[0]?.parentId).toBe(assistantIdOf.get(ids.stale));
    // The column is what a reload renders from.
    expect(errors[0]?.errorType).toBe(StreamErrorType.STREAM_OWNER_LOST);

    // Swept again: nothing left to do.
    expect(await candidateFor(ids.stale)).toBeUndefined();
  });

  it("never touches a live run (recent heartbeat or recent writes)", async () => {
    for (const threadId of [
      ids.liveLocal,
      ids.livePeerOldCode,
      ids.remoteLive,
    ]) {
      expect(await candidateFor(threadId)).toBeUndefined();
      // Even a forged candidate loses the CAS: staleness is re-checked there.
      const forged: StaleRunCandidate = {
        id: threadId,
        streamingState: ThreadStreamingState.STREAMING,
        streamingRunId: threadId === ids.remoteLive ? null : runIdOf(threadId),
        loopInstanceId: threadId === ids.remoteLive ? "test-peer" : null,
        userId: admin.id,
        leadId: admin.leadId,
        rootFolderId: DefaultFolderId.PRIVATE,
      };
      const result = await StaleRunReaperRepository.reapThread(
        forged,
        cutoffs(),
        defaultLocale,
        logger,
        noQueue,
      );
      expect(result.outcome).toBe("lost");
      const row = await threadRow(threadId);
      expect(row.state).toBe(ThreadStreamingState.STREAMING);
      expect(await interruptions(threadId)).toHaveLength(0);
    }
  });

  it("reaps a remote loop that went silent", async () => {
    const candidate = await candidateFor(ids.remoteStale);
    expect(candidate).toBeDefined();
    if (!candidate) {
      return;
    }
    const result = await StaleRunReaperRepository.reapThread(
      candidate,
      cutoffs(),
      defaultLocale,
      logger,
      noQueue,
    );
    expect(result.outcome).toBe("reaped");
    expect((await threadRow(ids.remoteStale)).state).toBe(
      ThreadStreamingState.IDLE,
    );
  });

  it("concurrent reapers reap once", async () => {
    const candidate = await candidateFor(ids.concurrent);
    expect(candidate).toBeDefined();
    if (!candidate) {
      return;
    }
    const results = await Promise.all(
      [0, 1, 2].map(() =>
        StaleRunReaperRepository.reapThread(
          candidate,
          cutoffs(),
          defaultLocale,
          logger,
          noQueue,
        ),
      ),
    );
    const outcomes = results.map((r) => r.outcome).toSorted();
    expect(outcomes).toEqual(["lost", "lost", "reaped"]);
    expect(await interruptions(ids.concurrent)).toHaveLength(1);
    expect((await threadRow(ids.concurrent)).state).toBe(
      ThreadStreamingState.IDLE,
    );
  });

  it("starts the queued message once the thread is free", async () => {
    const candidate = await candidateFor(ids.queued);
    expect(candidate).toBeDefined();
    if (!candidate) {
      return;
    }
    const started: Array<{ threadId: string; stateAtStart: string }> = [];
    const processQueued: ProcessQueuedFn = async ({ threadId }) => {
      // The real processor starts a normal stream: it must find the thread
      // idle (not queue again behind the dead run).
      started.push({
        threadId,
        stateAtStart: (await threadRow(threadId)).state,
      });
      return true;
    };
    const result = await StaleRunReaperRepository.reapThread(
      candidate,
      cutoffs(),
      defaultLocale,
      logger,
      processQueued,
    );
    expect(result).toEqual({ outcome: "reaped", queuedStarted: true });
    expect(started).toEqual([
      { threadId: ids.queued, stateAtStart: ThreadStreamingState.IDLE },
    ]);
    // The interruption goes after the dead turn, not after the queued message.
    const errors = await interruptions(ids.queued);
    expect(errors).toHaveLength(1);
    expect(errors[0]?.parentId).toBe(assistantIdOf.get(ids.queued));
  });

  it("starts a message again whose own start died, without an interruption", async () => {
    const threadId = ids.deadStart;
    const [question] = await db
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.threadId, threadId),
          eq(chatMessages.role, ChatMessageRole.USER),
        ),
      );
    // Queued behind the finished answer, taken, and the process died there.
    const waitingId = crypto.randomUUID();
    await db.insert(chatMessages).values({
      id: waitingId,
      threadId,
      role: ChatMessageRole.USER,
      content: "sent while it was running",
      parentId: assistantIdOf.get(threadId) ?? question?.id,
      authorId: admin.id,
      metadata: { startingRunId: runIdOf(threadId), startAttempts: 1 },
      createdAt: ago(12),
      updatedAt: ago(12),
    });
    const candidate = await candidateFor(threadId);
    expect(candidate).toBeDefined();
    if (!candidate) {
      return;
    }
    const result = await StaleRunReaperRepository.reapThread(
      candidate,
      cutoffs(),
      defaultLocale,
      logger,
      () => Promise.resolve(true),
    );
    expect(result).toEqual({ outcome: "reaped", queuedStarted: true });
    expect(await interruptions(threadId)).toEqual([]);
    const [waiting] = await db
      .select({ metadata: chatMessages.metadata })
      .from(chatMessages)
      .where(eq(chatMessages.id, waitingId));
    expect(waiting?.metadata?.isQueued).toBe(true);
  });

  it("says that no answer started when the run died before writing", async () => {
    const threadId = ids.notStarted;
    await db
      .delete(chatMessages)
      .where(eq(chatMessages.id, assistantIdOf.get(threadId) ?? ""));
    const candidate = await candidateFor(threadId);
    expect(candidate).toBeDefined();
    if (!candidate) {
      return;
    }
    const result = await StaleRunReaperRepository.reapThread(
      candidate,
      cutoffs(),
      defaultLocale,
      logger,
      noQueue,
    );
    expect(result.outcome).toBe("reaped");
    expect(
      (await interruptions(threadId)).map(({ errorType }) => errorType),
    ).toEqual([StreamErrorType.STREAM_OWNER_LOST]);
  });

  it("does not replay a queue abandoned long ago", async () => {
    const candidate = await candidateFor(ids.queuedLongAgo);
    expect(candidate).toBeDefined();
    if (!candidate) {
      return;
    }
    let calls = 0;
    const result = await StaleRunReaperRepository.reapThread(
      candidate,
      cutoffs(),
      defaultLocale,
      logger,
      () => {
        calls++;
        return Promise.resolve(true);
      },
    );
    expect(result).toEqual({ outcome: "reaped", queuedStarted: false });
    expect(calls).toBe(0);
    expect((await threadRow(ids.queuedLongAgo)).state).toBe(
      ThreadStreamingState.IDLE,
    );
  });

  describe("an expired lease", () => {
    let threadId: string;
    let seen: SeenLeases;
    const lookAfter = async (ms: number): Promise<string | null> => {
      await Bun.sleep(ms);
      await StaleRunReaperRepository.reapExpiredLeases(
        defaultLocale,
        logger,
        seen,
      );
      // Test files share a database: another one's sweep may win the claim and
      // still be ending the turn.
      const deadline = Date.now() + 10_000;
      let { runId } = await threadRow(threadId);
      while (
        runId !== null &&
        runId !== runIdOf(threadId) &&
        Date.now() < deadline
      ) {
        await Bun.sleep(50);
        ({ runId } = await threadRow(threadId));
      }
      return runId;
    };

    beforeEach(async () => {
      threadId = crypto.randomUUID();
      allIds.push(threadId);
      seen = new Map();
      await seedThread(threadId, {
        heartbeatAt: new Date(Date.now() - CHAT_RUN_LEASE_MS - 1000),
        updatedAt: ago(1),
        lastMessageAt: ago(1),
      });
      await db
        .update(chatThreads)
        .set({ streamingHeartbeatRunId: runIdOf(threadId) })
        .where(eq(chatThreads.id, threadId));
    });

    it("is taken when a second look a beat later finds the same heartbeat", async () => {
      expect(await lookAfter(0)).toBe(runIdOf(threadId));
      expect(await lookAfter(0)).toBe(runIdOf(threadId));
      expect(await lookAfter(CHAT_RUN_HEARTBEAT_MS)).toBeNull();
      expect(await interruptions(threadId)).toHaveLength(1);
    });

    it("is spared when its owner beat in between, also if that lease ends", async () => {
      expect(await lookAfter(0)).toBe(runIdOf(threadId));
      await db
        .update(chatThreads)
        .set({
          streamingHeartbeatAt: new Date(Date.now() - CHAT_RUN_LEASE_MS - 500),
        })
        .where(eq(chatThreads.id, threadId));
      expect(await lookAfter(CHAT_RUN_HEARTBEAT_MS)).toBe(runIdOf(threadId));
    });

    it("needs two new looks after a sweep that could not read", async () => {
      expect(await lookAfter(0)).toBe(runIdOf(threadId));
      const outage = vi
        .spyOn(StaleRunReaperRepository, "findCandidates")
        .mockRejectedValueOnce(new Error("no database"));
      await expect(lookAfter(CHAT_RUN_HEARTBEAT_MS)).rejects.toThrow();
      outage.mockRestore();
      expect(await lookAfter(0)).toBe(runIdOf(threadId));
      expect(await lookAfter(CHAT_RUN_HEARTBEAT_MS)).toBeNull();
    });

    it("is not taken by the slow sweep, which looks only once", async () => {
      expect(await candidateFor(threadId)).toBeUndefined();
    });

    it("is taken at first sight when its server gave the turn away", async () => {
      await db
        .update(chatMessages)
        .set({
          metadata: sql`jsonb_build_object('turnRun', jsonb_build_object('runId', ${runIdOf(threadId)}::text, 'handedOverAt', ${new Date().toISOString()}::text))`,
        })
        .where(
          and(
            eq(chatMessages.threadId, threadId),
            eq(chatMessages.role, ChatMessageRole.USER),
          ),
        );
      expect(await lookAfter(0)).toBeNull();
    });
  });

  it("a run whose owner keeps beating is never a candidate", async () => {
    expect(await candidateFor(ids.beating)).toBeDefined();
    registerOwnedRun(runIdOf(ids.beating), ids.beating, logger);
    await beatOwnedRuns();
    expect(await candidateFor(ids.beating)).toBeUndefined();
  });
});

it("a second process serves the partial answer and one error after SIGKILL", async () => {
  const admin = await resolveTestAdminUser();
  const threadId = crypto.randomUUID();
  const questionId = crypto.randomUUID();
  const answerId = crypto.randomUUID();
  await db.insert(chatThreads).values({
    id: threadId,
    userId: admin.id,
    title: "Process failure test",
    rootFolderId: DefaultFolderId.PRIVATE,
  });
  const receiver = new AbortController();
  const writer = Bun.spawn([
    process.execPath, "--no-env-file", "--preload",
    "./src/vibe/tooling/testing/child-process-preload.ts", "--eval",
    `
      import { db } from "./src/vibe/database";
      import { chatMessages } from "./src/vibe/agent/chat/db";
      import { ChatMessageRole } from "./src/vibe/agent/chat/enum";
      import { admitSend } from "./src/vibe/agent/ai-stream/repository/intake/turn-admission";
      import { createEndpointLogger } from "./src/vibe/logger/server";
      import { defaultLocale } from "./src/vibe/core/i18n/core/config";
      const logger = createEndpointLogger(false, defaultLocale);
      const threadId = "${threadId}";
      if (await admitSend(threadId, logger) === "wait") process.exit(1);
      await db.insert(chatMessages).values([
        { id: "${questionId}", threadId, role: ChatMessageRole.USER, content: "Question", authorId: "${admin.id}" },
        { id: "${answerId}", threadId, role: ChatMessageRole.ASSISTANT, parentId: "${questionId}", content: "Part of an answer", isAI: true, metadata: { isStreaming: true } },
      ]);
      process.stdout.write("WRITING\\n");
      setInterval(() => {}, 1_000);
    `,
  ], { stdout: "pipe", stderr: "inherit" });
  try {
    const reader = writer.stdout.getReader();
    try {
      let output = "";
      while (!output.includes("WRITING\n")) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }
        output += new TextDecoder().decode(value);
      }
      expect(output).toContain("WRITING\n");
    } finally {
      reader.releaseLock();
    }

    startStaleRunWorker(defaultLocale, logger, receiver.signal);
    await Bun.sleep(CHAT_RUN_LEASE_MS + CHAT_RUN_HEARTBEAT_MS);
    const readPage = () => sendTestRequest({
      endpoint: messagesDefinition.GET,
      user: admin,
      urlPathParams: { threadId },
      data: { rootFolderId: DefaultFolderId.PRIVATE },
      toolExecutionContext: undefined,
    });
    expect(await readPage()).toMatchObject({
      success: true,
      data: { streamingState: ThreadStreamingState.STREAMING },
    });

    writer.kill("SIGKILL");
    await writer.exited;
    const deadline = Date.now() + CHAT_RUN_LEASE_MS + 4 * CHAT_RUN_HEARTBEAT_MS;
    let page = await readPage();
    while (page.success && page.data.streamingState !== ThreadStreamingState.IDLE && Date.now() < deadline) {
      await Bun.sleep(200);
      page = await readPage();
    }
    expect(page).toMatchObject({
      success: true,
      data: {
        streamingState: ThreadStreamingState.IDLE,
        messages: expect.arrayContaining([
          expect.objectContaining({ id: answerId, content: "Part of an answer", metadata: expect.objectContaining({ isStreaming: false }) }),
          expect.objectContaining({ parentId: answerId, errorType: StreamErrorType.STREAM_OWNER_LOST }),
        ]),
      },
    });
    const errors = await db.select({ id: chatMessages.id }).from(chatMessages)
      .where(and(eq(chatMessages.threadId, threadId), eq(chatMessages.role, ChatMessageRole.ERROR)));
    expect(errors).toHaveLength(1);
  } finally {
    receiver.abort();
    if (writer.exitCode === null) {
      writer.kill("SIGKILL");
    }
    await writer.exited;
    await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
  }
}, 60_000);
