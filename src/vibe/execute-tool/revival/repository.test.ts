import { afterAll, beforeAll, expect, it, spyOn } from "bun:test";
import { eq } from "drizzle-orm";

import { ChatModelId } from "../../agent/ai-stream/models";
import * as modalityResolver from "../../agent/ai-stream/repository/model-choice/modality-resolver";
import { ownedRunIds, releaseOwnedRun } from "../../agent/ai-stream/repository/run-state/run-heartbeat";
import { releaseRevivalSlot } from "../../agent/ai-stream/repository/run-state/stream";
import * as revival from "../../agent/ai-stream/repository/revival/revival";
import { drainHandoffTaskId, parkDrainHandoff } from "../../agent/ai-stream/repository/revival/drain-handoff";
import { chatMessages, chatThreads } from "../../agent/chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../agent/chat/enum";
import { DefaultFolderId } from "../../core/execution-context";
import { drainBackgroundWork } from "../../core/utils/background-work";
import * as drain from "../../platforms/web/drain";
import { defaultLocale } from "../../core/i18n/core/config";
import { ErrorResponseTypes, fail, success } from "../../core/route/response.schema";
import { db } from "../../database";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { users } from "../../identity/user/db";
import { createEndpointLogger } from "../../logger/server";
import { cronTasks } from "../../tasks/cron/db";
import { resolveTaskOwnerUser } from "../../tasks/cron/resolve-task-user";
import { scopedTranslation } from "./i18n";
import { RevivalRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const model = ChatModelId.UNCENSORED_LM_V1_2;
const owner: JwtPrivatePayloadType = {
  isPublic: false,
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.CUSTOMER],
};

beforeAll(async () => {
  await db.insert(users).values({
    id: owner.id,
    email: `revival-${owner.id}@example.test`,
    password: "unused",
    privateName: "Revival test",
    publicName: "Revival test",
    locale: defaultLocale,
  });
});

afterAll(async () => {
  await db.delete(users).where(eq(users.id, owner.id));
});

const scenarios: { mode: "wakeUp" | "wait"; superseded: boolean }[] = [
  { mode: "wakeUp", superseded: false },
  { mode: "wait", superseded: false },
  { mode: "wakeUp", superseded: true },
];

it("continues a parked tool batch once, using the existing leaf and remaining turn budget", async () => {
  const threadId = crypto.randomUUID();
  const leafMessageId = crypto.randomUUID();
  const runId = crypto.randomUUID();
  const resumeTaskId = drainHandoffTaskId(runId);
  const drainHandoff = { runId, remainingSteps: 3, remainingCredits: 1.25 };
  const finish = Promise.withResolvers<void>();
  const emit = spyOn(revival, "emitStreamFinished").mockImplementation(async () => {
    finish.resolve();
    return { delivered: false, relayed: false, dropped: true };
  });
  const resume = Promise.withResolvers<void>();
  const errorLog = spyOn(logger, "error");
  const fire = spyOn(revival, "fireWakeUpRevival").mockImplementation(async () => {
    await resume.promise;
    return fail({ message: t("errors.modelNotResolved"), errorType: ErrorResponseTypes.PAYMENT_REQUIRED });
  });
  try {
    await db.insert(chatThreads).values({
      id: threadId, title: "Drain checkpoint fixture", userId: owner.id,
      rootFolderId: DefaultFolderId.PRIVATE,
      streamingState: ThreadStreamingState.STREAMING,
      streamingRunId: runId,
    });
    await db.insert(chatMessages).values({
      id: leafMessageId, threadId, authorId: owner.id, role: ChatMessageRole.TOOL,
      metadata: { toolCall: { toolCallId: "completed", toolName: "describe_video", args: {}, status: "completed" } },
    });
    const config = { threadId, userId: owner.id, modelId: model, skillId: "default", leafMessageId };
    expect(await parkDrainHandoff({ ...config, drainHandoff: { ...drainHandoff, runId: crypto.randomUUID() } })).toBeNull();
    expect(await parkDrainHandoff({ ...config, drainHandoff })).toBeInstanceOf(Date);
    // On the second node drain, the previous revival's finally block still
    // holds this run ID, but the next peer now owns the right to claim it.
    expect(await releaseRevivalSlot(threadId, runId, logger, owner)).toBeNull();
    expect(await parkDrainHandoff({ ...config, drainHandoff })).toBeNull();
    const contenders = await Promise.all([0, 1].map(() => RevivalRepository.resume(
      { threadId, drainHandoff, resumeTaskId, subAgentDepth: 0 },
      owner, defaultLocale, logger, t, new AbortController().signal, 0,
    )));
    expect(contenders.filter((result) => result.success && result.data.resumed)).toHaveLength(1);
    expect(fire).toHaveBeenCalledTimes(1);
    expect(fire.mock.calls[0]?.[0]).toMatchObject({
      explicitParentMessageId: leafMessageId, turnStepLimitOverride: 3, turnCreditLimitOverride: 1.25,
    });
    resume.resolve();
    await finish.promise;
    expect(errorLog).not.toHaveBeenCalled();
    // The refusal ends the reply the person was reading: it stays in the thread.
    const cards = await db
      .select({ type: chatMessages.errorType, metadata: chatMessages.metadata })
      .from(chatMessages)
      .where(eq(chatMessages.parentId, leafMessageId));
    expect(cards).toHaveLength(1);
    expect(cards[0]?.type).toBe("402");
    expect(cards[0]?.metadata?.streamError?.status).toBe(402);
    const [settled] = await db.select({ state: chatThreads.streamingState, claim: chatThreads.streamingRunId })
      .from(chatThreads).where(eq(chatThreads.id, threadId));
    expect(settled).toEqual({ state: ThreadStreamingState.IDLE, claim: null });
  } finally {
    resume.resolve();
    errorLog.mockRestore();
    fire.mockRestore();
    emit.mockRestore();
    await db.delete(cronTasks).where(eq(cronTasks.id, resumeTaskId));
    await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
  }
});

it("takes an announced checkpoint over at once, never on the draining node", async () => {
  const threadId = crypto.randomUUID();
  const leafMessageId = crypto.randomUUID();
  const runId = crypto.randomUUID();
  const taskId = drainHandoffTaskId(runId);
  const draining = spyOn(drain, "isDrainRequested").mockReturnValue(true);
  const fire = spyOn(revival, "fireWakeUpRevival").mockResolvedValue(
    fail({ message: t("errors.modelNotResolved"), errorType: ErrorResponseTypes.PAYMENT_REQUIRED }),
  );
  const emit = spyOn(revival, "emitStreamFinished").mockResolvedValue({ delivered: false, relayed: false, dropped: true });
  try {
    await db.insert(chatThreads).values({
      id: threadId, title: "Announced drain fixture", userId: owner.id,
      rootFolderId: DefaultFolderId.PRIVATE,
      streamingState: ThreadStreamingState.STREAMING, streamingRunId: runId,
    });
    await db.insert(chatMessages).values({
      id: leafMessageId, threadId, authorId: owner.id, role: ChatMessageRole.TOOL,
      metadata: { toolCall: { toolCallId: "completed", toolName: "cortex-read", args: {}, status: "completed" } },
    });
    await parkDrainHandoff({
      threadId, userId: owner.id, modelId: model, skillId: "default", leafMessageId,
      drainHandoff: { runId, remainingSteps: 3, remainingCredits: 0 },
    });
    await RevivalRepository.resumeAnnouncedDrainHandoff(taskId, logger);
    expect(fire).not.toHaveBeenCalled();
    draining.mockReturnValue(false);
    // Creates the fixture account's lead once, before the two contenders race.
    await resolveTaskOwnerUser({ type: "user", userId: owner.id }, defaultLocale, logger);
    await Promise.all([0, 1].map(() => RevivalRepository.resumeAnnouncedDrainHandoff(taskId, logger)));
    expect(await drainBackgroundWork(10_000)).toBe(true);
    expect(fire).toHaveBeenCalledTimes(1);
    expect(fire.mock.calls[0]?.[0]).toMatchObject({ explicitParentMessageId: leafMessageId, turnStepLimitOverride: 3 });
    // The cron fallback finds the checkpoint taken.
    const late = await RevivalRepository.resume(
      { threadId, drainHandoff: { runId, remainingSteps: 3, remainingCredits: 0 }, resumeTaskId: taskId, subAgentDepth: 0 },
      owner, defaultLocale, logger, t, new AbortController().signal, 0,
    );
    expect(late.success && late.data.resumed).toBe(false);
    expect(fire).toHaveBeenCalledTimes(1);
  } finally {
    draining.mockRestore();
    fire.mockRestore();
    emit.mockRestore();
    await db.delete(cronTasks).where(eq(cronTasks.id, taskId));
    await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
  }
});

it("logs an error when deploy drain continuation fails with 5xx", async () => {
  const threadId = crypto.randomUUID();
  const leafMessageId = crypto.randomUUID();
  const runId = crypto.randomUUID();
  const resumeTaskId = drainHandoffTaskId(runId);
  const drainHandoff = { runId, remainingSteps: 2, remainingCredits: 1 };
  const finish = Promise.withResolvers<void>();
  const emit = spyOn(revival, "emitStreamFinished").mockImplementation(async () => {
    finish.resolve();
    return { delivered: false, relayed: false, dropped: true };
  });
  const errorLog = spyOn(logger, "error").mockImplementation(() => undefined);
  const fire = spyOn(revival, "fireWakeUpRevival").mockResolvedValue(
    fail({ message: t("errors.modelNotResolved"), errorType: ErrorResponseTypes.INTERNAL_ERROR }),
  );
  try {
    await db.insert(chatThreads).values({
      id: threadId, title: "Drain 5xx fixture", userId: owner.id,
      rootFolderId: DefaultFolderId.PRIVATE,
      streamingState: ThreadStreamingState.STREAMING,
      streamingRunId: runId,
    });
    await db.insert(chatMessages).values({
      id: leafMessageId, threadId, authorId: owner.id, role: ChatMessageRole.TOOL,
      metadata: { toolCall: { toolCallId: "completed", toolName: "describe_video", args: {}, status: "completed" } },
    });
    expect(await parkDrainHandoff({
      threadId, userId: owner.id, modelId: model, skillId: "default", leafMessageId, drainHandoff,
    })).toBeInstanceOf(Date);
    const result = await RevivalRepository.resume(
      { threadId, drainHandoff, resumeTaskId, subAgentDepth: 0 },
      owner, defaultLocale, logger, t, new AbortController().signal, 0,
    );
    expect(result.success && result.data.resumed).toBe(true);
    await finish.promise;
    expect(errorLog).toHaveBeenCalledWith(
      "[Revival] Deploy drain continuation failed",
      expect.objectContaining({
        threadId,
        runId,
        errorType: ErrorResponseTypes.INTERNAL_ERROR.errorKey,
      }),
    );
  } finally {
    errorLog.mockRestore();
    fire.mockRestore();
    emit.mockRestore();
    await db.delete(cronTasks).where(eq(cronTasks.id, resumeTaskId));
    await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
  }
});

it.each(scenarios)("settles a refused revival claim %j", async ({ mode, superseded }) => {
  const threadId = crypto.randomUUID();
  const messageId = crypto.randomUUID();
  const newerRunId = crypto.randomUUID();
  const newHeartbeat = new Date();
  let claimRunId: string | null = null;
  const resolveModel = spyOn(modalityResolver, "resolveModelSkill").mockResolvedValue(
    success({ model, skill: "default", favoriteConfig: null }),
  );
  const finish = spyOn(revival, "emitStreamFinished").mockResolvedValue({
    delivered: false,
    relayed: false,
    dropped: true,
  });
  const fire = spyOn(revival, "fireWakeUpRevival").mockImplementation(async () => {
    const [claimed] = await db
      .select({ runId: chatThreads.streamingRunId })
      .from(chatThreads)
      .where(eq(chatThreads.id, threadId));
    claimRunId = claimed?.runId ?? null;
    expect(ownedRunIds().some((runId) => runId === claimRunId)).toBe(true);
    if (superseded) {
      await db
        .update(chatThreads)
        .set({
          streamingRunId: newerRunId,
          streamingHeartbeatAt: newHeartbeat,
        })
        .where(eq(chatThreads.id, threadId));
    }
    return fail({
      message: t("errors.modelNotResolved"),
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    });
  });
  try {
    await db.insert(chatThreads).values({
      id: threadId,
      userId: owner.id,
      title: "Synthetic revival",
      rootFolderId: DefaultFolderId.PRIVATE,
      streamingState: ThreadStreamingState.WAITING,
    });
    await db.insert(chatMessages).values({
      id: messageId,
      threadId,
      role: ChatMessageRole.TOOL,
      authorId: owner.id,
      metadata: {
        toolCall: { toolCallId: "fixture-await", toolName: "await-task", args: {} },
      },
    });
    const result = await RevivalRepository.resume(
      {
        threadId,
        modelId: model,
        callbackMode: mode,
        wakeUpToolMessageId: messageId,
        wakeUpResult: { status: "completed" },
        wakeUpStatus: "completed",
        subAgentDepth: 0,
      },
      owner,
      defaultLocale,
      logger,
      t,
      new AbortController().signal,
      0,
    );

    expect(result).toMatchObject({ success: true, data: { resumed: false } });
    expect(fire).toHaveBeenCalledTimes(1);
    expect(claimRunId).not.toBeNull();
    expect(ownedRunIds().some((runId) => runId === claimRunId)).toBe(false);
    const [settled] = await db
      .select({
        state: chatThreads.streamingState,
        runId: chatThreads.streamingRunId,
        heartbeat: chatThreads.streamingHeartbeatAt,
      })
      .from(chatThreads)
      .where(eq(chatThreads.id, threadId));
    expect(settled).toEqual(
      superseded
        ? { state: ThreadStreamingState.STREAMING, runId: newerRunId, heartbeat: newHeartbeat }
        : { state: ThreadStreamingState.IDLE, runId: null, heartbeat: null },
    );
    expect(finish).toHaveBeenCalledTimes(superseded ? 0 : 1);
  } finally {
    if (claimRunId) {
      releaseOwnedRun(claimRunId);
    }
    fire.mockRestore();
    finish.mockRestore();
    resolveModel.mockRestore();
    await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
  }
});
