import { afterAll, beforeAll, expect, it, spyOn } from "bun:test";

import { eq, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { drainBackgroundWork } from "next-vibe/core/utils/background-work";
import { db } from "next-vibe/database";
import { CallbackMode } from "next-vibe/execute-tool/constants";
import { TaskCompletion } from "next-vibe/execute-tool/repository/completion";
import { PeerMediaDelivery } from "next-vibe/execute-tool/repository/peer-media-delivery";
import { handleToolResult } from "next-vibe/execute-tool/repository/result-handler";
import { RevivalRepository } from "next-vibe/execute-tool/revival/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { cronTasks } from "next-vibe/tasks/cron/db";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { creditTransactions } from "@/credits/db";

import { chatThreads, chatMessages } from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import { ApiProvider } from "../../../models/models";
import { VideoGenModelId } from "../../video-generation/models";
import { peerMediaJobs } from "./db";
import { MEDIA_KIND_ALIAS } from "./park";
import { PeerMediaJobsRepository } from "./peer-repository";

const logger = createEndpointLogger(false, defaultLocale);
const threads: string[] = [];
let requester: JwtPrivatePayloadType;
let provider: JwtPrivatePayloadType;

beforeAll(async () => {
  for (const role of ["requester", "provider"] as const) {
    const created = await createTestUser(`peer-media-${role}-${crypto.randomUUID()}@example.com`);
    expect(created.success).toBe(true);
    if (created.success) {
      if (role === "requester") {
        requester = created.data.user;
      } else {
        provider = created.data.user;
      }
    }
  }
});

afterAll(async () => {
  for (const id of threads) {
    await db.delete(cronTasks).where(sql`${cronTasks.taskInput}->>'threadId' = ${id}`);
    await db.delete(chatThreads).where(eq(chatThreads.id, id));
  }
  if (provider) {
    await deleteTestUser(provider.id);
  }
  if (requester) {
    await deleteTestUser(requester.id);
  }
});

for (const stopped of [false, true]) {
  it(`acknowledges the requester's result once before the delivering instance settles${stopped ? ", also after a Stop" : ""}`, async () => {
    const threadId = crypto.randomUUID();
    const toolMessageId = crypto.randomUUID();
    const callId = `remote-ws-${crypto.randomUUID()}`;
    const receiptId = crypto.randomUUID();
    const signalId = crypto.randomUUID();
    threads.push(threadId);
    await db.insert(chatThreads).values({
      id: threadId,
      userId: requester.id,
      leadId: requester.leadId,
      rootFolderId: DefaultFolderId.PRIVATE,
      streamingState: ThreadStreamingState.WAITING,
      title: "Peer media test",
    });
    await db.insert(chatMessages).values({
      id: toolMessageId,
      threadId,
      role: ChatMessageRole.TOOL,
      isAI: true,
      metadata: {
        toolCall: {
          toolCallId: callId,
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
    await TaskCompletion.parkResumeStreamTask({
      taskId: callId,
      callbackMode: CallbackMode.WAIT,
      threadId,
      toolMessageId,
      leafMessageId: null,
      modelId: null,
      skillId: null,
      favoriteId: null,
      subAgentDepth: 0,
      ownerUserId: requester.id,
      selfInstanceId: null,
      mediaPeer: { instanceId: "provider", signalId, offerPending: true },
      logger,
    });
    await db.insert(peerMediaJobs).values({
      id: receiptId,
      userId: provider.id,
      callId,
      requester: "requester",
      kind: "video",
      providerJobId: `test-${receiptId}`,
      receipt: {
        model: VideoGenModelId.HAILUO_2_3_FAST_I2V,
        credits: 1,
        route: { apiProvider: ApiProvider.MODELSLAB, providerModel: "fixture" },
        locale: defaultLocale,
        connectionId: crypto.randomUUID(),
        signalId,
      },
      outcome: { status: "completed", output: { videoUrl: "https://example.com/fixture.mp4" } },
    });

    const revive = spyOn(RevivalRepository, "resume").mockResolvedValue(
      success({ resumed: true, lastAiMessageId: null }),
    );
    const decisions: boolean[] = [];
    const ack = spyOn(PeerMediaDelivery, "acknowledge").mockImplementation(({ accepted }) => {
      decisions.push(accepted);
    });
    try {
      await PeerMediaDelivery.recordAcceptance({
        callId, receiptId, signalId, instanceId: "provider", user: requester, logger,
      });
      if (stopped) {
        await TaskCompletion.stopParkedCalls(threadId, requester, logger);
      }
      const offer = (originInstanceId: string): Promise<void> => handleToolResult({
        instanceId: "requester",
        originInstanceId,
        user: requester,
        locale: defaultLocale,
        logger,
        isServer: true,
        requestData: {},
        urlPathParams: undefined,
        payload: undefined,
        responseData: {
          taskId: callId,
          status: "completed",
          result: {
            mediaReceiptId: receiptId,
            mediaResult: { result: { videoUrl: "https://example.com/fixture.mp4" } },
          },
        },
      });
      await offer("other-peer");
      expect(decisions).toEqual([]);
      await Promise.all([offer("provider"), offer("provider")]);
      expect(decisions).toEqual([true, true]);
      const charges = () => db.select().from(creditTransactions)
        .where(eq(creditTransactions.messageId, receiptId));
      expect(await charges()).toHaveLength(0);
      await Promise.all(decisions.map((accepted) => PeerMediaJobsRepository.acknowledge({
        id: receiptId, callId, userId: provider.id, requester: "requester", accepted, logger,
      })));
      expect(await drainBackgroundWork(5_000)).toBe(true);
      expect(revive).toHaveBeenCalledTimes(1);
      // After a Stop the file is only shown, no model answers it.
      expect(revive.mock.calls[0]?.[0].turnStopped).toBe(stopped ? true : undefined);
      expect(await charges()).toHaveLength(1);
    } finally {
      revive.mockRestore();
      ack.mockRestore();
    }
  }, 20_000);
}
