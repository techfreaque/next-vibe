import { PGlite } from "@electric-sql/pglite";
import { expect, it, mock, spyOn } from "bun:test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { coreEnv } from "next-vibe/core/env";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { VibeMode } from "next-vibe/env/env-util";
import { generateTaskId } from "next-vibe/execute-tool/repository/task-id";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { userRoles } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  clearLocalBroadcast,
  registerLocalBroadcast,
} from "next-vibe/realtime/core/local-broadcast";
import { z } from "zod";

import { creditPacks, creditTransactions, creditWallets } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { CreditUsageChannel } from "@/credits/usage-channel";
import { runWithCreditUsageChannel } from "@/credits/usage-channel-context";
import { CREDIT_VALUE_USD } from "@/products/constants";

import { ChatModelId, getChatModelById } from "../ai-stream/models";
import { scopedTranslation as streamTranslation } from "../ai-stream/stream/i18n";
import { chatMessages } from "../chat/db";
import { ChatMessageRole } from "../chat/enum";
import { ApiProvider } from "../models/models";
import { agentUsageLedger } from "./db";

const phaseSchema = z.enum(["peer", "stage", "settle", "replay"]);
const phase = phaseSchema
  .optional()
  .parse(process.env["VIBE_TEST_REMOTE_RECEIPT_PHASE"]);
const model = getChatModelById(ChatModelId.KIMI_K3);
const instanceId = "receipt-test-peer";
const charge = 0.3;
const logger = createEndpointLogger(false, defaultLocale);
const creditsT = creditsTranslation.scopedT(defaultLocale).t;

// Representative durable completion payload. The live inference relay gets the
// credit amount synchronously and uses the returned assistant ID as its run key.
const receiptSchema = z.object({
  taskId: z.string().min(1),
  runId: z.uuid(),
  peerDebitId: z.uuid(),
  totalCreditsDeducted: z.number().positive(),
});

async function bindDatabase(pg: PGlite) {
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
  return db;
}

async function migrate(): Promise<void> {
  const { DatabaseMigrationRepository } =
    await import("next-vibe/database/migrate/repository");
  const { scopedTranslation } = await import("next-vibe/database/migrate/i18n");
  expect(
    (
      await DatabaseMigrationRepository.runMigrations(
        scopedTranslation.scopedT(defaultLocale).t,
        logger,
      )
    ).success,
  ).toBe(true);
}

async function runPhase(root: string, current: z.infer<typeof phaseSchema>) {
  const pg = new PGlite(join(root, current === "peer" ? "peer" : "caller"));
  const fetchGuard = spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(
      () => Promise.reject(new Error("Receipt replay is offline")),
      globalThis.fetch,
    ),
  );
  registerLocalBroadcast({
    broadcastToAll: () => undefined,
    broadcastBatch: () => undefined,
    isChannelLive: () => false,
    closeConnectorSocket: () => undefined,
  });
  try {
    const db = await bindDatabase(pg);
    coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.AGENT;
    const { createE2EUser, seedThread } =
      await import("../chat/testing/e2e-seed");
    const receiptFile = Bun.file(join(root, "peer-receipt.json"));
    if (current === "peer") {
      await migrate();
      const { CreditRepository } = await import("@/credits/repository");
      const { user } = await createE2EUser("receipt-peer@example.invalid");
      expect(
        (
          await CreditRepository.getBalance(
            user,
            logger,
            creditsT,
            defaultLocale,
          )
        ).success,
      ).toBe(true);
      await db
        .update(creditWallets)
        .set({ freeCreditsRemaining: 0 })
        .where(eq(creditWallets.leadId, user.leadId));
      expect(
        (
          await CreditRepository.addUserCredits(
            user.id,
            20,
            "permanent",
            logger,
            creditsT,
          )
        ).success,
      ).toBe(true);
      const taskId = generateTaskId("remote-direct", {
        instanceId,
        toolCallId: "fixture-remote-inference",
        toolExecutionContext: rootlessToolExecutionContext(),
      });
      const paid = await runWithCreditUsageChannel(
        {
          channel: CreditUsageChannel.REMOTE,
          remoteConnectionId: crypto.randomUUID(),
          remoteInstanceLabel: "receipt-test-caller",
        },
        () =>
          CreditRepository.deductCreditsForModelUsage(
            user,
            charge,
            model.id,
            logger,
            creditsT,
            defaultLocale,
            undefined,
            ApiProvider.OPENROUTER,
            undefined,
            { providerJobId: `fixture:${taskId}` },
          ),
      );
      expect(paid).toMatchObject({ success: true, data: { deducted: charge } });
      const [debit] = await db
        .select()
        .from(creditTransactions)
        .where(eq(creditTransactions.type, CreditTransactionType.USAGE));
      const receipt = receiptSchema.parse({
        taskId,
        runId: crypto.randomUUID(),
        peerDebitId: debit?.id,
        totalCreditsDeducted: paid.success ? paid.data.deducted : undefined,
      });
      await Bun.write(receiptFile, JSON.stringify(receipt));
    } else if (current === "stage") {
      await migrate();
      const owner = await createE2EUser("receipt-owner@example.invalid");
      await db
        .insert(userRoles)
        .values({ userId: owner.user.id, role: UserPermissionRole.ADMIN });
      await db.insert(creditWallets).values([
        { userId: owner.user.id, freeCreditsRemaining: 0 },
        { leadId: owner.user.leadId, freeCreditsRemaining: 0 },
      ]);
      const receipt = receiptSchema.parse(await receiptFile.json());
      const threadId = await seedThread(owner, {
        rootFolderId: DefaultFolderId.PRIVATE,
        title: "Persisted remote receipt",
      });
      const toolMessageId = crypto.randomUUID();
      await db.insert(chatMessages).values([
        {
          id: toolMessageId,
          threadId,
          role: ChatMessageRole.TOOL,
          authorId: owner.user.id,
          metadata: {
            toolCall: {
              toolCallId: "fixture-remote-inference",
              toolName: "ai-stream",
              args: {},
              status: "completed",
              remoteInstanceId: instanceId,
              remoteTaskId: receipt.taskId,
              result: receipt,
            },
          },
        },
        {
          id: receipt.runId,
          threadId,
          parentId: toolMessageId,
          role: ChatMessageRole.ASSISTANT,
          authorId: owner.user.id,
          model: model.id,
          content: "Recorded peer reply.",
        },
      ]);
      await Bun.write(
        join(root, "caller-identity.json"),
        JSON.stringify({
          ownerId: owner.user.id,
          leadId: owner.user.leadId,
          toolMessageId,
          threadId,
          runId: receipt.runId,
          taskId: receipt.taskId,
        }),
      );
      expect(await db.select().from(agentUsageLedger)).toEqual([]);
    } else {
      const { recordOwnerRemoteUsage } = await import("./remote");
      const identity = z
        .object({
          ownerId: z.uuid(),
          leadId: z.uuid(),
          toolMessageId: z.uuid(),
          threadId: z.uuid(),
          runId: z.uuid(),
          taskId: z.string(),
        })
        .parse(await Bun.file(join(root, "caller-identity.json")).json());
      const [tool] = await db
        .select()
        .from(chatMessages)
        .where(eq(chatMessages.id, identity.toolMessageId));
      const receipt = receiptSchema.parse(tool?.metadata?.toolCall?.result);
      expect(tool?.metadata?.toolCall?.remoteTaskId).toBe(identity.taskId);
      expect(receipt).toMatchObject({
        taskId: identity.taskId,
        runId: identity.runId,
      });
      const wallets = await db.select().from(creditWallets);
      expect(wallets).toHaveLength(2);
      expect(
        wallets.every(
          (wallet) => wallet.balance === 0 && wallet.freeCreditsRemaining === 0,
        ),
      ).toBe(true);
      const ledgerBefore = await db.select().from(agentUsageLedger);
      expect(ledgerBefore).toHaveLength(current === "settle" ? 0 : 1);
      const settled = await recordOwnerRemoteUsage({
        user: {
          isPublic: false,
          id: identity.ownerId,
          leadId: identity.leadId,
          roles: [UserPermissionRole.ADMIN],
        },
        instanceId,
        runId: receipt.runId,
        threadId: identity.threadId,
        messageId: receipt.runId,
        model,
        remoteCredits: receipt.totalCreditsDeducted,
        logger,
        failureMessage: streamTranslation
          .scopedT(defaultLocale)
          .t("route.errors.creditValidationFailed"),
      });
      expect(settled.success).toBe(true);
      const ledger = await db.select().from(agentUsageLedger);
      expect(ledger).toHaveLength(1);
      const [row] = ledger;
      expect(row).toMatchObject({
        actorId: identity.ownerId,
        runId: identity.runId,
        threadId: identity.threadId,
        messageId: receipt.runId,
        chargeKey: "remote-turn",
        source: `remote-wallet:${instanceId}`,
        remoteCredits: charge,
        reportedCostUsd: charge * CREDIT_VALUE_USD,
        entry: {
          settlement: "remote",
          cashCost: { basis: "remote-wallet", credits: charge },
          listValue: { basis: "estimated-usage" },
        },
      });
      if (current === "replay") {
        expect(ledger).toEqual(ledgerBefore);
      }
      const [answer] = await db
        .select()
        .from(chatMessages)
        .where(eq(chatMessages.id, receipt.runId));
      expect(answer?.metadata?.usageMeter).toEqual(
        row ? { [row.id]: row.entry } : {},
      );
      expect(await db.select().from(creditWallets)).toEqual(wallets);
      expect(await db.select().from(creditTransactions)).toEqual([]);
      expect(await db.select().from(creditPacks)).toEqual([]);
    }
    expect(fetchGuard).not.toHaveBeenCalled();
  } finally {
    const { closeDatabase } = await import("next-vibe/database/index");
    await closeDatabase(logger);
    clearLocalBroadcast();
    fetchGuard.mockRestore();
    await pg.close();
  }
}

if (phase) {
  it("runs one offline receipt phase", async () => {
    const root = z
      .string()
      .startsWith(join(tmpdir(), "vibe-remote-receipt-"))
      .parse(process.env["VIBE_TEST_REMOTE_RECEIPT_ROOT"]);
    await runPhase(root, phase);
  }, 75_000);
} else {
  it("replays a persisted remote charge across replacement processes with stable run and task IDs", async () => {
    const root = mkdtempSync(join(tmpdir(), "vibe-remote-receipt-"));
    try {
      for (const current of phaseSchema.options) {
        const child = Bun.spawn(
          [
            process.execPath,
            "--no-env-file",
            "test",
            "--bail",
            "--isolate",
            import.meta.path,
          ],
          {
            env: {
              ...process.env,
              DATABASE_URL:
                "postgres://postgres@127.0.0.1:1/vibe_test_remote_receipt",
              HERMES_DATABASE_URL:
                "postgres://postgres@127.0.0.1:1/vibe_test_remote_receipt",
              VIBE_TEST_REMOTE_RECEIPT_PHASE: current,
              VIBE_TEST_REMOTE_RECEIPT_ROOT: root,
              VIBE_FIXTURE_REPLAY_ONLY: "1",
            },
            stdout: "pipe",
            stderr: "pipe",
          },
        );
        const [exit, stdout, stderr] = await Promise.all([
          child.exited,
          new Response(child.stdout).text(),
          new Response(child.stderr).text(),
        ]);
        expect(exit, `${current}\n${stdout}\n${stderr}`).toBe(0);
      }
      const receipt = receiptSchema.parse(
        await Bun.file(join(root, "peer-receipt.json")).json(),
      );
      const peer = new PGlite(join(root, "peer"));
      try {
        const db = drizzle(peer);
        const rows = await db
          .select()
          .from(creditTransactions)
          .where(eq(creditTransactions.type, CreditTransactionType.USAGE));
        expect(rows).toEqual([
          expect.objectContaining({
            id: receipt.peerDebitId,
            amount: -charge,
            providerJobId: `fixture:${receipt.taskId}`,
            packId: expect.any(String),
            metadata: expect.objectContaining({
              channel: CreditUsageChannel.REMOTE,
            }),
          }),
        ]);
        const packs = await db.select().from(creditPacks);
        expect(packs).toEqual([
          expect.objectContaining({
            id: rows[0]?.packId,
            remaining: 20 - charge,
          }),
        ]);
        const wallets = await db.select().from(creditWallets);
        const wallet = wallets.find(({ id }) => id === rows[0]?.walletId);
        expect(wallet?.balance).toBe(20 - charge);
        expect(await db.select().from(agentUsageLedger)).toEqual([]);
      } finally {
        await peer.close();
      }
    } finally {
      await Bun.spawn(["find", root, "-depth", "-delete"]).exited;
    }
  }, 240_000);
}
