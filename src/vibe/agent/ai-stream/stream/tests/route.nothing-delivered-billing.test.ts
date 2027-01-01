/**
 * A whole turn that a fault ends with nothing for the person: the model reads a
 * file, then the provider answers empty. Saved chat, ledger and balance.
 */
import { tool } from "ai";
import { afterEach, beforeEach, expect, it } from "bun:test";
import { and, eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import { creditTransactions, creditWallets } from "@/credits/db";
import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { DefaultFolderId } from "../../../../core/execution-context";
import { chatMessages } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { CORTEX_READ_ALIAS } from "../../../cortex/constants";
import { upstreamCostToCredits } from "../../../models/models";
import { NO_SKILL_ID } from "../../../skills/constants";
import { ChatModelId, getChatModelById } from "../../models";
import { providerGenerationAttempts } from "../../provider-costs/db";
import { AiStreamRepository } from "../../repository";
import { createE2ECreditUser } from "../../testing/e2e-credit-user";
import { isFixtureReplayOnly } from "../../testing/fetch-cache";
import { seedFixtureThread } from "../../testing/fixture-seed";
import { fixtures } from "../../testing/fixtures.db";
import { scopedTranslation } from "../i18n";

const PREFIX = "nothing-delivered-billing";
const cleanups: Array<() => Promise<void>> = [];
let previousReplayMode: string | undefined;

beforeEach(() => {
  previousReplayMode = process.env["VIBE_FIXTURE_REPLAY_ONLY"];
  process.env["VIBE_FIXTURE_REPLAY_ONLY"] = "1";
});

afterEach(async () => {
  try {
    for (const cleanup of cleanups.splice(0).reverse()) {
      await cleanup();
    }
  } finally {
    if (previousReplayMode === undefined) {
      delete process.env["VIBE_FIXTURE_REPLAY_ONLY"];
    } else {
      process.env["VIBE_FIXTURE_REPLAY_ONLY"] = previousReplayMode;
    }
  }
});

it("takes nothing for a turn that read a file and then came back empty", async () => {
  expect(isFixtureReplayOnly(undefined)).toBe(true);
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const { t: creditsT } = creditsTranslation.scopedT(defaultLocale);
  const buyer = await createE2ECreditUser(PREFIX, 50);
  cleanups.push(buyer.remove);
  const balance = async (): Promise<number | null> => {
    const read = await CreditRepository.getCreditBalanceForUser(
      buyer.user,
      defaultLocale,
      logger,
      creditsT,
    );
    return read.success ? read.data.total : null;
  };
  const model = ChatModelId.UNCENSORED_LM_V1_2;
  const before = await balance();
  // Leave enough funds for the replayed tool-call step and its follow-up.
  const recordedRequestCostUsd = 0.05;
  const requestCharge = upstreamCostToCredits(
    recordedRequestCostUsd,
    getChatModelById(model),
  );
  expect(before).toBeGreaterThan(requestCharge * 2);

  const threadId = crypto.randomUUID();
  cleanups.push(async () => {
    await db.delete(fixtures).where(eq(fixtures.threadId, threadId));
  });
  await seedFixtureThread(threadId, PREFIX, false);
  const result = await AiStreamRepository.createAiStream({
    awaitResult: true,
    locale: defaultLocale,
    logger,
    user: buyer.user,
    request: undefined,
    t,
    subAgentDepth: 0,
    turnStepLimitOverride: 4,
    excludeMemories: true,
    skipUncensoredConsentGate: true,
    fixtureScopeId: threadId,
    toolsOverride: {
      [CORTEX_READ_ALIAS]: tool({
        inputSchema: z.object({}),
        execute: () => Promise.resolve("fixture file"),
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

  const ledger = await db
    .select({
      amount: creditTransactions.amount,
      chargeId: creditTransactions.messageId,
      metadata: creditTransactions.metadata,
    })
    .from(creditTransactions)
    .innerJoin(creditWallets, eq(creditTransactions.walletId, creditWallets.id))
    .where(
      and(
        eq(creditWallets.userId, buyer.user.id),
        eq(creditTransactions.modelId, model),
      ),
    );
  expect(ledger).toHaveLength(1);
  const [row] = ledger;
  expect(row).toMatchObject({
    amount: 0,
    metadata: { waived: "nothing-delivered", billingBasis: "upstream_cost" },
  });
  const costUsd =
    row && "absorbedCostUsd" in row.metadata ? row.metadata.absorbedCostUsd : 0;
  expect(costUsd).toBeGreaterThan(0);
  expect(await balance()).toBe(before);

  const [absorbed] = await db
    .select()
    .from(providerGenerationAttempts)
    .where(eq(providerGenerationAttempts.id, row?.chargeId ?? ""));
  expect(absorbed).toMatchObject({
    absorptionReason: "nothing-delivered",
    providerCostUsd: costUsd,
  });

  const messages = await db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.threadId, threadId));
  const errors = messages.filter(({ role }) => role === ChatMessageRole.ERROR);
  expect(errors.map(({ content }) => content)).toEqual([
    t("errors.emptyAnswerFree"),
  ]);

  // The credit history says why the line costs 0.
  const history = await CreditRepository.getTransactionHistory(
    { paginationInfo: { page: 1, limit: 10 } },
    buyer.user,
    logger,
    creditsT,
    defaultLocale,
  );
  const entry = history.success
    ? history.data.transactions?.find(({ amount }) => amount === 0)
    : undefined;
  expect(entry?.type).toContain(creditsT("historyLabels.notCharged"));
  expect(entry?.detail).toContain(creditsT("historyLabels.notCharged"));
}, 120_000);
