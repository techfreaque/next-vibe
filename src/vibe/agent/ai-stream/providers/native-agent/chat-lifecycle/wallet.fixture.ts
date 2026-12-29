import type { PGlite } from "@electric-sql/pglite";
import { expect } from "bun:test";
import { and, eq, or, sql } from "drizzle-orm";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { creditHolds, creditTransactions, creditWallets } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { scopedTranslation } from "@/credits/i18n";
import { creditNativeWalletRuns } from "@/credits/native-wallet/db";
import type { NativeWalletRunKey } from "@/credits/native-wallet/identity";
import { CreditRepository } from "@/credits/repository";

import { createMessagesEmitter } from "../../../../chat/threads/[threadId]/messages/emitter";
import { ApiProvider, getFreeTierCreditRatio } from "../../../../models/models";
import { ChatModelId, type ChatModelOption } from "../../../models";
import {
  type NativeWorkerTarget,
  openNativeWorkerJournal,
} from "../../../providers/native-agent/supervision/client";
import { MessageDbWriter } from "../../../repository/messages/message-db-writer";
import {
  createNativeRunMeter,
  takeNativeWireCharge,
} from "../billing/native-run-meter";

const creditsT = scopedTranslation.scopedT(defaultLocale).t;

export async function installNativeWalletFixtureSchema(
  pg: PGlite,
): Promise<void> {
  await pg.exec(`
    CREATE TABLE IF NOT EXISTS credit_native_wallet_runs (
      run_id uuid PRIMARY KEY, thread_id uuid NOT NULL, actor_id text NOT NULL,
      model_id text NOT NULL, hold_ids uuid[] NOT NULL DEFAULT '{}'::uuid[],
      requested numeric(16, 6), deducted numeric(16, 6), partial boolean, settled_at timestamptz
    )
  `);
}

export async function seedWalletFixture(
  user: JwtPrivatePayloadType,
  logger: EndpointLogger,
  run: NativeWalletRunKey,
  model: ChatModelId,
): Promise<{ ownHold: string; otherHold: string }> {
  expect(
    (
      await CreditRepository.addUserCredits(
        user.id,
        30,
        "permanent",
        logger,
        creditsT,
      )
    ).success,
  ).toBe(true);
  const own = await CreditRepository.reserveModelRequest(
    {
      user,
      apiProvider: undefined,
      model,
      desired: 3,
      minimum: 3,
      nativeRun: run,
    },
    logger,
    creditsT,
    defaultLocale,
  );
  const other = await CreditRepository.reserveModelRequest(
    { user, apiProvider: undefined, model, desired: 1, minimum: 1 },
    logger,
    creditsT,
    defaultLocale,
  );
  expect(own.success && own.data.holdId).toBeTruthy();
  expect(other.success && other.data.holdId).toBeTruthy();
  return {
    ownHold: own.success ? (own.data.holdId ?? "") : "",
    otherHold: other.success ? (other.data.holdId ?? "") : "",
  };
}

export async function settleLiveWalletFixture(
  user: JwtPrivatePayloadType,
  logger: EndpointLogger,
  target: NativeWorkerTarget,
  model: ChatModelOption,
  ownHold: string,
): Promise<void> {
  const meter = createNativeRunMeter(model);
  const journal = openNativeWorkerJournal(target);
  expect(meter && journal).toBeTruthy();
  if (!meter || !journal) {
    return;
  }
  try {
    for (const { entry } of journal.read(0)) {
      if (entry.type !== "settled" && entry.type !== "steered") {
        meter.observe(entry);
      }
    }
  } finally {
    journal.close();
  }
  const charge = takeNativeWireCharge(meter, "chat-turn");
  expect(charge?.credits).toBeGreaterThan(0);
  if (!charge) {
    return;
  }
  const context = rootlessToolExecutionContext();
  context.threadId = target.key.threadId;
  context.streamRunId = target.key.runId;
  context.rootFolderId = DefaultFolderId.PRIVATE;
  const writer = new MessageDbWriter(
    false,
    logger,
    creditsT,
    defaultLocale,
    createMessagesEmitter(logger, user, {
      threadId: target.key.threadId,
      rootFolderId: DefaultFolderId.PRIVATE,
    }),
    () => undefined,
    context,
  );
  writer.creditHoldIds.push(ownHold);
  await writer.deductAndEmitCredits({
    user,
    type: "model",
    amount: charge.credits,
    model: model.id,
    feature: model.id,
    apiProvider: model.apiProvider,
    upstreamCost: charge.upstreamCost,
    tokenUsage: charge.tokenUsage,
    turnBudget: {
      startingCredits: 30,
      trackedModelSteps: charge.requestCount ?? 1,
      settlement: "ended-early",
      lastStepOutputTokenLimit: null,
      totalInputTokens: meter.reading().inputTokens,
      totalOutputTokens: meter.reading().outputTokens,
    },
    settlesTurnHolds: true,
  });
  expect(writer.billingFailed).toBe(false);
  expect(writer.totalCreditsDeducted).toBeCloseTo(charge.credits, 6);
}

/**
 * The debits pay exactly this many list-price credits. Free credits buy them at
 * the price from before the paid price steps, so they are debited less.
 */
function expectDebitsPay(
  debits: Pick<typeof creditTransactions.$inferSelect, "amount" | "metadata">[],
  listed: number,
): void {
  const debited = (free: boolean): number =>
    debits
      .filter(
        ({ metadata }) =>
          (metadata !== null &&
            "freeCreditsUsed" in metadata &&
            (metadata.freeCreditsUsed ?? 0) > 0) === free,
      )
      .reduce((total, debit) => total - debit.amount, 0);
  expect(debited(true)).toBeCloseTo(
    (listed - debited(false)) *
      getFreeTierCreditRatio(ApiProvider.NATIVE_AGENT),
    6,
  );
}

export async function verifyWalletFixture(
  user: JwtPrivatePayloadType,
  runId: string,
  holds: { ownHold: string; otherHold: string },
): Promise<string> {
  const receipts = await db
    .select()
    .from(creditNativeWalletRuns)
    .where(eq(creditNativeWalletRuns.runId, runId));
  expect(receipts).toHaveLength(1);
  const receipt = receipts[0];
  expect(receipt?.settledAt).toBeInstanceOf(Date);
  expect(receipt?.holdIds).toEqual([]);
  expect(receipt?.partial).toBe(false);
  expect(Number(receipt?.deducted)).toBeGreaterThan(0);
  expect(Number(receipt?.deducted)).toBeCloseTo(Number(receipt?.requested), 6);
  const debits = await db
    .select({
      amount: creditTransactions.amount,
      metadata: creditTransactions.metadata,
      messageId: creditTransactions.messageId,
    })
    .from(creditTransactions)
    .innerJoin(creditWallets, eq(creditTransactions.walletId, creditWallets.id))
    .where(
      and(
        eq(creditTransactions.type, CreditTransactionType.USAGE),
        or(
          eq(creditWallets.userId, user.id),
          eq(creditWallets.leadId, user.leadId),
        ),
      ),
    );
  expect(debits.length).toBeGreaterThan(0);
  expect(debits.every((debit) => debit.messageId === runId)).toBe(true);
  expectDebitsPay(debits, Number(receipt?.deducted));
  expect(
    await db
      .select()
      .from(creditHolds)
      .where(eq(creditHolds.id, holds.ownHold)),
  ).toHaveLength(0);
  expect(
    await db
      .select()
      .from(creditHolds)
      .where(eq(creditHolds.id, holds.otherHold)),
  ).toHaveLength(1);
  return receipt?.settledAt?.toISOString() ?? "";
}

export async function verifyWalletReceiptCases(
  user: JwtPrivatePayloadType,
  logger: EndpointLogger,
): Promise<void> {
  const threadId = crypto.randomUUID();
  const nativeModel = ChatModelId.NATIVE_CLAUDE_HAIKU;
  const debit = (
    runId: string,
    cost: number,
    actor = user,
  ): ReturnType<typeof CreditRepository.deductCreditsForModelUsage> =>
    CreditRepository.deductCreditsForModelUsage(
      actor,
      cost,
      nativeModel,
      logger,
      creditsT,
      defaultLocale,
      undefined,
      ApiProvider.NATIVE_AGENT,
      undefined,
      undefined,
      undefined,
      { runId, threadId },
    );
  expect(
    (
      await CreditRepository.addUserCredits(
        user.id,
        30,
        "permanent",
        logger,
        creditsT,
      )
    ).success,
  ).toBe(true);
  const zeroId = crypto.randomUUID();
  const zero = await debit(zeroId, 0);
  expect(zero.success && zero.data.deducted).toBe(0);
  const zeroAgain = await debit(zeroId, 1);
  expect(zeroAgain.success && zeroAgain.data).toMatchObject({
    deducted: 0,
    partialDeduction: false,
    replayed: true,
  });
  const partialId = crypto.randomUUID();
  const partial = await debit(partialId, 500);
  expect(partial.success && partial.data.partialDeduction).toBe(true);
  const collected = partial.success ? (partial.data.deducted ?? 0) : 0;
  expect(collected).toBeGreaterThan(0);
  expect(collected).toBeLessThan(500);
  const emptyId = crypto.randomUUID();
  const empty = await debit(emptyId, 2);
  expect(empty.success && empty.data).toMatchObject({
    deducted: 0,
    partialDeduction: true,
  });
  expect(
    (
      await CreditRepository.addUserCredits(
        user.id,
        10,
        "permanent",
        logger,
        creditsT,
      )
    ).success,
  ).toBe(true);
  const partialAgain = await debit(partialId, 500);
  expect(partialAgain.success && partialAgain.data).toMatchObject({
    deducted: collected,
    partialDeduction: true,
    replayed: true,
  });
  const emptyAgain = await debit(emptyId, 2);
  expect(emptyAgain.success && emptyAgain.data).toMatchObject({
    deducted: 0,
    partialDeduction: true,
    replayed: true,
  });
  const fullId = crypto.randomUUID();
  const full = await Promise.all([debit(fullId, 2), debit(fullId, 2)]);
  expect(
    full.every((result) => result.success && result.data.deducted === 2),
  ).toBe(true);
  expect(
    full.filter((result) => result.success && result.data.replayed),
  ).toHaveLength(1);
  const wrongActor = await debit(fullId, 2, {
    ...user,
    id: crypto.randomUUID(),
  });
  expect(wrongActor.success).toBe(false);
  const rows = await db
    .select()
    .from(creditNativeWalletRuns)
    .where(eq(creditNativeWalletRuns.actorId, user.id));
  expect(rows).toHaveLength(4);
  const transactions = await db
    .select()
    .from(creditTransactions)
    .where(
      or(
        eq(creditTransactions.messageId, zeroId),
        eq(creditTransactions.messageId, emptyId),
        eq(creditTransactions.messageId, partialId),
        eq(creditTransactions.messageId, fullId),
      ),
    );
  expect(transactions.filter((row) => row.messageId === zeroId)).toHaveLength(
    0,
  );
  // An empty wallet collects nothing: one zero-amount usage row records the
  // uncollected credits as an absorbed provider cost (d0bae107aa).
  const emptyRows = transactions.filter((row) => row.messageId === emptyId);
  expect(emptyRows).toHaveLength(1);
  expect(emptyRows[0]?.amount).toBe(0);
  const [emptyShortfall] = await db
    .select({
      uncollected: sql<string>`${creditTransactions.metadata}->>'uncollectedCredits'`,
    })
    .from(creditTransactions)
    .where(eq(creditTransactions.messageId, emptyId));
  expect(Number(emptyShortfall?.uncollected)).toBeCloseTo(2, 6);
  expectDebitsPay(
    transactions.filter((row) => row.messageId === partialId),
    collected,
  );
  expect(
    transactions
      .filter((row) => row.messageId === fullId)
      .reduce((sum, row) => sum - row.amount, 0),
  ).toBeCloseTo(2, 6);
}
