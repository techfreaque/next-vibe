import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { expect } from "bun:test";
import { and, eq, or } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { scopedTranslation as migrationTranslation } from "next-vibe/database/migrate/i18n";
import { DatabaseMigrationRepository } from "next-vibe/database/migrate/repository";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { creditPacks, creditTransactions, creditWallets } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { chatMessages, chatThreads } from "../../../../chat/db";
import { ChatMessageRole } from "../../../../chat/enum";
import { createE2EUser } from "../../../../chat/testing/e2e-seed";
import { agentUsageLedger } from "../../../../usage-meter/db";
import { recordOwnerRemoteUsage } from "../../../../usage-meter/remote";
import { ChatModelId, getChatModelById } from "../../../models";

const peerId = "synthetic-peer";
const model = getChatModelById(ChatModelId.NATIVE_CLAUDE_HAIKU);
const receiptSchema = z.object({
  runId: z.uuid(),
  threadId: z.uuid(),
  messageId: z.uuid(),
  payerId: z.uuid(),
  payerLeadId: z.uuid(),
  credits: z.number().positive(),
  debitId: z.uuid(),
});

async function usageDebits(payer: {
  id: string;
  leadId: string;
}): Promise<Array<{ id: string; amount: number }>> {
  return db
    .select({ id: creditTransactions.id, amount: creditTransactions.amount })
    .from(creditTransactions)
    .innerJoin(creditWallets, eq(creditTransactions.walletId, creditWallets.id))
    .where(
      and(
        or(
          eq(creditWallets.userId, payer.id),
          eq(creditWallets.leadId, payer.leadId),
        ),
        eq(creditTransactions.type, CreditTransactionType.USAGE),
      ),
    );
}

/** Both ledgers are real and live in separate disposable DBs. The receipt is transported through a file. */
export async function remoteReceiptFixture(
  root: string,
  phase: string,
  logger: EndpointLogger,
): Promise<void> {
  const receiptPath = join(root, "peer-receipt");
  const callingIdentityPath = join(root, "caller-identity");
  const callerIdPath = join(root, "caller-user");
  const callerSchema = z.object({ id: z.uuid(), leadId: z.uuid() });
  if (phase === "launch" || phase === "peer-charge") {
    expect(
      (
        await DatabaseMigrationRepository.runMigrations(
          migrationTranslation.scopedT(defaultLocale).t,
          logger,
        )
      ).success,
    ).toBe(true);
  }
  const creditsT = creditsTranslation.scopedT(defaultLocale).t;
  if (phase === "peer-charge") {
    const { user: payer } = await createE2EUser(
      "disposable-peer@example.invalid",
    );
    expect(
      (
        await CreditRepository.addUserCredits(
          payer.id,
          100,
          "permanent",
          logger,
          creditsT,
        )
      ).success,
    ).toBe(true);
    expect(
      (
        await CreditRepository.getBalance(
          payer,
          logger,
          creditsT,
          defaultLocale,
        )
      ).success,
    ).toBe(true);
    await db
      .update(creditWallets)
      .set({ freeCreditsRemaining: 0 })
      .where(eq(creditWallets.leadId, payer.leadId));
    const billed = await CreditRepository.deductCreditsForModelUsage(
      payer,
      3,
      model.id,
      logger,
      creditsT,
      defaultLocale,
    );
    expect(billed.success).toBe(true);
    const [debit] = await usageDebits(payer);
    expect(debit?.amount).toBe(-3);
    writeFileSync(
      receiptPath,
      JSON.stringify(
        receiptSchema.parse({
          runId: crypto.randomUUID(),
          threadId: crypto.randomUUID(),
          messageId: crypto.randomUUID(),
          payerId: payer.id,
          payerLeadId: payer.leadId,
          credits: billed.success ? billed.data.deducted : undefined,
          debitId: debit?.id,
        }),
      ),
    );
    return;
  }
  const receipt = receiptSchema.parse(
    JSON.parse(readFileSync(receiptPath, "utf8")),
  );
  if (phase === "peer-audit") {
    expect(
      await usageDebits({ id: receipt.payerId, leadId: receipt.payerLeadId }),
    ).toEqual([{ id: receipt.debitId, amount: -receipt.credits }]);
    expect(
      await db
        .select({
          originalAmount: creditPacks.originalAmount,
          remaining: creditPacks.remaining,
        })
        .from(creditPacks)
        .innerJoin(creditWallets, eq(creditPacks.walletId, creditWallets.id))
        .where(eq(creditWallets.userId, receipt.payerId)),
    ).toEqual([{ originalAmount: 100, remaining: 100 - receipt.credits }]);
    return;
  }
  if (phase === "launch") {
    const { user } = await createE2EUser("disposable-owner@example.invalid");
    writeFileSync(callerIdPath, JSON.stringify(callerSchema.parse(user)));
    await db.insert(chatThreads).values({
      id: receipt.threadId,
      userId: user.id,
      rootFolderId: DefaultFolderId.PRIVATE,
      title: "Synthetic remote receipt",
    });
    await db.insert(chatMessages).values({
      id: receipt.messageId,
      threadId: receipt.threadId,
      role: ChatMessageRole.ASSISTANT,
      content: "Synthetic peer reply",
    });
  }
  const owner = callerSchema.parse(
    JSON.parse(readFileSync(callerIdPath, "utf8")),
  );
  const recorded = await recordOwnerRemoteUsage({
    user: { ...owner, isPublic: false, roles: [UserPermissionRole.ADMIN] },
    instanceId: peerId,
    runId: receipt.runId,
    threadId: receipt.threadId,
    messageId: receipt.messageId,
    model,
    remoteCredits: receipt.credits,
    listValueUsd: 0.02,
    logger,
    failureMessage: creditsT("errors.invalidIdentifier"),
  });
  expect(recorded.success).toBe(true);
  const rows = await db
    .select()
    .from(agentUsageLedger)
    .where(eq(agentUsageLedger.runId, receipt.runId));
  expect(rows).toHaveLength(1);
  const [ledger] = rows;
  expect(ledger).toMatchObject({
    actorId: owner.id,
    threadId: receipt.threadId,
    messageId: receipt.messageId,
    chargeKey: "remote-turn",
    source: `remote-wallet:${peerId}`,
    remoteCredits: receipt.credits,
  });
  const [assistant] = await db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.id, receipt.messageId));
  expect(assistant?.metadata?.usageMeter).toBeDefined();
  if (recorded.success) {
    expect(assistant?.metadata?.usageMeter).toEqual(recorded.data.metadata);
  }
  expect(await usageDebits(owner)).toEqual([]);
  const identity = JSON.stringify({
    ledgerId: ledger?.id,
    createdAt: ledger?.createdAt,
    debitId: receipt.debitId,
  });
  if (phase === "launch") {
    writeFileSync(callingIdentityPath, identity);
  } else {
    expect(identity).toBe(readFileSync(callingIdentityPath, "utf8"));
  }
}
