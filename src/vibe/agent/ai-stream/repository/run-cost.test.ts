/**
 * The cost a run reports is what the wallets lost, whatever paid for it. Free
 * credits keep the lower price, so the listed price said 8 % too much.
 * Requires the dev DB, like the credits repository tests.
 */
import { eq, or } from "drizzle-orm";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { expect, it } from "vitest";

import { creditPacks, creditTransactions, creditWallets } from "@/credits/db";
import { CreditPackType } from "@/credits/enum";
import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { createMessagesEmitter } from "../../chat/threads/[threadId]/messages/emitter";
import { ApiProvider, getFreeTierCreditRatio } from "../../models/models";
import { ChatModelId } from "../models";
import { scopedTranslation } from "../stream/i18n";
import { deductAndEmitCredits } from "./messages/db-writer/credits";
import { MessageDbWriter } from "./messages/message-db-writer";
import { shapeRunResult } from "./run-result";

const logger = createEndpointLogger(false, defaultLocale);
const creditsT = creditsTranslation.scopedT(defaultLocale).t;
const LISTED = 10;
const FREE_PRICE = LISTED * getFreeTierCreditRatio(ApiProvider.OPENROUTER);

it.each([
  { source: "free credits", free: 100, packs: [], cost: FREE_PRICE },
  {
    source: "the plan",
    free: 0,
    packs: [CreditPackType.SUBSCRIPTION],
    cost: LISTED,
  },
  {
    source: "a bought pack",
    free: 0,
    packs: [CreditPackType.PERMANENT],
    cost: LISTED,
  },
  {
    source: "free credits first, then the plan",
    free: FREE_PRICE / 2,
    packs: [CreditPackType.SUBSCRIPTION],
    cost: (FREE_PRICE + LISTED) / 2,
  },
])("reports what the ledger took from $source", async ({ free, packs, cost }) => {
  const account = await createTestUser(
    `run-cost-${crypto.randomUUID()}@example.com`,
  );
  if (!account.success) {
    return expect.unreachable("Expected a disposable account");
  }
  const { user } = account.data;
  try {
    // Creates the wallets.
    await CreditRepository.getBalance(user, logger, creditsT, defaultLocale);
    await db
      .update(creditWallets)
      .set({ freeCreditsRemaining: free })
      .where(eq(creditWallets.leadId, user.leadId));
    const [wallet] = await db
      .update(creditWallets)
      .set({ balance: packs.length * 100 })
      .where(eq(creditWallets.userId, user.id))
      .returning({ id: creditWallets.id });
    for (const type of packs) {
      await db.insert(creditPacks).values({
        walletId: wallet.id,
        originalAmount: 100,
        remaining: 100,
        type,
        expiresAt:
          type === CreditPackType.SUBSCRIPTION
            ? new Date(Date.now() + 86_400_000)
            : null,
      });
    }

    const threadId = crypto.randomUUID();
    const writer = new MessageDbWriter(
      true,
      logger,
      creditsT,
      defaultLocale,
      createMessagesEmitter(logger, user, {
        threadId,
        rootFolderId: DefaultFolderId.PRIVATE,
      }),
      () => undefined,
      { ...rootlessToolExecutionContext(), threadId },
    );
    await deductAndEmitCredits(writer, {
      user,
      amount: LISTED,
      feature: ChatModelId.KIMI_K3,
      type: "model",
      model: ChatModelId.KIMI_K3,
      apiProvider: ApiProvider.OPENROUTER,
    });
    const result = await shapeRunResult({
      headlessResult: {
        lastAiMessageId: "answer",
        lastAiMessageContent: "answer",
        totalCreditsDeducted: writer.totalCreditsDeducted,
        totalCreditsCharged: writer.totalCreditsCharged,
        pinnedToolCount: 0,
      },
      headlessThreadMode: "none",
      isIncognito: true,
      logger,
      t: scopedTranslation.scopedT(defaultLocale).t,
      preCallResults: [],
      writtenFiles: undefined,
    });

    const rows = await db
      .select({ amount: creditTransactions.amount })
      .from(creditTransactions)
      .innerJoin(
        creditWallets,
        eq(creditWallets.id, creditTransactions.walletId),
      )
      .where(
        or(
          eq(creditWallets.userId, user.id),
          eq(creditWallets.leadId, user.leadId),
        ),
      );
    const taken = -rows
      .filter(({ amount }) => amount < 0)
      .reduce((sum, { amount }) => sum + amount, 0);
    expect(taken).toBeCloseTo(cost, 4);
    expect(result.success && result.data.creditCost).toBeCloseTo(taken, 6);
    // Budgets go on counting in listed credits.
    expect(writer.totalCreditsDeducted).toBeCloseTo(LISTED, 6);
  } finally {
    await deleteTestUser(user.id);
  }
}, 30_000);
