import { afterAll, beforeAll, expect, it, spyOn } from "bun:test";
import { eq } from "drizzle-orm";

import { ChatModelId } from "../../agent/ai-stream/models";
import * as modalityResolver from "../../agent/ai-stream/repository/core/modality-resolver";
import { ownedRunIds, releaseOwnedRun } from "../../agent/ai-stream/repository/core/run-heartbeat";
import * as revival from "../../agent/ai-stream/repository/revival/revival";
import { chatMessages, chatThreads } from "../../agent/chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../agent/chat/enum";
import { DefaultFolderId } from "../../core/execution-context";
import { defaultLocale } from "../../core/i18n/core/config";
import { ErrorResponseTypes, fail, success } from "../../core/route/response.schema";
import { db } from "../../database";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { users } from "../../identity/user/db";
import { createEndpointLogger } from "../../logger/server";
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
