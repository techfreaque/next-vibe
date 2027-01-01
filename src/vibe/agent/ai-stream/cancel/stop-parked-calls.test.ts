/**
 * Stop on a thread that waits for background calls. The result of such a call
 * can arrive much later and in another process: it must not wake the thread,
 * and a call that had already finished must keep its result.
 */

import { afterAll, beforeAll, expect, it, spyOn } from "bun:test";
import { eq, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { CallbackMode } from "next-vibe/execute-tool/constants";
import { TaskCompletion } from "next-vibe/execute-tool/repository/completion";
import { RevivalRepository } from "next-vibe/execute-tool/revival/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { cronTasks } from "next-vibe/tasks/cron/db";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { NotificationsRepository } from "@/notifications/repository";

import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../chat/enum";
import cancelEndpoints from "./definition";

const logger = createEndpointLogger(false, defaultLocale);
const threadId = crypto.randomUUID();
const calls = ["finished", "finished-here", "open-a", "open-b"].map((name) => ({
  callId: `stop-${name}-${threadId}`,
  toolMessageId: crypto.randomUUID(),
}));
const [finished, finishedHere, openA, openB] = calls;
/** A video its provider already makes, as a background call. */
const clip = {
  callId: `stop-clip-${threadId}`,
  toolMessageId: crypto.randomUUID(),
};
let admin: JwtPrivatePayloadType;

function arrive(callId: string): Promise<boolean> {
  return TaskCompletion.enableAndFireParkedResumeTask({
    taskId: callId,
    status: "completed",
    output: { answer: callId },
    locale: defaultLocale,
    logger,
    abortSignal: new AbortController().signal,
    expectedUserId: admin.id,
  });
}

/** A local tool that went on in the background reports its result. */
function finishHere(call: (typeof calls)[number]): Promise<void> {
  return TaskCompletion.handle({
    toolMessageId: call.toolMessageId,
    threadId,
    callbackMode: CallbackMode.WAKE_UP,
    status: "completed",
    output: { answer: call.callId },
    taskId: call.callId,
    modelId: null,
    skillId: null,
    favoriteId: null,
    leafMessageId: null,
    subAgentDepth: 0,
    ownerUser: admin,
    logger,
    directResumeLocale: defaultLocale,
    abortSignal: new AbortController().signal,
  });
}

async function toolCallOf(
  toolMessageId: string,
): Promise<{ status?: string; isStopped?: boolean; answer?: string }> {
  const [row] = await db
    .select({ metadata: chatMessages.metadata })
    .from(chatMessages)
    .where(eq(chatMessages.id, toolMessageId));
  const toolCall = row?.metadata?.toolCall;
  return {
    status: toolCall?.status,
    isStopped: toolCall?.isStopped,
    answer: JSON.stringify(toolCall?.result),
  };
}

const revive = spyOn(RevivalRepository, "resume").mockResolvedValue(
  success({ resumed: true, lastAiMessageId: null }),
);
const notify = spyOn(NotificationsRepository, "notify").mockResolvedValue(
  true,
);

beforeAll(async () => {
  admin = await resolveTestAdminUser();
  await db.insert(chatThreads).values({
    id: threadId,
    userId: admin.id,
    leadId: admin.leadId,
    title: "stop-parked-calls test",
    rootFolderId: DefaultFolderId.PRIVATE,
    streamingState: ThreadStreamingState.WAITING,
  });
  for (const { callId, toolMessageId } of [...calls, clip]) {
    await db.insert(chatMessages).values({
      id: toolMessageId,
      threadId,
      role: ChatMessageRole.TOOL,
      isAI: true,
      metadata: {
        toolCall: {
          toolCallId: callId,
          toolName: "execute-tool",
          args: callId === clip.callId ? { toolName: "generate_video" } : {},
          status: callId === clip.callId ? "pending" : "completed",
          result: { answer: "stored" },
          creditsUsed: 0,
          requiresConfirmation: false,
          isConfirmed: false,
          waitingForConfirmation: false,
        },
      },
    });
    await TaskCompletion.parkResumeStreamTask({
      taskId: callId,
      callbackMode: CallbackMode.WAKE_UP,
      threadId,
      toolMessageId,
      leafMessageId: null,
      modelId: null,
      skillId: null,
      favoriteId: null,
      subAgentDepth: 0,
      ownerUserId: admin.id,
      selfInstanceId: null,
      logger,
    });
  }
  await arrive(finished.callId);
  await finishHere(finishedHere);
});

afterAll(async () => {
  await db
    .delete(cronTasks)
    .where(sql`${cronTasks.taskInput}->>'threadId' = ${threadId}`);
  await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
  revive.mockRestore();
  notify.mockRestore();
});

it("keeps the thread quiet when results arrive after a Stop", async () => {
  expect(revive).toHaveBeenCalledTimes(2);

  const stop = await sendTestRequest({
    toolExecutionContext: undefined,
    endpoint: cancelEndpoints.POST,
    user: admin,
    data: { threadId },
  });
  expect(stop.success, JSON.stringify(stop)).toBe(true);

  for (const { callId, toolMessageId } of [openA, openB]) {
    expect(await toolCallOf(toolMessageId)).toEqual({
      status: "failed",
      isStopped: true,
      answer: undefined,
    });
    // `true`: the park owns this call, so nobody falls back to another revival.
    expect(await arrive(callId)).toBe(true);
  }
  await finishHere(openA);
  expect(revive).toHaveBeenCalledTimes(2);

  // The video is neither cancelled nor failed, and its file wakes nobody.
  expect(await toolCallOf(clip.toolMessageId)).toEqual({
    status: "pending",
    isStopped: true,
    answer: undefined,
  });
  await finishHere(clip);
  expect(revive).toHaveBeenCalledTimes(3);
  expect(revive.mock.calls[2]?.[0]).toMatchObject({
    turnStopped: true,
    wakeUpStatus: "completed",
    wakeUpResult: { answer: clip.callId },
  });
  const [input, ...rest] = revive.mock.calls[2] ?? [];
  revive.mockRestore();
  if (input) {
    const shown = await RevivalRepository.resume(input, ...rest);
    expect(shown.success && shown.data.resumed).toBe(false);
  }
  expect(await toolCallOf(clip.toolMessageId)).toEqual({
    status: "completed",
    isStopped: false,
    answer: JSON.stringify({ result: { answer: clip.callId } }),
  });

  // The calls that were over before the Stop are left as they were.
  for (const { toolMessageId } of [finished, finishedHere]) {
    expect(await toolCallOf(toolMessageId)).toEqual({
      status: "completed",
      isStopped: undefined,
      answer: '{"answer":"stored"}',
    });
  }
});
