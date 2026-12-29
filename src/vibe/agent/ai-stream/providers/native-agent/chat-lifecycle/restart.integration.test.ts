import { PGlite } from "@electric-sql/pglite";
import { afterAll, expect, it, mock, spyOn } from "bun:test";
import { spawn } from "node:child_process";
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { and, eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { z } from "zod";

import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { CallbackMode } from "next-vibe/execute-tool/constants";
import { generateTaskId } from "next-vibe/execute-tool/repository/task-id";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { userRoles } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { cronTaskExecutions, cronTasks } from "next-vibe/tasks/cron/db";
import {
  CronTaskPriority,
  CronTaskStatus,
  TaskCategory,
} from "next-vibe/tasks/enum";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  buildTestDatabaseSnapshot,
  createTestDatabase,
} from "next-vibe/tooling/testing/testing-suite/test-database";

import { creditTransactions, creditWallets } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";

import type { AiStreamPostRequestOutput } from "../../../stream/definition";
import { chatMessages, chatThreads } from "../../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../../chat/enum";
import { encodeReasoningDelta } from "../../../../chat/threads/[threadId]/messages/reasoning-content";
import { splitThinking } from "../../../../chat/threads/[threadId]/messages/widget/details-display";
import { calculateTokenCostUsd } from "../../../../models/models";
import { agentUsageLedger } from "../../../../usage-meter/db";
import { agentPacingReservations } from "../../../../usage-policy/db";
import { ChatModelId, getChatModelById } from "../../../models";
import {
  followNativeWorker,
  openNativeWorkerJournal,
  startNativeWorker,
} from "../../../providers/native-agent/supervision/client";
import { NativeRunJournal } from "../../../providers/native-agent/supervision/journal";
import {
  createPrivateDirectory,
  nativeSupervisionPaths,
} from "../../../providers/native-agent/supervision/paths";
import {
  isProcessLive,
  processIdentity,
} from "../../../providers/native-agent/supervision/process-identity";
import {
  nativeChatRunSchema,
  nativeRunKeySchema,
} from "../../../providers/native-agent/supervision/protocol";
import {
  NATIVE_TEST_LIFETIME_FD,
  registerNativeTestLifetime,
} from "../../../providers/native-agent/supervision/test-lifetime";
import {
  assertNativeTestWorkersExited,
  holdNativeTestLifetime,
} from "../../../providers/native-agent/tests/worker-lifetime.fixture";

const fixtureSchema = z.object({
  key: nativeRunKeySchema,
  chat: nativeChatRunSchema,
  leadId: z.uuid(),
  steerId: z.uuid(),
  approvalId: z.uuid(),
  task: z.object({ id: z.string(), toolMessageId: z.uuid() }).optional(),
  gatewayAssistantId: z.uuid().optional(),
  pendingToolMessageId: z.uuid().optional(),
  holds: z.object({ ownHold: z.uuid(), otherHold: z.uuid() }).optional(),
});
const logger: EndpointLogger = {
  error: (message, ...args) => {
    process.stderr.write(`${message} ${JSON.stringify(args)}\n`);
  },
  warn: () => undefined,
  info: () => undefined,
  vibe: () => undefined,
  debug: () => undefined,
  isDebugEnabled: false,
};
const model = getChatModelById(ChatModelId.NATIVE_CLAUDE_HAIKU);
const initial = "Synthetic initial apple.";
const steer = "Synthetic steer banana.";
const childPhase = process.env["NATIVE_CHAT_RECOVERY_PHASE"];
const partialText = "Synthetic terminal ";
const reasoningText = "Synthetic </think> reasoning.";
const terminalText = `<think>${encodeReasoningDelta(reasoningText)}</think>\n\n${partialText}output.`;

async function until(
  predicate: () => boolean | Promise<boolean>,
): Promise<void> {
  for (let attempt = 0; attempt < 400; attempt++) {
    if (await predicate()) {
      return;
    }
    await Bun.sleep(50);
  }
  expect(await predicate()).toBe(true);
}

async function child(
  root: string,
  phase: string,
  method: string,
): Promise<void> {
  const databaseDir = join(root, phase.startsWith("peer-") ? "peer-db" : "db");
  const pg = existsSync(databaseDir)
    ? new PGlite(databaseDir)
    : await createTestDatabase(databaseDir);
  const db = drizzle(pg);
  const database = { ...(await import("next-vibe/database/index")) };
  const client = { ...(await import("next-vibe/database/client")) };
  void mock.module("next-vibe/database/index", () => ({
    ...database,
    db,
    isPglite: true,
    supportsAdvancedSql: false,
  }));
  void mock.module("next-vibe/database/client", () => ({
    ...client,
    isPglite: true,
    pool: {
      async query(query: string, values?: Array<string | number>) {
        return values
          ? await pg.query(query, values)
          : (await pg.exec(query)).at(-1);
      },
    },
  }));
  const { registerLocalBroadcast } =
    await import("next-vibe/realtime/core/local-broadcast");
  const pubsub = await import("next-vibe/realtime/server/pubsub");
  const { LocalPubSubAdapter } =
    await import("next-vibe/realtime/server/pubsub/local-adapter");
  const broadcast = new LocalPubSubAdapter();
  spyOn(pubsub, "getPubSubAdapter").mockReturnValue(broadcast);
  registerLocalBroadcast({
    broadcastToAll: (channel, event, data) =>
      broadcast.publish(channel, event, data),
    broadcastBatch: (events) => {
      for (const { channel, event, data } of events) {
        broadcast.publish(channel, event, data);
      }
    },
    isChannelLive: () => true,
    closeConnectorSocket: () => undefined,
  });
  if (method === "remote-receipt") {
    const { remoteReceiptFixture } = await import("./remote-receipt.fixture");
    await remoteReceiptFixture(root, phase, logger);
    await pg.close();
    if (phase === "launch") {
      writeFileSync(join(root, phase), "ready");
      await Bun.sleep(30_000);
    }
    return;
  }
  const workspace = join(root, "workspace");
  const marker = join(root, phase);
  const stateFile = join(root, "fixture.json");
  const originalReceipt = join(root, "original-wallet-receipt");
  const cliModel = model.providerModel.split(":").at(-1) ?? "";
  const wallet = method.startsWith("wallet-")
    ? await import("./wallet.fixture")
    : null;
  const syntheticWallet = wallet && method !== "wallet-live";
  const pendingGateway = method === "gateway-pending";
  const gatewayTurn = method === "route-gateway";
  const pendingGatewayTurn = method === "route-pending-gateway";
  const routeTurn = method === "route" || gatewayTurn || pendingGatewayTurn;
  const gatewayToolPath = "/documents/native-restart-fixture";
  if (pendingGatewayTurn) {
    const { CortexMkdirRepository } =
      await import("../../../../cortex/mkdir/repository");
    const create = CortexMkdirRepository.createDirectory;
    spyOn(CortexMkdirRepository, "createDirectory").mockImplementation(
      async (args) => {
        if (args.path === gatewayToolPath) {
          appendFileSync(join(root, "gateway-invocations"), "called\n");
        }
        const created = await create(args);
        if (args.path === gatewayToolPath && phase === "launch") {
          expect(created.success).toBe(true);
          writeFileSync(join(root, "gateway-side-effect"), "committed");
          await new Promise<void>(() => undefined);
        }
        return created;
      },
    );
  }
  if (phase === "launch") {
    await wallet?.installNativeWalletFixtureSchema(pg);
    const { createE2EUser } = await import("../../../../chat/testing/e2e-seed");
    const account = await createE2EUser("native-recovery@example.invalid");
    // The local admin is metered, never debited (usage-meter/policy.ts): a
    // wallet case runs as a customer, whose native run settles its wallet.
    const user = {
      ...account.user,
      roles: wallet
        ? account.user.roles
        : [...account.user.roles, UserPermissionRole.ADMIN],
    };
    if (!wallet) {
      await db
        .insert(userRoles)
        .values({ userId: user.id, role: UserPermissionRole.ADMIN });
    }
    const key = {
      ownerKey: user.id,
      threadId: crypto.randomUUID(),
      runId: crypto.randomUUID(),
      attempt: 0,
    };
    if (routeTurn) {
      const { isolateNativeIndexing } =
        await import("../../../providers/native-agent/tests/replay-user");
      isolateNativeIndexing();
      const { scopedTranslation: creditsT } = await import("@/credits/i18n");
      const { CreditRepository } = await import("@/credits/repository");
      expect(
        (
          await CreditRepository.addUserCredits(
            user.id,
            30,
            "permanent",
            logger,
            creditsT.scopedT(defaultLocale).t,
          )
        ).success,
      ).toBe(true);
      const { seedThread } = await import("../../../../chat/testing/e2e-seed");
      const threadId = await seedThread(account, {
        rootFolderId: DefaultFolderId.PRIVATE,
        title: "Synthetic restart through ai-stream",
      });
      const { default: stream } = await import("../../../stream/definition");
      const { NO_SKILL_ID } = await import("../../../../skills/constants");
      const { buildFavoriteConfig } =
        await import("../../../../skills/favorites/repository");
      const parentId = crypto.randomUUID();
      const started = await sendTestRequest({
        endpoint: stream.POST,
        data: stream.POST.requestSchema.parse({
          ...stream.POST.examples.requests.default,
          operation: "send",
          threadId,
          rootFolderId: DefaultFolderId.PRIVATE,
          model: model.id,
          skill: NO_SKILL_ID,
          content: pendingGatewayTurn
            ? "Hold the synthetic gateway fixture."
            : gatewayTurn
              ? "Run the synthetic gateway fixture."
              : initial,
          favoriteConfig:
            gatewayTurn || pendingGatewayTurn
              ? buildFavoriteConfig({
                  id: crypto.randomUUID(),
                  skillId: NO_SKILL_ID,
                  availableTools: [
                    { toolId: "cortex-mkdir", requiresConfirmation: false },
                  ],
                })
              : null,
          userMessageId: parentId,
          parentMessageId: null,
          executionContext: { mode: "local" },
        }),
        user,
        toolExecutionContext: makeHeadlessContext(undefined, threadId, "UTC"),
      });
      expect(started.success).toBe(true);
      if (!started.success) {
        return;
      }
      const [thread] = await db
        .select()
        .from(chatThreads)
        .where(eq(chatThreads.id, threadId));
      const scopedKey = nativeRunKeySchema.parse({
        ...key,
        threadId,
        runId: thread?.streamingRunId,
      });
      const target = { key: scopedKey, workspaceRoot: workspace };
      await until(() => {
        const journal = openNativeWorkerJournal(target);
        try {
          return !!journal
            ?.read(0)
            .some(
              ({ entry }) =>
                entry.type === "text-delta" && entry.text === "READY",
            );
        } finally {
          journal?.close();
        }
      });
      const journal = openNativeWorkerJournal(target);
      const app = journal?.appRun();
      const gateway = journal?.gatewayState();
      try {
        const worker = journal?.workerProcess();
        expect(app?.ownerProcess).toBe(processIdentity(process.pid));
        expect(worker && isProcessLive(worker)).toBe(true);
        expect(journal?.terminal()).toBeUndefined();
        expect(app?.chat).toMatchObject({
          assistantId: started.data.messageId,
          parentId,
          ownerMetered: true,
        });
        writeFileSync(join(root, "worker-identity"), worker ?? "");
      } finally {
        journal?.close();
      }
      let gatewayAssistantId: string | undefined;
      let task: z.infer<typeof fixtureSchema>["task"];
      let pendingToolMessageId: string | undefined;
      if (pendingGatewayTurn) {
        await until(() => existsSync(join(root, "gateway-side-effect")));
        const [tool] = await db
          .select()
          .from(chatMessages)
          .where(
            and(
              eq(chatMessages.threadId, threadId),
              eq(chatMessages.role, ChatMessageRole.TOOL),
            ),
          );
        expect(tool?.metadata?.toolCall).toMatchObject({
          toolCallId: `${app?.chat?.sequenceId}:1`,
          callbackMode: CallbackMode.WAIT,
        });
        expect(tool?.metadata?.toolCall?.result).toBeUndefined();
        pendingToolMessageId = z.uuid().parse(tool?.id);
        const currentJournal = openNativeWorkerJournal(target);
        try {
          expect(currentJournal?.gatewayState()).toEqual({
            pending: true,
            lastReply: null,
          });
          expect(currentJournal?.terminal()).toBeUndefined();
        } finally {
          currentJournal?.close();
        }
      }
      if (gatewayTurn) {
        const cliWorkspace = join(workspace, "threads", threadId);
        const taskId = readFileSync(
          join(cliWorkspace, "gateway-task-id"),
          "utf8",
        );
        expect(gateway).toMatchObject({
          pending: false,
          lastReply: { callId: `${app?.chat?.sequenceId}:1` },
        });
        const [tool] = await db
          .select()
          .from(chatMessages)
          .where(
            and(
              eq(chatMessages.threadId, threadId),
              eq(chatMessages.role, ChatMessageRole.TOOL),
            ),
          );
        expect(tool?.metadata?.toolCall).toMatchObject({
          toolCallId: gateway?.lastReply?.callId,
          callbackMode: CallbackMode.DETACH,
          result: { taskId },
        });
        const toolMessageId = z.uuid().parse(tool?.id);
        task = { id: taskId, toolMessageId };
        await until(async () => {
          const [receipt] = await db
            .select()
            .from(cronTaskExecutions)
            .where(
              and(
                eq(cronTaskExecutions.taskId, taskId),
                eq(cronTaskExecutions.status, CronTaskStatus.COMPLETED),
              ),
            );
          if (!receipt) {
            return false;
          }
          writeFileSync(
            join(root, "gateway-task-receipt"),
            JSON.stringify(receipt),
          );
          return true;
        });
        await until(async () => {
          const [row] = await db
            .select()
            .from(chatMessages)
            .where(
              and(
                eq(chatMessages.threadId, threadId),
                eq(chatMessages.role, ChatMessageRole.ASSISTANT),
                eq(chatMessages.parentId, toolMessageId),
              ),
            );
          gatewayAssistantId = row?.id;
          return row?.content === "READY";
        });
      }
      await until(async () => {
        const [answer] = await db
          .select()
          .from(chatMessages)
          .where(
            eq(chatMessages.id, gatewayAssistantId ?? started.data.messageId),
          );
        return answer?.content === "READY";
      });
      writeFileSync(
        stateFile,
        JSON.stringify(
          fixtureSchema.parse({
            key: scopedKey,
            chat: app?.chat,
            leadId: user.leadId,
            steerId: crypto.randomUUID(),
            approvalId: crypto.randomUUID(),
            task,
            gatewayAssistantId,
            pendingToolMessageId,
          }),
        ),
      );
      writeFileSync(marker, "ready");
      await Bun.sleep(30_000);
      return;
    }
    const chat = {
      assistantId: crypto.randomUUID(),
      parentId: crypto.randomUUID(),
      sequenceId: crypto.randomUUID(),
      modelId: model.id,
      skill: "default",
      ownerMetered: !wallet,
    };
    const holds = await wallet?.seedWalletFixture(
      user,
      logger,
      { runId: key.runId, threadId: key.threadId },
      model.id,
    );
    const task =
      method === "cursor"
        ? {
            id: generateTaskId("local-bg", {
              toolCallId: `${chat.sequenceId}:2`,
              toolExecutionContext: makeHeadlessContext(
                undefined,
                key.threadId,
                "UTC",
              ),
            }),
            toolMessageId: crypto.randomUUID(),
          }
        : undefined;
    const setup = fixtureSchema.parse({
      key,
      chat,
      leadId: user.leadId,
      steerId: crypto.randomUUID(),
      approvalId: crypto.randomUUID(),
      task,
      holds,
    });
    const target = { key: setup.key, workspaceRoot: workspace, chat };
    await db.insert(chatThreads).values({
      id: key.threadId,
      userId: user.id,
      leadId: user.leadId,
      title: "Synthetic restart",
      rootFolderId: DefaultFolderId.PRIVATE,
      streamingState: syntheticWallet
        ? ThreadStreamingState.ABORTING
        : ThreadStreamingState.STREAMING,
      streamingRunId: key.runId,
      streamingHeartbeatAt: new Date(),
    });
    await db.insert(chatMessages).values({
      id: chat.parentId,
      threadId: key.threadId,
      role: ChatMessageRole.USER,
      content: initial,
      authorId: user.id,
    });
    if (!wallet) {
      await db.insert(agentPacingReservations).values({
        runId: key.runId,
        threadId: key.threadId,
        actorId: key.ownerKey,
        source: "claude-code",
        reservedValueUsd: 1,
      });
    }
    mkdirSync(workspace);
    writeFileSync(join(workspace, "system.md"), "Synthetic fixture only.");
    writeFileSync(stateFile, JSON.stringify(setup));
    if (wallet) {
      await db.insert(chatMessages).values({
        id: setup.steerId,
        threadId: key.threadId,
        role: ChatMessageRole.USER,
        content: "Synthetic queued message.",
        authorId: user.id,
        parentId: chat.parentId,
        metadata: { isQueued: true },
      });
    }
    if (
      method === "terminal" ||
      method === "cursor" ||
      pendingGateway ||
      syntheticWallet
    ) {
      const paths = nativeSupervisionPaths(workspace, setup.key);
      expect(paths).not.toBeNull();
      if (!paths) {
        return;
      }
      createPrivateDirectory(join(workspace, "supervision"));
      createPrivateDirectory(paths.dir);
      const journal = NativeRunJournal.create(paths, {
        ownerProcess: processIdentity(process.pid),
        cli: "claude",
        model: cliModel,
        seedChars: initial.length,
        priorCostUsd: 1.25,
        gateway: !wallet,
        walletReceipts: !!wallet,
        createdAt: Date.now(),
        chat,
      });
      journal.append({
        type: "text-delta",
        blockId: "test",
        text: syntheticWallet ? "READY" : partialText,
      });
      if (pendingGateway) {
        journal.recordGatewayCall(`${chat.sequenceId}:1`, false);
      }
      if (method === "terminal" || pendingGateway) {
        settleFixture(journal);
      }
      if (syntheticWallet) {
        journal.append({
          type: "usage",
          scope: "turn",
          usage: {
            inputTokens: 4000,
            outputTokens: 20,
            cacheReadTokens: 0,
            cacheWriteTokens: 0,
          },
        });
        journal.settle(
          { type: "settled", status: "interrupted", sessionId: "synthetic" },
          { type: "turn-end", status: "interrupted", finalText: "" },
        );
      }
      journal.close();
      if (!wallet && !pendingGateway) {
        await db.insert(chatMessages).values({
          id: setup.approvalId,
          threadId: key.threadId,
          role: ChatMessageRole.TOOL,
          sequenceId: chat.sequenceId,
          parentId: chat.parentId,
          metadata: {
            toolCall: {
              toolCallId: `${chat.sequenceId}:1`,
              toolName: "synthetic-approval",
              args: {},
              requiresConfirmation: true,
              waitingForConfirmation: true,
            },
          },
        });
      }
      if (task) {
        await db.insert(cronTasks).values({
          id: task.id,
          shortId: task.toolMessageId.slice(0, 8),
          userId: user.id,
          routeId: "synthetic-detached-task",
          displayName: "Synthetic detached task",
          schedule: "* * * * *",
          enabled: false,
          runOnce: true,
          tags: ["local", "detach"],
          category: TaskCategory.TEST,
          priority: CronTaskPriority.LOW,
          lastExecutionStatus: CronTaskStatus.RUNNING,
        });
        await db.insert(chatMessages).values({
          id: task.toolMessageId,
          threadId: key.threadId,
          role: ChatMessageRole.TOOL,
          sequenceId: chat.sequenceId,
          parentId: chat.parentId,
          metadata: {
            toolCall: {
              toolCallId: `${chat.sequenceId}:2`,
              toolName: "execute-tool",
              args: {},
              callbackMode: CallbackMode.DETACH,
              result: { taskId: task.id },
            },
          },
        });
      }
      if (wallet && method === "wallet-recorded" && holds) {
        await wallet.settleLiveWalletFixture(
          user,
          logger,
          target,
          model,
          holds.ownHold,
        );
        writeFileSync(
          originalReceipt,
          await wallet.verifyWalletFixture(user, key.runId, holds),
        );
        const { user: sample } = await createE2EUser(
          "native-wallet-receipts@example.invalid",
        );
        await wallet.verifyWalletReceiptCases(sample, logger);
      }
    } else {
      expect(
        await startNativeWorker(target, {
          cli: "claude",
          model: cliModel,
          prompt: initial,
          workspace,
          runDir: workspace,
          gateway: false,
          sessionId: crypto.randomUUID(),
          resume: false,
          budgetUsd: null,
          scratch: true,
        }),
      ).toBe("ready");
    }
    await pg.close();
    writeFileSync(marker, "ready");
    await Bun.sleep(30_000);
    return;
  }
  const {
    key,
    chat,
    leadId,
    steerId,
    approvalId,
    holds,
    task,
    gatewayAssistantId,
    pendingToolMessageId,
  } = fixtureSchema.parse(JSON.parse(readFileSync(stateFile, "utf8")));
  const { recoverNativeChatsAtBoot } = await import("./recovery");
  const { scopedTranslation } = await import("../../../stream/i18n");
  const user = {
    id: key.ownerKey,
    leadId,
    isPublic: false,
    roles: wallet ? [UserPermissionRole.CUSTOMER] : [UserPermissionRole.ADMIN],
  } satisfies import("next-vibe/identity/auth/types").JwtPrivatePayloadType;
  const threadState = async () =>
    (
      await db
        .select({ state: chatThreads.streamingState })
        .from(chatThreads)
        .where(eq(chatThreads.id, key.threadId))
    )[0]?.state;
  if (phase === "debit" && wallet && holds) {
    const { LocalStreamRuns } = await import("../../../repository/run-state/local-stream-runs");
    const deregister = LocalStreamRuns.register({
      threadId: key.threadId,
      runId: key.runId,
      ownerKey: key.ownerKey,
      rootFolderId: DefaultFolderId.PRIVATE,
      controller: new AbortController(),
    });
    const { cancelRepository } = await import("../../../cancel/repository");
    const { scopedTranslation: cancelTranslation } =
      await import("../../../cancel/i18n");
    const result = await cancelRepository.cancelStream(
      { threadId: key.threadId },
      user,
      cancelTranslation.scopedT(defaultLocale).t,
      logger,
      defaultLocale,
    );
    expect(result.success && result.data.cancelled).toBe(true);
    const target = { key, workspaceRoot: workspace };
    expect(
      await followNativeWorker(target, { after: 0, onRecord: () => undefined }),
    ).toBe("settled");
    await wallet.settleLiveWalletFixture(
      user,
      logger,
      target,
      model,
      holds.ownHold,
    );
    writeFileSync(
      originalReceipt,
      await wallet.verifyWalletFixture(user, key.runId, holds),
    );
    expect(await threadState()).toBe(ThreadStreamingState.ABORTING);
    deregister();
    await pg.close();
    writeFileSync(marker, "debited");
    await Bun.sleep(30_000);
    return;
  }
  const before = await threadState();
  if (routeTurn && phase === "attach") {
    const journal = openNativeWorkerJournal({ key, workspaceRoot: workspace });
    try {
      const owner = journal?.appRun()?.ownerProcess;
      const worker = readFileSync(join(root, "worker-identity"), "utf8");
      expect(owner && isProcessLive(owner)).toBe(false);
      expect(journal?.workerProcess()).toBe(worker);
      expect(isProcessLive(worker)).toBe(true);
      expect(journal?.terminal()).toBeUndefined();
    } finally {
      journal?.close();
    }
  }
  expect(await recoverNativeChatsAtBoot(defaultLocale, logger)).toBe(
    before === ThreadStreamingState.IDLE ? 0 : 1,
  );
  if (phase === "attach") {
    await until(async () => {
      const [row] = await db
        .select({
          content: chatMessages.content,
          cursor: sql<number>`(${chatMessages.metadata}->'nativeRecovery'->>'sequence')::int`,
        })
        .from(chatMessages)
        .where(eq(chatMessages.id, gatewayAssistantId ?? chat.assistantId));
      return (
        row?.content === (method === "cursor" ? partialText : "READY") &&
        row.cursor > 0
      );
    });
    if (method === "cursor") {
      const [reservation] = await db
        .select()
        .from(agentPacingReservations)
        .where(eq(agentPacingReservations.runId, key.runId));
      expect(reservation).toMatchObject({
        settledAt: null,
        releasedAt: null,
      });
    }
    writeFileSync(marker, "attached");
    await Bun.sleep(30_000);
    return;
  }
  if (gatewayTurn && phase === "finish") {
    writeFileSync(
      join(workspace, "threads", key.threadId, "release-gateway-turn"),
      "ready",
    );
  }
  const steering = method === "steer" || method === "route";
  if (before !== ThreadStreamingState.IDLE && steering) {
    const { runAutoQueueBranch } = await import("../../../repository/intake/queue");
    const data: AiStreamPostRequestOutput = {
      operation: "send",
      rootFolderId: DefaultFolderId.PRIVATE,
      subFolderId: null,
      threadId: key.threadId,
      userMessageId: steerId,
      parentMessageId: chat.parentId,
      content: steer,
      role: ChatMessageRole.USER,
      model: model.id,
      skill: "default",
      favoriteConfig: null,
      toolConfirmations: null,
      messageHistory: [],
      attachments: [],
      resumeToken: null,
      voiceMode: { enabled: false },
      audioInput: { file: null },
      timezone: "UTC",
      executionContext: { mode: "local" },
    };
    const send = () =>
      runAutoQueueBranch({
        data,
        user,
        userId: user.id,
        logger,
        t: scopedTranslation.scopedT(defaultLocale).t,
        locale: defaultLocale,
        allowNativeSteering: true,
        fixtureScopeId: undefined,
        lease: {},
      });
    expect((await send())?.success).toBe(true);
    expect((await send())?.success).toBe(true);
  }
  if (before !== ThreadStreamingState.IDLE && method === "cancel") {
    const { cancelRepository } = await import("../../../cancel/repository");
    const { scopedTranslation: cancelTranslation } =
      await import("../../../cancel/i18n");
    const result = await cancelRepository.cancelStream(
      { threadId: key.threadId },
      user,
      cancelTranslation.scopedT(defaultLocale).t,
      logger,
      defaultLocale,
    );
    expect(result.success && result.data.cancelled).toBe(true);
  }
  await until(async () => (await threadState()) === ThreadStreamingState.IDLE);
  const [answer] = await db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.id, gatewayAssistantId ?? chat.assistantId));
  expect(answer?.content).toBe(
    method === "terminal" || method === "cursor" || pendingGateway
      ? terminalText
      : steering
        ? "STEER_OK"
        : pendingGatewayTurn
          ? "GATEWAY_DISCONNECTED"
          : gatewayTurn
            ? "GATEWAY_OK"
            : "READY",
  );
  expect(answer?.metadata?.isStreaming).toBe(false);
  if (method === "terminal" || method === "cursor" || pendingGateway) {
    expect(splitThinking(answer?.content ?? "")).toEqual({
      thinking: [reasoningText],
      thinkingOpen: false,
      text: `${partialText}output.`,
    });
  }
  const ledger = await db
    .select()
    .from(agentUsageLedger)
    .where(
      and(
        eq(agentUsageLedger.runId, key.runId),
        eq(agentUsageLedger.chargeKey, "turn"),
      ),
    );
  if (wallet && holds) {
    expect(ledger).toHaveLength(0);
    const settledAt = await wallet.verifyWalletFixture(user, key.runId, holds);
    if (existsSync(originalReceipt)) {
      expect(settledAt).toBe(readFileSync(originalReceipt, "utf8"));
    }
    const [queued] = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.id, steerId));
    expect(queued?.content).toBe("Synthetic queued message.");
    expect(queued?.metadata?.isQueued).toBeUndefined();
    expect(queued?.parentId).toBe(chat.parentId);
    const marker = join(root, "released-wallet-queue");
    const checkpoint = JSON.stringify({
      settledAt,
      releasedAt: queued?.updatedAt.toISOString(),
    });
    if (phase === "verify") {
      expect(checkpoint).toBe(readFileSync(marker, "utf8"));
    } else {
      writeFileSync(marker, checkpoint);
    }
  } else {
    expect(ledger).toHaveLength(1);
    const receipt = ledger[0];
    expect(receipt).toMatchObject({
      actorId: key.ownerKey,
      threadId: key.threadId,
      messageId: gatewayAssistantId ?? chat.assistantId,
      modelId: model.id,
      source: "subscription:claude-code",
      reportedCostUsd: 0,
      remoteCredits: null,
      entry: {
        cashCost: { basis: "subscription", usd: 0 },
        listValue: { basis: "listed-tariff" },
        evidence: { requestCount: 1 },
      },
    });
    expect(receipt?.listValueUsd).toBeCloseTo(
      calculateTokenCostUsd(model, 17, 3, 0, 0),
      10,
    );
    if (method === "terminal" || method === "cursor" || pendingGateway) {
      expect(receipt?.entry.evidence.nativeReportedUsd).toBe(0.25);
    }
    expect(answer?.metadata?.usageMeter).toEqual(
      receipt ? { [receipt.id]: receipt.entry } : {},
    );
    expect(
      await db
        .select({ id: creditTransactions.id })
        .from(creditTransactions)
        .innerJoin(
          creditWallets,
          eq(creditTransactions.walletId, creditWallets.id),
        )
        .where(
          and(
            eq(creditWallets.userId, user.id),
            eq(creditTransactions.type, CreditTransactionType.USAGE),
          ),
        ),
    ).toHaveLength(0);
    const receiptFile = join(root, "owner-ledger-receipt");
    const [reservation] = await db
      .select()
      .from(agentPacingReservations)
      .where(eq(agentPacingReservations.runId, key.runId));
    if (!routeTurn) {
      expect(reservation).toMatchObject({
        actorId: key.ownerKey,
        threadId: key.threadId,
        source: "claude-code",
        settledValueUsd: receipt?.listValueUsd,
        settledAt: expect.any(Date),
        releasedAt: null,
      });
    }
    const identity = JSON.stringify({
      id: receipt?.id,
      createdAt: receipt?.createdAt,
      pacingSettledAt: reservation?.settledAt,
    });
    if (phase === "verify") {
      expect(identity).toBe(readFileSync(receiptFile, "utf8"));
    } else {
      writeFileSync(receiptFile, identity);
    }
  }
  const cliWorkspace = routeTurn
    ? join(workspace, "threads", key.threadId)
    : workspace;
  if (steering) {
    const rows = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.id, steerId));
    expect(rows).toHaveLength(1);
    expect(rows[0]?.content).toBe(steer);
    expect(rows[0]?.metadata?.isQueued).toBeUndefined();
    expect(answer?.parentId).toBe(steerId);
    expect(readFileSync(join(cliWorkspace, "controls.log"), "utf8")).toBe(
      `${steer}\n`,
    );
  }
  if (method === "cancel" || method === "wallet-live") {
    expect(readFileSync(join(workspace, "controls.log"), "utf8")).toBe(
      "interrupt\n",
    );
  }
  if (method === "terminal" || method === "cursor") {
    const [approval] = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.id, approvalId));
    expect(approval?.metadata?.toolCall?.toolCallId).toBe(
      `${chat.sequenceId}:1`,
    );
    expect(approval?.metadata?.toolCall?.requiresConfirmation).toBe(true);
    expect(approval?.metadata?.toolCall?.isConfirmed).toBeUndefined();
  } else if (!syntheticWallet && !pendingGateway) {
    expect(readFileSync(join(cliWorkspace, "starts.log"), "utf8")).toBe(
      "start\n",
    );
  }
  if (pendingGateway || pendingGatewayTurn) {
    const errors = await db
      .select()
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.threadId, key.threadId),
          eq(chatMessages.role, ChatMessageRole.ERROR),
        ),
      );
    expect(errors).toHaveLength(1);
    expect(errors[0]?.parentId).toBe(chat.assistantId);
    expect(ledger[0]?.entry.settlement).toBe("ended-early");
  }
  if (pendingGatewayTurn && pendingToolMessageId) {
    const [tool] = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.id, pendingToolMessageId));
    expect(tool?.metadata?.toolCall).toMatchObject({
      toolCallId: `${chat.sequenceId}:1`,
      callbackMode: CallbackMode.WAIT,
    });
    expect(tool?.metadata?.toolCall?.result).toBeUndefined();
    const { cortexNodes } = await import("../../../../cortex/db");
    expect(
      await db
        .select({ id: cortexNodes.id })
        .from(cortexNodes)
        .where(
          and(
            eq(cortexNodes.userId, user.id),
            eq(cortexNodes.path, gatewayToolPath),
          ),
        ),
    ).toHaveLength(1);
    expect(existsSync(join(cliWorkspace, "unexpected-gateway-reply"))).toBe(
      false,
    );
    expect(readFileSync(join(root, "gateway-invocations"), "utf8")).toBe(
      "called\n",
    );
  }
  if (routeTurn) {
    const assistantRows = await db
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.threadId, key.threadId),
          eq(chatMessages.role, ChatMessageRole.ASSISTANT),
        ),
      );
    expect(assistantRows).toHaveLength(gatewayAssistantId ? 2 : 1);
    expect(assistantRows.map(({ id }) => id)).toContain(chat.assistantId);
    if (gatewayAssistantId) {
      expect(task?.toolMessageId).toBeDefined();
      expect(answer?.parentId).toBe(task?.toolMessageId ?? null);
      expect(assistantRows.map(({ id }) => id)).toContain(gatewayAssistantId);
    }
    const { nativeChatTargets } = await import("./claim");
    const targets = nativeChatTargets({
      threadId: key.threadId,
      runId: key.runId,
      ownerKey: key.ownerKey,
    });
    expect(targets.map(({ key: target }) => target.attempt)).toEqual([0]);
    const journal = openNativeWorkerJournal({ key, workspaceRoot: workspace });
    try {
      expect(
        journal?.read(0).filter(({ entry }) => entry.type === "settled"),
      ).toHaveLength(1);
      expect(journal?.workerProcess()).toBe(
        readFileSync(join(root, "worker-identity"), "utf8"),
      );
    } finally {
      journal?.close();
    }
  }
  if (method === "cursor") {
    const { savedNativeSteer } = await import("./steer");
    const receipt = {
      threadId: key.threadId,
      ownerKey: key.ownerKey,
      messageId: steerId,
      text: steer,
    };
    expect(await savedNativeSteer(receipt)).toBe("indeterminate");
    expect(
      await savedNativeSteer({ ...receipt, text: "Synthetic different text." }),
    ).toBe("conflict");
    expect(answer?.parentId).toBe(steerId);
  }
  if (task && gatewayTurn) {
    const receipts = await db
      .select()
      .from(cronTaskExecutions)
      .where(eq(cronTaskExecutions.taskId, task.id));
    expect(receipts).toHaveLength(1);
    expect(JSON.stringify(receipts[0])).toBe(
      readFileSync(join(root, "gateway-task-receipt"), "utf8"),
    );
    const [tool] = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.id, task.toolMessageId));
    expect(tool?.metadata?.toolCall?.result).toMatchObject({ taskId: task.id });
  } else if (task) {
    const { TaskReportRepository } =
      await import("next-vibe/execute-tool/complete/repository");
    const { default: complete } =
      await import("next-vibe/execute-tool/complete/definition");
    const report = complete.POST.requestSchema.parse({
      taskId: task.id,
      status: CronTaskStatus.COMPLETED,
      output: { value: "synthetic detached result" },
      executionId: `${task.id}-receipt`,
    });
    for (const data of [
      report,
      { ...report, executionId: `${task.id}-duplicate` },
    ]) {
      expect(
        (
          await TaskReportRepository.processReport(
            data,
            user,
            logger,
            defaultLocale,
            new AbortController().signal,
          )
        ).success,
      ).toBe(true);
    }
    const [savedTask] = await db
      .select()
      .from(cronTasks)
      .where(eq(cronTasks.id, task.id));
    expect(savedTask).toMatchObject({
      id: task.id,
      userId: key.ownerKey,
      enabled: false,
      lastExecutionStatus: CronTaskStatus.COMPLETED,
      executionCount: 1,
    });
    const executions = await db
      .select()
      .from(cronTaskExecutions)
      .where(eq(cronTaskExecutions.taskId, task.id));
    expect(executions).toHaveLength(1);
    expect(executions[0]).toMatchObject({
      executionId: report.executionId,
      result: report.output,
    });
    const [dispatch] = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.id, task.toolMessageId));
    expect(dispatch?.metadata?.toolCall).toMatchObject({
      toolCallId: `${chat.sequenceId}:2`,
      result: { taskId: task.id },
    });
    const file = join(root, "task-completion-receipt");
    const identity = JSON.stringify({
      id: executions[0]?.id,
      completedAt: executions[0]?.completedAt,
    });
    if (phase === "verify") {
      expect(identity).toBe(readFileSync(file, "utf8"));
    } else {
      writeFileSync(file, identity);
    }
  }
  if (task && phase === "verify") {
    const [receipt] = await db
      .select({ result: cronTaskExecutions.result })
      .from(cronTaskExecutions)
      .where(eq(cronTaskExecutions.taskId, task.id));
    const { default: awaitTask } =
      await import("next-vibe/execute-tool/await-task/definition");
    const resumed = await sendTestRequest({
      endpoint: awaitTask.POST,
      data: { taskId: task.id },
      user,
      toolExecutionContext: makeHeadlessContext(undefined, key.threadId, "UTC"),
    });
    expect(resumed).toMatchObject({
      success: true,
      data: {
        status: CronTaskStatus.COMPLETED,
        waiting: false,
        result: receipt?.result,
      },
    });
  }
  await pg.close();
}

function settleFixture(journal: NativeRunJournal): void {
  journal.append({
    type: "reasoning-delta",
    blockId: "reasoning",
    text: reasoningText,
  });
  journal.append({ type: "text-delta", blockId: "test", text: "output." });
  journal.append({
    type: "usage",
    scope: "turn",
    usage: {
      inputTokens: 17,
      outputTokens: 3,
      cacheReadTokens: 0,
      cacheWriteTokens: 0,
    },
  });
  journal.settle(
    { type: "settled", status: "completed", sessionId: "synthetic" },
    { type: "turn-end", status: "completed", finalText: "", costUsd: 1.5 },
  );
}

let snapshotFile: Promise<string> | undefined;
const snapshotDirs: string[] = [];
afterAll(async () => {
  for (const dir of snapshotDirs) {
    await Bun.spawn(["find", dir, "-depth", "-delete"]).exited;
  }
});

/** Every case starts from one migrated schema, built outside its phases. */
function migratedSnapshot(): Promise<string> {
  snapshotFile ??= (async (): Promise<string> => {
    const shared = process.env["VIBE_TEST_DATABASE_SNAPSHOT"];
    if (shared) {
      return shared;
    }
    const dir = mkdtempSync(join(tmpdir(), "vibe-native-chat-schema-"));
    snapshotDirs.push(dir);
    const file = join(dir, "schema.tar");
    await Bun.write(file, await buildTestDatabaseSnapshot());
    return file;
  })();
  return snapshotFile;
}

async function runPhase(
  root: string,
  phase: string,
  method: string,
  stop: boolean,
  workerLifetimes?: Array<() => void>,
): Promise<void> {
  const env: NodeJS.ProcessEnv = {
    PATH: `${join(root, "bin")}:${process.env.PATH ?? ""}`,
    TMPDIR: tmpdir(),
    HOME: root,
    NODE_ENV: "test",
    NEXT_PUBLIC_VIBE_MODE: "dev",
    DATABASE_URL: `file:${join(root, "never-shared")}`,
    NATIVE_AGENT_WORKSPACE_ROOT: join(root, "workspace"),
    VIBE_TEST_DATABASE_SNAPSHOT: await migratedSnapshot(),
    NATIVE_CHAT_RECOVERY_PHASE: phase,
    NATIVE_CHAT_RECOVERY_ROOT: root,
    NATIVE_CHAT_RECOVERY_METHOD: method,
  };
  const proc = spawn(
    process.execPath,
    ["--no-env-file", "test", "--isolate", import.meta.path],
    {
      env,
      stdio: ["ignore", "pipe", "pipe", workerLifetimes ? "pipe" : "ignore"],
    },
  );
  workerLifetimes?.push(holdNativeTestLifetime(proc));
  let diagnostics = "";
  proc.stderr?.on("data", (chunk: Buffer) => {
    diagnostics += chunk.toString();
  });
  proc.stdout?.on("data", (chunk: Buffer) => {
    diagnostics += chunk.toString();
  });
  const result = Promise.withResolvers<number | null>();
  let exited = false;
  proc.once("exit", (code) => {
    exited = true;
    result.resolve(code);
  });
  if (stop) {
    try {
      await until(() => exited || existsSync(join(root, phase)));
      expect(existsSync(join(root, phase))).toBe(true);
    } finally {
      if (!existsSync(join(root, phase))) {
        process.stderr.write(`${method}, phase ${phase}:\n${diagnostics}`);
      }
      if (!exited) {
        expect(proc.kill("SIGKILL")).toBe(true);
        expect(await result.promise).toBeNull();
      }
    }
    return;
  }
  const code = await result.promise;
  if (code !== 0) {
    process.stderr.write(diagnostics);
  }
  expect(code).toBe(0);
}

// The workspace, run directory and tools.sock must fit Unix's socket path limit.
const restartRootPrefix = join(tmpdir(), "vnr-");

async function restartCase(
  method:
    | "terminal"
    | "cursor"
    | "steer"
    | "cancel"
    | "route"
    | "route-gateway"
    | "route-pending-gateway"
    | "gateway-pending"
    | "wallet-recorded"
    | "wallet-recover"
    | "wallet-live",
): Promise<void> {
  const root = mkdtempSync(restartRootPrefix);
  const workerLifetimes: Array<() => void> = [];
  try {
    mkdirSync(join(root, "bin"));
    const stub = join(
      import.meta.dirname,
      "../supervision/claude-stdio.fixture.ts",
    );
    writeFileSync(
      join(root, "bin", "claude"),
      `#!/bin/sh\nexec "${process.execPath}" --no-env-file "${stub}" "$@"\n`,
      { mode: 0o700 },
    );
    await runPhase(root, "launch", method, true, workerLifetimes);
    if (method === "wallet-live") {
      await runPhase(root, "debit", method, true, workerLifetimes);
    } else if (
      method === "cursor" ||
      method === "steer" ||
      method === "route" ||
      method === "route-gateway" ||
      method === "cancel"
    ) {
      await runPhase(root, "attach", method, true, workerLifetimes);
    }
    if (method === "cursor") {
      const { key, chat, steerId } = fixtureSchema.parse(
        JSON.parse(readFileSync(join(root, "fixture.json"), "utf8")),
      );
      const paths = nativeSupervisionPaths(join(root, "workspace"), key);
      const journal = paths && NativeRunJournal.open(paths);
      expect(journal).not.toBeNull();
      if (journal) {
        journal.saveSteerIntent({
          requestId: steerId,
          text: steer,
          parentId: chat.parentId,
          authorName: null,
        });
        journal.admitControl({
          type: "steer",
          requestId: steerId,
          text: steer,
        });
        settleFixture(journal);
        journal.close();
      }
    }
    await runPhase(root, "finish", method, false, workerLifetimes);
    await runPhase(root, "verify", method, false, workerLifetimes);
  } finally {
    for (const close of workerLifetimes) {
      close();
    }
    try {
      await assertNativeTestWorkersExited(join(root, "workspace"));
    } finally {
      await Bun.spawn(["find", root, "-depth", "-delete"]).exited;
    }
  }
}

function socketCanBind(): boolean {
  const root = mkdtempSync(join(tmpdir(), "vibe-native-chat-probe-"));
  try {
    const listener = Bun.listen({
      unix: join(root, "probe.sock"),
      socket: { data: () => undefined },
    });
    listener.stop(true);
    return true;
  } catch {
    return false;
  } finally {
    Bun.spawnSync(["find", root, "-depth", "-delete"]);
  }
}

if (childPhase) {
  it("runs the isolated application fixture phase", async () => {
    const root = process.env["NATIVE_CHAT_RECOVERY_ROOT"] ?? "";
    expect(root.startsWith(restartRootPrefix)).toBe(true);
    if (process.env["NATIVE_CHAT_RECOVERY_METHOD"] !== "remote-receipt") {
      registerNativeTestLifetime(join(root, "workspace"), {
        stdin: NATIVE_TEST_LIFETIME_FD,
        track: () => undefined,
      });
    }
    await child(
      root,
      childPhase,
      process.env["NATIVE_CHAT_RECOVERY_METHOD"] ?? "",
    );
  }, 50_000);
} else {
  it("restores a terminal journal after a process restart and settles message and usage once", async () => {
    await restartCase("terminal");
  }, 110_000);

  it("resumes after a committed transcript cursor and preserves an existing approval", async () => {
    await restartCase("cursor");
  }, 110_000);

  it("reports an interrupted gateway call without replaying it or duplicating the owner charge", async () => {
    await restartCase("gateway-pending");
  }, 110_000);

  it("replays a peer billing receipt after app replacement without charging either wallet again", async () => {
    const root = mkdtempSync(restartRootPrefix);
    try {
      await runPhase(root, "peer-charge", "remote-receipt", false);
      await runPhase(root, "launch", "remote-receipt", true);
      await runPhase(root, "verify", "remote-receipt", false);
      await runPhase(root, "peer-audit", "remote-receipt", false);
    } finally {
      await Bun.spawn(["find", root, "-depth", "-delete"]).exited;
    }
  }, 110_000);

  it("settles zero, partial and full native wallet receipts and replays a cancelled debit once", async () => {
    await restartCase("wallet-recorded");
    await restartCase("wallet-recover");
  }, 150_000);

  const socketAvailable = socketCanBind();
  const requiresSocket =
    process.env["NATIVE_CHAT_RECOVERY_REQUIRE_SOCKET"] === "1";
  it.skipIf(!socketAvailable && !requiresSocket)(
    "does not replay a WAIT tool with a committed effect and no gateway reply after SIGKILL",
    async () => {
      expect(socketAvailable).toBe(true);
      await restartCase("route-pending-gateway");
    },
    110_000,
  );
  it.skipIf(!socketAvailable && !requiresSocket)(
    "keeps the gateway task, completion receipt and post-tool assistant across SIGKILL",
    async () => {
      expect(socketAvailable).toBe(true);
      await restartCase("route-gateway");
    },
    110_000,
  );
  it.skipIf(!socketAvailable && !requiresSocket)(
    "starts ai-stream through its endpoint and settles the same assistant, worker and owner receipt after SIGKILL",
    async () => {
      expect(socketAvailable).toBe(true);
      await restartCase("route");
    },
    110_000,
  );
  it.skipIf(!socketAvailable && !requiresSocket)(
    "reattaches a running local CLI twice, steers once and settles once",
    async () => {
      expect(socketAvailable).toBe(true);
      await restartCase("steer");
      await restartCase("cancel");
      await restartCase("wallet-live");
    },
    200_000,
  );
}
