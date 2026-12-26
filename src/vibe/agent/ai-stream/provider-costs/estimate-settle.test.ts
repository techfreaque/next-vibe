/**
 * Venice estimates are decided at settle time: a cut-off step the turn
 * charged by estimate (a usage row with a fallback cost on the same message)
 * covers the attempt, an unbilled cut attempt stays absorbed cost.
 */

import { afterAll, describe, expect, it } from "bun:test";
import { eq, inArray, sql } from "drizzle-orm";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import { ApiProvider } from "next-vibe/agent/models/models";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { creditTransactions } from "@/credits/db";
import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { providerGenerationAttempts } from "./db";
import { createUnreportedChatAttemptRecorder } from "./estimated-attempts";
import { ProviderCostsRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const creditsT = creditsScopedTranslation.scopedT(defaultLocale).t;
const stamp = Date.now();
const rowIds: string[] = [];

afterAll(async () => {
  if (rowIds.length > 0) {
    await db
      .delete(providerGenerationAttempts)
      .where(inArray(providerGenerationAttempts.id, rowIds));
  }
});

const route = {
  apiProvider: ApiProvider.VENICE_AI,
  id: ChatModelId.VENICE_UNCENSORED,
  providerModel: "venice-uncensored",
  inputTokenCost: 0.2,
  outputTokenCost: 0.9,
};

async function recordCut(messageId: string): Promise<string> {
  const record = createUnreportedChatAttemptRecorder(route, logger, {
    messageId,
  });
  expect(record).toBeDefined();
  record?.({
    endedBy: "cancelled",
    finishReason: null,
    requestChars: 40_000,
    outputChars: 400,
    startedAt: new Date(Date.now() - 3 * 60 * 60_000),
  });
  // recordAbsorbedProviderCharge is fire-and-forget: wait for the row.
  for (let i = 0; i < 50; i++) {
    const [row] = await db
      .select({ id: providerGenerationAttempts.id })
      .from(providerGenerationAttempts)
      .where(eq(providerGenerationAttempts.messageId, messageId));
    if (row) {
      rowIds.push(row.id);
      return row.id;
    }
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  throw new Error("estimate row was not written");
}

describe("Venice estimated attempts at settle", () => {
  it("covers a cut step the turn billed and absorbs an unbilled one", async () => {
    const created = await createTestUser(`estimate-settle-${stamp}@example.com`);
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    const { user } = created.data;
    try {
      await CreditRepository.addUserCredits(
        user.id,
        10,
        "permanent",
        logger,
        creditsT,
      );
      const billedMessage = crypto.randomUUID();
      const unbilledMessage = crypto.randomUUID();
      const charge = await CreditRepository.deductCreditsForModelUsage(
        user,
        1,
        ChatModelId.VENICE_UNCENSORED,
        logger,
        creditsT,
        defaultLocale,
        undefined,
        ApiProvider.VENICE_AI,
        undefined,
        { providerJobId: `venice-${stamp}-billed` },
      );
      expect(charge.success).toBe(true);
      // The turn billed its cut-off step by estimate (fallback cost).
      await db
        .update(creditTransactions)
        .set({
          messageId: billedMessage,
          metadata: sql`${creditTransactions.metadata} || '{"fallbackCostUsd": 0.002}'::jsonb`,
        })
        .where(eq(creditTransactions.providerJobId, `venice-${stamp}-billed`));

      const billedRow = await recordCut(billedMessage);
      const unbilledRow = await recordCut(unbilledMessage);
      // Written pending: undecided until the turn billed.
      const [pending] = await db
        .select()
        .from(providerGenerationAttempts)
        .where(eq(providerGenerationAttempts.id, unbilledRow));
      expect(pending).toMatchObject({
        lookupState: "pending",
        ledgered: null,
        costSource: "estimate",
      });

      // Make both due now.
      await db
        .update(providerGenerationAttempts)
        .set({ nextLookupAt: new Date(Date.UTC(2000, 0, 1)) })
        .where(inArray(providerGenerationAttempts.id, [billedRow, unbilledRow]));
      const settled = await ProviderCostsRepository.settle(
        { batchSize: 500, dryRun: false },
        logger,
        defaultLocale,
      );
      expect(settled.success).toBe(true);

      const rows = await db
        .select()
        .from(providerGenerationAttempts)
        .where(inArray(providerGenerationAttempts.id, [billedRow, unbilledRow]));
      const billed = rows.find((row) => row.id === billedRow);
      const unbilled = rows.find((row) => row.id === unbilledRow);
      expect(billed).toMatchObject({ lookupState: "settled", ledgered: true });
      expect(unbilled).toMatchObject({
        lookupState: "settled",
        ledgered: false,
      });
      expect(unbilled?.providerCostUsd).toBeGreaterThan(0);
    } finally {
      await deleteTestUser(user.id);
    }
  });
});

it("estimates a flat per-request route at its price when a stop precedes the headers", async () => {
  const messageId = crypto.randomUUID();
  const record = createUnreportedChatAttemptRecorder(
    {
      apiProvider: ApiProvider.UNCENSORED_AI,
      id: ChatModelId.UNCENSORED_LM_V1_2,
      providerModel: "uncensored-lm",
      creditCost: 5,
    },
    logger,
    { messageId },
  );
  record?.({
    endedBy: "cancelled",
    finishReason: null,
    requestChars: 40_000,
    outputChars: 0,
    startedAt: new Date(),
  });
  let row: typeof providerGenerationAttempts.$inferSelect | undefined;
  for (let i = 0; i < 50 && !row; i++) {
    [row] = await db
      .select()
      .from(providerGenerationAttempts)
      .where(eq(providerGenerationAttempts.messageId, messageId));
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  if (row) {
    rowIds.push(row.id);
  }
  expect(row).toMatchObject({
    apiProvider: ApiProvider.UNCENSORED_AI,
    providerCostUsd: 0.05,
    costSource: "estimate",
    lookupState: "pending",
    endedBy: "cancelled",
  });
});
