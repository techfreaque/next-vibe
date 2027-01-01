import { CHAT_RUN_HEARTBEAT_MS } from "../../../ai-stream/stale-runs/constants";
import { type SeenLeases, StaleRunReaperRepository } from "../../../ai-stream/stale-runs/repository";
import { afterAll, beforeAll, expect, it, spyOn } from "bun:test";

import { and, eq, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { cronTasks } from "next-vibe/tasks/cron/db";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { creditTransactions } from "@/credits/db";
import { cancelRepository } from "../../../ai-stream/cancel/repository";
import { scopedTranslation as cancelTranslation } from "../../../ai-stream/cancel/i18n";
import { ChatModelId } from "../../../ai-stream/models";
import { AiStreamRepository } from "../../../ai-stream/repository";
import { takeNextQueued } from "../../../ai-stream/repository/intake/turn-admission";
import { releaseThreadRun } from "../../../ai-stream/repository/run-state/streaming-state";
import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import { getStorageAdapter } from "../../../chat/storage";
import { ApiProvider } from "../../../models/models";
import { VideoGenModelId } from "../../video-generation/models";
import { mediaCallJobs } from "./db";
import { MEDIA_KIND_ALIAS } from "./park";
import { MediaCallJobsRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const model = VideoGenModelId.HAILUO_2_3_FAST_I2V;
let user: JwtPrivatePayloadType;
const threads: string[] = [];

beforeAll(async () => {
  const account = await createTestUser(`media-restart-${crypto.randomUUID()}@example.com`);
  if (account.success) {
    user = account.data.user;
  }
  expect(account.success).toBe(true);
});

afterAll(async () => {
  for (const id of threads) {
    const jobs = await db.select().from(mediaCallJobs).where(eq(mediaCallJobs.threadId, id));
    for (const job of jobs) {
      if (job.outcome?.file) {
        await getStorageAdapter().deleteFile(job.outcome.file.fileId, id);
      }
    }
    await db.delete(cronTasks).where(sql`${cronTasks.taskInput}->>'threadId' = ${id}`);
    await db.delete(chatThreads).where(eq(chatThreads.id, id));
  }
  if (user) {
    await deleteTestUser(user.id);
  }
});

async function submitInFirstProcess(leaveGracefully: boolean): Promise<{
  id: string;
  threadId: string;
  messageId: string;
  providerJobId: string;
}> {
  const threadId = crypto.randomUUID();
  const messageId = crypto.randomUUID();
  const runId = crypto.randomUUID();
  const providerJobId = crypto.randomUUID();
  threads.push(threadId);
  await db.insert(chatThreads).values({
    id: threadId,
    userId: user.id,
    leadId: user.leadId,
    title: "Video recovery test",
    rootFolderId: DefaultFolderId.PRIVATE,
    streamingState: ThreadStreamingState.STREAMING,
    streamingRunId: runId,
    streamingHeartbeatAt: new Date(),
  });
  await db.insert(chatMessages).values({
    id: messageId,
    threadId,
    role: ChatMessageRole.TOOL,
    model: ChatModelId.GPT_5_MINI,
    skill: "default",
    isAI: true,
    metadata: {
      toolCall: {
        toolCallId: crypto.randomUUID(),
        toolName: MEDIA_KIND_ALIAS.video,
        args: {},
        status: "pending",
        creditsUsed: 0,
        requiresConfirmation: false,
        isConfirmed: false,
        waitingForConfirmation: false,
      },
    },
  });
  const context = {
    rootFolderId: DefaultFolderId.PRIVATE,
    threadId,
    streamRunId: runId,
    enclosingCall: { toolMessageId: messageId },
  };
  const submitter = Bun.spawn([process.execPath, "--no-env-file", "--preload", "./src/vibe/tooling/testing/child-process-preload.ts", "--eval", `
    import { LiveMediaCall } from "./src/vibe/agent/media/media-studio/call-jobs/live-call";
    import { rootlessToolExecutionContext } from "./src/vibe/core/execution-context";
    import { createEndpointLogger } from "./src/vibe/logger/server";
    const locale = ${JSON.stringify(defaultLocale)};
    const call = new LiveMediaCall({
      kind: "video",
      user: ${JSON.stringify(user)},
      locale,
      logger: createEndpointLogger(false, locale),
      toolExecutionContext: { ...rootlessToolExecutionContext(), ...${JSON.stringify(context)} },
    });
    call.quoted({ credits: 1, modelId: ${JSON.stringify(model)} });
    const accept = () => call.accepted(${JSON.stringify(providerJobId)}, ${JSON.stringify(ApiProvider.MODELSLAB)});
    if (${JSON.stringify(leaveGracefully)}) {
      const { markProcessEnding } = await import("./src/vibe/platforms/web/drain");
      const { trackActiveRun, activeRunCount } = await import("./src/vibe/agent/ai-stream/repository/run-state/active-loops");
      markProcessEnding();
      await trackActiveRun({ id: ${JSON.stringify(runId)}, kind: "media" }, () => call.run(async () => {
        await accept();
        await call.betweenPolls();
        throw new Error("The old process must not poll the accepted provider job");
      }));
      console.log("DRAIN " + activeRunCount());
    } else {
      await accept();
    }
    process.stdout.write("RECEIPT\\n");
    setInterval(() => {}, 1_000);
  `], { stdout: "pipe", stderr: "inherit" });
  try {
    const reader = submitter.stdout.getReader();
    let output = "";
    while (!output.includes("RECEIPT\n")) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      output += new TextDecoder().decode(value);
    }
    expect(output).toContain("RECEIPT\n");
    if (leaveGracefully) {
      expect(output).toContain("DRAIN 0\n");
    }
    reader.releaseLock();
  } finally {
    submitter.kill("SIGKILL");
    await submitter.exited;
  }

  const expiredAt = new Date(Date.now() - 181_000);
  const [job] = await db.update(mediaCallJobs).set({ heartbeatAt: expiredAt })
    .where(and(eq(mediaCallJobs.threadId, threadId), eq(mediaCallJobs.providerJobId, providerJobId)))
    .returning();
  expect(job).toBeDefined();
  await db.update(chatThreads).set({ streamingHeartbeatAt: expiredAt, streamingHeartbeatRunId: runId })
    .where(eq(chatThreads.id, threadId));
  return { id: job.id, threadId, messageId, providerJobId };
}

function fakeProvider(state: "success" | "failed"): typeof fetch {
  return Object.assign(
    async (url: string | URL | Request): Promise<Response> => {
      if (String(url) === "https://example.com/fixture.mp4") {
        return new Response("mock video contents", {
          headers: { "content-type": "video/mp4" },
        });
      }
      return Response.json({ status: state, output: ["https://example.com/fixture.mp4"] });
    },
    { preconnect: fetch.preconnect },
  );
}

for (const state of ["success", "failed", "stopped"] as const) {
  it(`recovers an accepted video across processes when ${state}`, async () => {
    const job = await submitInFirstProcess(state === "failed");
    const seen: SeenLeases = new Map();
    await StaleRunReaperRepository.reapExpiredLeases(defaultLocale, logger, seen);
    await Bun.sleep(CHAT_RUN_HEARTBEAT_MS);
    await StaleRunReaperRepository.reapExpiredLeases(defaultLocale, logger, seen);
    expect(await db.select({ id: chatMessages.id }).from(chatMessages)
      .where(and(eq(chatMessages.threadId, job.threadId), eq(chatMessages.role, ChatMessageRole.ERROR)))).toEqual([]);
    const waitingId = crypto.randomUUID();
    await db.insert(chatMessages).values({
      id: waitingId,
      threadId: job.threadId,
      role: ChatMessageRole.USER,
      parentId: job.messageId,
      content: "This message waits for the video.",
      metadata: { isQueued: true },
    });
    const answerId = crypto.randomUUID();
    // Test the durable delivery and its invocation of revival, without a paid chat model.
    const stream = spyOn(AiStreamRepository, "createAiStream")
      .mockImplementation(async (params) => {
        expect(params.explicitParentMessageId).toBe(job.messageId);
        const waiting = await takeNextQueued({ threadId: job.threadId, logger });
        expect(waiting.next).toBeNull();
        await db.insert(chatMessages).values({
          id: answerId,
          threadId: job.threadId,
          role: ChatMessageRole.ASSISTANT,
          parentId: job.messageId,
          content: "Answered the video result",
          isAI: true,
        });
        return success({
          success: true,
          messageId: crypto.randomUUID(),
          responseThreadId: job.threadId,
          lastAiMessageId: answerId,
          lastAiMessageContent: "Answered the video result",
          pinnedToolCount: 0,
        });
      });
    try {
      const fake = fakeProvider(state === "failed" ? "failed" : "success");
      const polling = Promise.withResolvers<void>();
      const continuePoll = Promise.withResolvers<void>();
      const options = {
        logger,
        fetchImpl: Object.assign(
          async (url: string | URL | Request): Promise<Response> => {
            polling.resolve();
            await continuePoll.promise;
            return await fake(url);
          },
          { preconnect: fetch.preconnect },
        ),
      };
      const recovered = MediaCallJobsRepository.finish(job.id, options);
      try {
        expect(await Promise.race([polling.promise, recovered])).toBeUndefined();
        expect(await MediaCallJobsRepository.finish(job.id, options)).toBe("not-ours");
        if (state === "stopped") {
          const stop = await cancelRepository.cancelStream(
            { threadId: job.threadId },
            user,
            cancelTranslation.scopedT(defaultLocale).t,
            logger,
          );
          expect(stop.success).toBe(true);
          // The provider has the job: still being made, and the call is not.
          const [shown] = await db.select({ metadata: chatMessages.metadata })
            .from(chatMessages)
            .where(eq(chatMessages.id, job.messageId));
          expect(shown.metadata?.toolCall).toMatchObject({ status: "pending", isStopped: true });
          expect(shown.metadata?.toolCall?.error).toBeUndefined();
        }
      } finally {
        continuePoll.resolve();
      }
      expect(await recovered).toBe("delivered");
      expect(await MediaCallJobsRepository.finish(job.id, options)).toBe("not-ours");
      const [row] = await db.select().from(mediaCallJobs).where(eq(mediaCallJobs.id, job.id));
      expect(row.settledAt).not.toBeNull();
      const [message] = await db.select().from(chatMessages).where(eq(chatMessages.id, job.messageId));
      expect(message.metadata?.toolCall?.status).toBe(state === "failed" ? "failed" : "completed");
      if (state === "stopped") {
        expect(message.metadata?.toolCall?.isStopped).toBe(false);
        expect(message.metadata?.toolCall?.result).toMatchObject({ videoUrl: expect.any(String) });
        // The file shows, and nothing makes the model answer it.
        expect(stream).not.toHaveBeenCalled();
      } else {
        expect(stream).toHaveBeenCalledTimes(1);
        const waiting = await takeNextQueued({ threadId: job.threadId, logger });
        expect(waiting.next?.message.id).toBe(waitingId);
        expect(waiting.next?.parentId).toBe(answerId);
        if (waiting.next) {
          await releaseThreadRun(waiting.next.claim, user, logger);
        }
      }
      if (state === "success") {
        // Crash after the wallet committed but before the media worker recorded
        // acknowledgement. The original task is already gone after revival.
        await db.update(mediaCallJobs).set({ heartbeatAt: null, settledAt: null })
          .where(eq(mediaCallJobs.id, job.id));
        expect(await MediaCallJobsRepository.finish(job.id, options)).toBe("delivered");
        expect(stream).toHaveBeenCalledTimes(1);
      }
      const debits = await db.select({ amount: creditTransactions.amount })
        .from(creditTransactions).where(eq(creditTransactions.messageId, job.id));
      expect(debits).toHaveLength(state === "failed" ? 0 : 1);
      if (state !== "failed") {
        expect(debits[0].amount).toBeLessThan(0);
      }
    } finally {
      stream.mockRestore();
    }
  }, 45_000);
}
