import {
  copyFileSync,
  existsSync,
  mkdirSync,
  rmdirSync,
  unlinkSync,
} from "node:fs";
import { join } from "node:path";

import { expect, it, spyOn } from "bun:test";
import { tool } from "ai";
import { and, eq, inArray } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { drainBackgroundWork } from "next-vibe/core/utils/background-work";
import { db } from "next-vibe/database";
import { endpoints as revivalDefinition } from "next-vibe/execute-tool/revival/definition";
import { RevivalRepository } from "next-vibe/execute-tool/revival/repository";
import { scopedTranslation as revivalTranslation } from "next-vibe/execute-tool/revival/i18n";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import * as drain from "next-vibe/platforms/web/drain";
import { cronTasks } from "next-vibe/tasks/cron/db";
import { CronTaskStatus } from "next-vibe/tasks/enum";
import { z } from "zod";

import { creditTransactions } from "@/credits/db";
import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import * as messageEmbedding from "../../../cortex/embeddings/message-embed";
import {
  getFreeTierCreditRatio,
  upstreamCostToCredits,
} from "../../../models/models";
import { NO_SKILL_ID } from "../../../skills/constants";
import { ChatModelId, getChatModelById } from "../../models";
import { AiStreamRepository } from "../../repository";
import { activeAiWork } from "../../repository/run-state/active-loops";
import { drainHandoffTaskId } from "../../repository/revival/drain-handoff";
import * as handoffSignal from "../../repository/revival/drain-handoff-signal";
import { createE2ECreditUser } from "../../testing/e2e-credit-user";
import { until } from "../../testing/e2e-chat";
import { cacheDir, isFixtureReplayOnly } from "../../testing/fetch-cache";
import { seedFixtureThread } from "../../testing/fixture-seed";
import { fixtures } from "../../testing/fixtures.db";
import { scopedTranslation } from "../i18n";

const logger = createEndpointLogger(false, defaultLocale);
const model = ChatModelId.UNCENSORED_LM_V1_2;
const answer = "The lookup is complete.";
const peerTaskId = process.env["VIBE_TEST_DRAIN_PEER_TASK"];

// Message search embeddings are independent of provider inference and billing.
spyOn(messageEmbedding, "embedMessageContent").mockResolvedValue(null);
spyOn(messageEmbedding, "embedAssistantMessageRow").mockResolvedValue();

if (peerTaskId) {
  it("claims and completes the checkpoint in a fresh process", async () => {
    expect(isFixtureReplayOnly(undefined)).toBe(true);
    const [task] = await db
      .select()
      .from(cronTasks)
      .where(eq(cronTasks.id, peerTaskId));
    const input = revivalDefinition.POST.requestSchema.parse(task?.taskInput);
    const [thread] = await db
      .select()
      .from(chatThreads)
      .where(eq(chatThreads.id, input.threadId));
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: z.uuid().parse(thread?.userId),
      leadId: z.uuid().parse(thread?.leadId),
      roles: [UserPermissionRole.CUSTOMER],
    };

    // Model the cron worker having claimed the row but still acknowledging
    // execution when a short, replayed continuation completes.
    await db
      .update(cronTasks)
      .set({
        enabled: false,
        lastExecutionStatus: CronTaskStatus.RUNNING,
      })
      .where(eq(cronTasks.id, peerTaskId));
    const { t } = revivalTranslation.scopedT(defaultLocale);
    const resume = (): ReturnType<typeof RevivalRepository.resume> =>
      RevivalRepository.resume(
        input,
        user,
        defaultLocale,
        logger,
        t,
        new AbortController().signal,
        0,
      );
    const outcomes = await Promise.all([resume(), resume()]);
    expect(
      outcomes.filter((result) => result.success && result.data.resumed),
    ).toHaveLength(1);
    expect(await drainBackgroundWork(20_000)).toBe(true);
    const [settled] = await db
      .select()
      .from(chatThreads)
      .where(eq(chatThreads.id, input.threadId));
    expect(settled?.streamingState).toBe(ThreadStreamingState.IDLE);
    expect(settled?.streamingRunId).toBeNull();
  }, 30_000);
} else {
  // "own": nobody hears the announcement, so the draining node goes on itself.
  it.each(["peer", "own"] as const)(
    "hands off a draining tool loop and completes once on the %s node",
    async (continuedBy) => {
      expect(isFixtureReplayOnly(undefined)).toBe(true);
      const buyer = await createE2ECreditUser("drain-handoff", 50);
      const threadId = crypto.randomUUID();
      const prefix = `drain-handoff-${threadId}`;
      const fixtureFiles: string[] = [];
      const result = Promise.withResolvers<string>();
      let toolCalls = 0;
      let taskId: string | undefined;
      const requested = spyOn(drain, "isDrainRequested").mockReturnValue(false);
      const announced = spyOn(
        handoffSignal,
        "announceDrainHandoff",
      ).mockImplementation(() => undefined);
      try {
        mkdirSync(cacheDir(prefix), { recursive: true });
        // Reuse the existing synthetic two-request recording, with a private
        // fixture counter and cache for this case and its peer process.
        for (const ordinal of ["0001", "0002"]) {
          const name = `${ordinal}-atlas-uncensored-lm-res.json`;
          const destination = join(cacheDir(prefix), name);
          copyFileSync(
            join(cacheDir("flat-request-billing"), name),
            destination,
          );
          fixtureFiles.push(destination);
        }
        await seedFixtureThread(threadId, prefix, false);
        const started = await AiStreamRepository.createAiStream({
          locale: defaultLocale,
          logger,
          user: buyer.user,
          request: undefined,
          t: scopedTranslation.scopedT(defaultLocale).t,
          subAgentDepth: 0,
          excludeMemories: true,
          skipUncensoredConsentGate: true,
          fixtureScopeId: threadId,
          toolsOverride: {
            fixture_lookup: tool({
              inputSchema: z.object({}),
              execute: () => {
                toolCalls += 1;
                return result.promise;
              },
            }),
          },
          data: {
            operation: "send",
            rootFolderId: DefaultFolderId.PRIVATE,
            threadId,
            userMessageId: crypto.randomUUID(),
            parentMessageId: null,
            content: "Use the fixture lookup and report the result.",
            role: ChatMessageRole.USER,
            model,
            skill: NO_SKILL_ID,
            favoriteConfig: null,
            toolConfirmations: null,
            messageHistory: [],
            voiceMode: { enabled: false },
            audioInput: { file: null },
            resumeToken: null,
            timezone: "UTC",
            attachments: null,
            executionContext: { mode: "local" },
          },
        });
        expect(started.success).toBe(true);
        await until(
          "the first node starts the tool",
          async () => toolCalls === 1,
          10_000,
        );
        requested.mockReturnValue(true);
        const [running] = await db
          .select()
          .from(chatThreads)
          .where(eq(chatThreads.id, threadId));
        expect(running?.streamingState).toBe(ThreadStreamingState.STREAMING);
        taskId = drainHandoffTaskId(z.uuid().parse(running?.streamingRunId));
        result.resolve("fixture tool result");
        await until(
          "the original node has parked and drained the run",
          async () => {
            const [parked] = await db
              .select()
              .from(chatThreads)
              .where(eq(chatThreads.id, threadId));
            return (
              parked?.streamingState === ThreadStreamingState.WAITING &&
              !activeAiWork().runs.some((run) => run.threadId === threadId)
            );
          },
          10_000,
        );
        expect(announced.mock.calls.map(([id]) => id)).toEqual([taskId]);
        const [parkedFixture] = await db
          .select()
          .from(fixtures)
          .where(eq(fixtures.threadId, threadId));
        expect(parkedFixture?.counter).toBe(1);

        if (continuedBy === "peer") {
          const peer = Bun.spawn(
            [process.execPath, "test", "--isolate", import.meta.path],
            {
              env: { ...process.env, VIBE_TEST_DRAIN_PEER_TASK: taskId },
              stdout: "inherit",
              stderr: "inherit",
            },
          );
          expect(await peer.exited).toBe(0);
        } else {
          const stateNow = async (): Promise<ThreadStreamingState | null> =>
            (
              await db
                .select({ state: chatThreads.streamingState })
                .from(chatThreads)
                .where(eq(chatThreads.id, threadId))
            )[0]?.state ?? null;
          await RevivalRepository.resumeAnnouncedDrainHandoff(taskId, logger);
          expect(await stateNow()).toBe(ThreadStreamingState.WAITING);
          // Two at once: the claim lets one continue the turn.
          handoffSignal.takeBackDrainHandoff(taskId, logger, 0);
          handoffSignal.takeBackDrainHandoff(taskId, logger, 0);
          await until(
            "the draining node has finished the turn itself",
            async () => (await stateNow()) === ThreadStreamingState.IDLE,
            20_000,
          );
          expect(await drainBackgroundWork(20_000)).toBe(true);
        }
        const [finishedFixture] = await db
          .select()
          .from(fixtures)
          .where(eq(fixtures.threadId, threadId));
        expect(finishedFixture?.counter).toBe(2);

        const messages = await db
          .select()
          .from(chatMessages)
          .where(eq(chatMessages.threadId, threadId));
        const tools = messages.filter(
          (row) => row.role === ChatMessageRole.TOOL,
        );
        const replies = messages.filter((row) => row.content?.includes(answer));
        expect(toolCalls).toBe(1);
        expect(tools).toHaveLength(1);
        expect(tools[0]?.metadata?.toolCall?.result).toBe(
          "fixture tool result",
        );
        expect(replies).toHaveLength(1);
        expect(replies[0]?.parentId).toBe(tools[0]?.id);

        const pool = await CreditRepository.getUserPool(
          buyer.user.id,
          logger,
          creditsTranslation.scopedT(defaultLocale).t,
          defaultLocale,
        );
        expect(pool.success).toBe(true);
        const walletIds = pool.success
          ? [...pool.data.leadWallets, pool.data.userWallet].flatMap((wallet) =>
              wallet ? [wallet.id] : [],
            )
          : [];
        const ledger = await db
          .select({
            amount: creditTransactions.amount,
            chargeId: creditTransactions.messageId,
            metadata: creditTransactions.metadata,
          })
          .from(creditTransactions)
          .where(
            and(
              inArray(creditTransactions.walletId, walletIds),
              eq(creditTransactions.modelId, model),
            ),
          );
        const modelConfig = getChatModelById(model);
        const freeRatio = getFreeTierCreditRatio(modelConfig.apiProvider);
        const requestCharge = upstreamCostToCredits(0.05, modelConfig);
        const perRequest = new Map<string | null, number>();
        for (const { amount, chargeId, metadata } of ledger) {
          const free =
            "freeCreditsUsed" in metadata ? (metadata.freeCreditsUsed ?? 0) : 0;
          perRequest.set(
            chargeId,
            (perRequest.get(chargeId) ?? 0) - amount - free + free / freeRatio,
          );
        }
        expect(perRequest.size).toBe(2);
        expect(perRequest.has(null)).toBe(false);
        for (const amount of perRequest.values()) {
          expect(amount).toBeCloseTo(requestCharge, 5);
        }
      } finally {
        result.resolve("fixture tool result");
        requested.mockRestore();
        announced.mockRestore();
        if (taskId) {
          await db.delete(cronTasks).where(eq(cronTasks.id, taskId));
        }
        await db.delete(fixtures).where(eq(fixtures.threadId, threadId));
        await buyer.remove();
        for (const path of fixtureFiles) {
          unlinkSync(path);
        }
        if (existsSync(cacheDir(prefix))) {
          rmdirSync(cacheDir(prefix));
        }
      }
    },
    60_000,
  );
}
