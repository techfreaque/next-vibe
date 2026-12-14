import { PGlite } from "@electric-sql/pglite";
import { expect, it, mock } from "bun:test";
import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import {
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

import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { userRoles } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { AiStreamPostRequestOutput } from "../../../stream/definition";
import { chatMessages, chatThreads } from "../../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../../chat/enum";
import { agentUsageLedger } from "../../../../usage-meter/db";
import { ChatModelId, getChatModelById } from "../../../models";
import {
  followNativeWorker,
  startNativeWorker,
} from "../../../providers/native-agent/supervision/client";
import { NativeRunJournal } from "../../../providers/native-agent/supervision/journal";
import {
  createPrivateDirectory,
  nativeSupervisionPaths,
} from "../../../providers/native-agent/supervision/paths";
import { processIdentity } from "../../../providers/native-agent/supervision/process-identity";
import {
  nativeChatRunSchema,
  nativeRunKeySchema,
} from "../../../providers/native-agent/supervision/protocol";

const fixtureSchema = z.object({
  key: nativeRunKeySchema,
  chat: nativeChatRunSchema,
  leadId: z.uuid(),
  steerId: z.uuid(),
  approvalId: z.uuid(),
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
const reasoningText = "Synthetic reason.";
const terminalText = `<think>${reasoningText}</think>\n\n${partialText}output.`;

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
  const pg = new PGlite(join(root, "db"));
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
  const workspace = join(root, "workspace");
  const marker = join(root, phase);
  const stateFile = join(root, "fixture.json");
  const originalReceipt = join(root, "original-wallet-receipt");
  const cliModel = model.providerModel.split(":").at(-1) ?? "";
  const wallet = method.startsWith("wallet-")
    ? await import("./wallet.fixture")
    : null;
  const syntheticWallet = wallet && method !== "wallet-live";
  if (phase === "launch") {
    const { DatabaseMigrationRepository } =
      await import("next-vibe/database/migrate/repository");
    const { scopedTranslation } =
      await import("next-vibe/database/migrate/i18n");
    const migrated = await DatabaseMigrationRepository.runMigrations(
      scopedTranslation.scopedT(defaultLocale).t,
      logger,
    );
    expect(migrated.success).toBe(true);
    await wallet?.installNativeWalletFixtureSchema(pg);
    const { createE2EUser } = await import("../../../../chat/testing/e2e-seed");
    const { user } = await createE2EUser("native-recovery@example.invalid");
    await db
      .insert(userRoles)
      .values({ userId: user.id, role: UserPermissionRole.ADMIN });
    const key = {
      ownerKey: user.id,
      threadId: crypto.randomUUID(),
      runId: crypto.randomUUID(),
      attempt: 0,
    };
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
    const setup = fixtureSchema.parse({
      key,
      chat,
      leadId: user.leadId,
      steerId: crypto.randomUUID(),
      approvalId: crypto.randomUUID(),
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
    if (method === "terminal" || method === "cursor" || syntheticWallet) {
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
      if (method === "terminal") {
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
      if (!wallet) {
        await db.insert(chatMessages).values({
          id: setup.approvalId,
          threadId: key.threadId,
          role: ChatMessageRole.TOOL,
          sequenceId: chat.sequenceId,
          parentId: chat.parentId,
          metadata: {
            toolCall: {
              toolCallId: `${key.runId}:1`,
              toolName: "synthetic-approval",
              args: {},
              requiresConfirmation: true,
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
  const { key, chat, leadId, steerId, approvalId, holds } = fixtureSchema.parse(
    JSON.parse(readFileSync(stateFile, "utf8")),
  );
  const { recoverNativeChatsAtBoot } = await import("./recovery");
  const { scopedTranslation } = await import("../../../stream/i18n");
  const user = {
    id: key.ownerKey,
    leadId,
    isPublic: false,
    roles: [UserPermissionRole.ADMIN],
  } satisfies import("next-vibe/identity/auth/types").JwtPrivatePayloadType;
  const threadState = async () =>
    (
      await db
        .select({ state: chatThreads.streamingState })
        .from(chatThreads)
        .where(eq(chatThreads.id, key.threadId))
    )[0]?.state;
  if (phase === "debit" && wallet && holds) {
    const { LocalStreamRuns } = await import("../local-stream-runs");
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
        .where(eq(chatMessages.id, chat.assistantId));
      return (
        row?.content === (method === "cursor" ? partialText : "READY") &&
        row.cursor > 0
      );
    });
    writeFileSync(marker, "attached");
    await Bun.sleep(30_000);
    return;
  }
  if (before !== ThreadStreamingState.IDLE && method === "steer") {
    const { runAutoQueueBranch } = await import("../../intake/queue");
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
    .where(eq(chatMessages.id, chat.assistantId));
  expect(answer?.content).toBe(
    method === "terminal" || method === "cursor"
      ? terminalText
      : method === "steer"
        ? "STEER_OK"
        : "READY",
  );
  expect(answer?.metadata?.isStreaming).toBe(false);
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
    expect(ledger[0]?.messageId).toBe(chat.assistantId);
  }
  if (method === "steer") {
    const rows = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.id, steerId));
    expect(rows).toHaveLength(1);
    expect(rows[0]?.content).toBe(steer);
    expect(rows[0]?.metadata?.isQueued).toBeUndefined();
    expect(answer?.parentId).toBe(steerId);
    expect(readFileSync(join(workspace, "controls.log"), "utf8")).toBe(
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
    expect(approval?.metadata?.toolCall?.toolCallId).toBe(`${key.runId}:1`);
    expect(approval?.metadata?.toolCall?.requiresConfirmation).toBe(true);
    expect(approval?.metadata?.toolCall?.isConfirmed).toBeUndefined();
  } else if (!syntheticWallet) {
    expect(readFileSync(join(workspace, "starts.log"), "utf8")).toBe("start\n");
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
    { type: "turn-end", status: "completed", finalText: "" },
  );
}

async function runPhase(
  root: string,
  phase: string,
  method: string,
  stop: boolean,
): Promise<void> {
  const env: NodeJS.ProcessEnv = {
    PATH: `${join(root, "bin")}:${process.env.PATH ?? ""}`,
    HOME: root,
    NODE_ENV: "test",
    DATABASE_URL: `file:${join(root, "never-shared")}`,
    NATIVE_AGENT_WORKSPACE_ROOT: join(root, "workspace"),
    NATIVE_CHAT_RECOVERY_PHASE: phase,
    NATIVE_CHAT_RECOVERY_ROOT: root,
    NATIVE_CHAT_RECOVERY_METHOD: method,
  };
  const proc: ChildProcessWithoutNullStreams = spawn(
    process.execPath,
    ["--no-env-file", "test", "--isolate", import.meta.path],
    { env, stdio: "pipe" },
  );
  let diagnostics = "";
  proc.stderr.on("data", (chunk: Buffer) => {
    diagnostics += chunk.toString();
  });
  proc.stdout.on("data", (chunk: Buffer) => {
    diagnostics += chunk.toString();
  });
  const result = Promise.withResolvers<number | null>();
  let exited = false;
  proc.once("close", (code) => {
    exited = true;
    result.resolve(code);
  });
  if (stop) {
    await until(() => exited || existsSync(join(root, phase)));
    if (exited) {
      expect(diagnostics).toBe("");
      return;
    }
    proc.kill("SIGKILL");
    await result.promise;
    return;
  }
  const code = await result.promise;
  if (code !== 0) {
    process.stderr.write(diagnostics);
  }
  expect(code).toBe(0);
}

async function restartCase(
  method:
    | "terminal"
    | "cursor"
    | "steer"
    | "cancel"
    | "wallet-recorded"
    | "wallet-recover"
    | "wallet-live",
): Promise<void> {
  const root = mkdtempSync(join(tmpdir(), "vibe-native-chat-restart-"));
  try {
    mkdirSync(join(root, "bin"));
    const stub = join(
      import.meta.dirname,
      "../../../providers/native-agent/supervision/claude-stdio.fixture.ts",
    );
    writeFileSync(
      join(root, "bin", "claude"),
      `#!/bin/sh\nexec "${process.execPath}" --no-env-file "${stub}" "$@"\n`,
      { mode: 0o700 },
    );
    await runPhase(root, "launch", method, true);
    if (method === "wallet-live") {
      await runPhase(root, "debit", method, true);
    } else if (
      method === "cursor" ||
      method === "steer" ||
      method === "cancel"
    ) {
      await runPhase(root, "attach", method, true);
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
    await runPhase(root, "finish", method, false);
    await runPhase(root, "verify", method, false);
  } finally {
    await Bun.spawn(["find", root, "-depth", "-delete"]).exited;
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
    expect(root.startsWith(join(tmpdir(), "vibe-native-chat-restart-"))).toBe(
      true,
    );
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

  it("settles zero, partial and full native wallet receipts and replays a cancelled debit once", async () => {
    await restartCase("wallet-recorded");
    await restartCase("wallet-recover");
  }, 150_000);

  const socketAvailable = socketCanBind();
  const requiresSocket =
    process.env["NATIVE_CHAT_RECOVERY_REQUIRE_SOCKET"] === "1";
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
