import { afterEach, beforeEach, expect, it } from "bun:test";
import { tool } from "ai";
import { and, eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import { creditTransactions, creditWallets } from "@/credits/db";
import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { readIncognitoUsage } from "@/credits/incognito-usage";
import { CreditRepository } from "@/credits/repository";
import { CreditUsageChannel } from "@/credits/usage-channel";

import { DefaultFolderId } from "../../../../core/execution-context";
import { chatMessages } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { sumGroupCreditCost } from "../../../chat/threads/[threadId]/messages/widget/message-grouping";
import { upstreamCostToCredits } from "../../../models/models";
import { NO_SKILL_ID } from "../../../skills/constants";
import { ChatModelId, getChatModelById } from "../../models";
import { AiStreamRepository } from "../../repository";
import { createE2ECreditUser } from "../../testing/e2e-credit-user";
import { isFixtureReplayOnly } from "../../testing/fetch-cache";
import { seedFixtureThread } from "../../testing/fixture-seed";
import { fixtures } from "../../testing/fixtures.db";
import { scopedTranslation } from "../i18n";

const model = ChatModelId.UNCENSORED_LM_V1_2;
// The provider receipt replay records this cost for each completed request.
const requestCostUsd = 0.05;
const route = getChatModelById(model);
const requestCharge = upstreamCostToCredits(requestCostUsd, route);
const twoRequestCharge = upstreamCostToCredits(requestCostUsd * 2, route);
const oneRequestBudget = Math.ceil(requestCharge);
const twoRequestBudget = Math.ceil(twoRequestCharge);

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

async function runTurn(
  funding: readonly number[],
  rootFolderId: DefaultFolderId = DefaultFolderId.PRIVATE,
): Promise<{
  debits: number[];
  upstreamCosts: Array<{
    upstreamCostUsd: number | undefined;
    fallbackCostUsd: number | undefined;
    billingBasis: string | undefined;
  }>;
  requests: number | undefined;
  groupCost: number | null;
  finalAnswer: string | null | undefined;
  stoppedForCredits: boolean;
  replyId: string | undefined;
  attribution: Array<{
    chargeId: string | null;
    metadataChargeId: string | undefined;
    assistantMessageId: string | null;
    linkedReplyId: string | null;
    linkedReplyContent: string | null;
  }>;
}> {
  expect(isFixtureReplayOnly(undefined)).toBe(true);
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const { t: creditsT } = creditsTranslation.scopedT(defaultLocale);
  const buyer = await createE2ECreditUser("flat-request-billing", 0);
  cleanups.push(buyer.remove);
  const balance = await CreditRepository.getCreditBalanceForUser(
    buyer.user,
    defaultLocale,
    logger,
    creditsT,
  );
  expect(balance.success).toBe(true);
  await db
    .update(creditWallets)
    .set({ freeCreditsRemaining: 0 })
    .where(eq(creditWallets.leadId, buyer.user.leadId));
  for (const credits of funding) {
    const funded = await CreditRepository.addUserCredits(
      buyer.user.id,
      credits,
      "permanent",
      logger,
      creditsT,
    );
    expect(funded.success).toBe(true);
  }

  const threadId = crypto.randomUUID();
  cleanups.push(async () => {
    await db.delete(fixtures).where(eq(fixtures.threadId, threadId));
  });
  await seedFixtureThread(threadId, "flat-request-billing", false);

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
      fixture_lookup: tool({
        inputSchema: z.object({}),
        execute: () => Promise.resolve("fixture tool result"),
      }),
    },
    data: {
      operation: "send",
      rootFolderId,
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
  expect(result.success).toBe(true);

  const [ledger, fixture, messages] = await Promise.all([
    db
      .select({
        amount: creditTransactions.amount,
        metadata: creditTransactions.metadata,
        chargeId: creditTransactions.messageId,
        assistantMessageId: creditTransactions.assistantMessageId,
        linkedReplyId: chatMessages.id,
        linkedReplyContent: chatMessages.content,
      })
      .from(creditTransactions)
      .innerJoin(
        creditWallets,
        eq(creditTransactions.walletId, creditWallets.id),
      )
      .leftJoin(
        chatMessages,
        and(
          eq(chatMessages.id, creditTransactions.assistantMessageId),
          eq(chatMessages.threadId, threadId),
          eq(chatMessages.role, ChatMessageRole.ASSISTANT),
        ),
      )
      .where(
        and(
          eq(creditWallets.userId, buyer.user.id),
          eq(creditTransactions.modelId, model),
        ),
      ),
    db.select().from(fixtures).where(eq(fixtures.threadId, threadId)),
    db.select().from(chatMessages).where(eq(chatMessages.threadId, threadId)),
  ]);

  if (rootFolderId === DefaultFolderId.INCOGNITO) {
    expect(ledger).toHaveLength(1);
    expect(ledger[0]?.metadata).toMatchObject({
      channel: CreditUsageChannel.INCOGNITO,
      threadId,
    });
    expect(ledger[0]?.assistantMessageId).toBeNull();
    expect(messages).toHaveLength(0);
    expect(await readIncognitoUsage(buyer.user.id)).toMatchObject({
      threads: 1,
      messages: 1,
      messagesPerThread: 1,
      models: [{ modelId: model, messages: 1 }],
    });
  }

  return {
    debits: ledger.map(({ amount }) => amount),
    upstreamCosts: ledger.map(({ metadata }) => ({
      upstreamCostUsd:
        "upstreamCostUsd" in metadata ? metadata.upstreamCostUsd : undefined,
      fallbackCostUsd:
        "fallbackCostUsd" in metadata ? metadata.fallbackCostUsd : undefined,
      billingBasis:
        "billingBasis" in metadata ? metadata.billingBasis : undefined,
    })),
    requests: fixture[0]?.counter,
    groupCost: sumGroupCreditCost(messages),
    finalAnswer: result.success ? result.data.lastAiMessageContent : undefined,
    stoppedForCredits: messages.some(
      ({ metadata }) => metadata?.streamError?.status === 402,
    ),
    replyId: result.success ? result.data.lastAiMessageId : undefined,
    attribution: ledger.map(
      ({
        chargeId,
        metadata,
        assistantMessageId,
        linkedReplyId,
        linkedReplyContent,
      }) => ({
        chargeId,
        metadataChargeId:
          "messageId" in metadata ? metadata.messageId : undefined,
        assistantMessageId,
        linkedReplyId,
        linkedReplyContent,
      }),
    ),
  };
}

it("settles two uncensored.ai requests at the quoted rate in the ledger and footer", async () => {
  const turn = await runTurn([twoRequestBudget]);
  expect(turn.requests).toBe(2);
  expect(turn.debits).toEqual([-twoRequestCharge]);
  expect(turn.upstreamCosts).toEqual([
    {
      upstreamCostUsd: requestCostUsd * 2,
      fallbackCostUsd: 0,
      billingBasis: "upstream_cost",
    },
  ]);
  expect(turn.groupCost).toBe(twoRequestCharge);
  // The second request is the last one the wallet can pay: it answers from
  // the lookup without tools (turn-end.ts), and the card below the answer
  // says why the tools stopped.
  expect(turn.finalAnswer).toContain("The lookup is complete.");
  expect(turn.stoppedForCredits).toBe(true);
}, 120_000);

it("stops before a second request when the wallet can only pay for one", async () => {
  const turn = await runTurn([oneRequestBudget]);
  expect(turn.requests).toBe(1);
  expect(turn.debits).toEqual([-requestCharge]);
  expect(turn.upstreamCosts).toEqual([
    {
      upstreamCostUsd: requestCostUsd,
      fallbackCostUsd: 0,
      billingBasis: "upstream_cost",
    },
  ]);
  expect(turn.groupCost).toBe(requestCharge);
  expect(turn.stoppedForCredits).toBe(true);
}, 30_000);

it("joins every funding row of a chat debit to the saved delivered reply", async () => {
  const turn = await runTurn([oneRequestBudget, oneRequestBudget]);
  expect(turn.finalAnswer).toContain("The lookup is complete.");
  expect(turn.attribution).toHaveLength(2);
  expect(turn.debits.reduce((total, debit) => total - debit, 0)).toBeCloseTo(
    turn.groupCost ?? 0,
    6,
  );
  const chargeId = turn.attribution[0]?.chargeId;
  expect(chargeId).toBeString();
  expect(turn.replyId).toBeString();
  expect(chargeId).not.toBe(turn.replyId);
  for (const row of turn.attribution) {
    expect(row.chargeId).toBe(chargeId ?? null);
    expect(row.metadataChargeId).toBe(chargeId ?? undefined);
    expect(row.assistantMessageId).toBe(turn.replyId ?? null);
    expect(row.linkedReplyId).toBe(turn.replyId ?? null);
    expect(row.linkedReplyContent).toBe(turn.finalAnswer ?? null);
  }
}, 30_000);

it("keeps the assistant link empty for an incognito debit", async () => {
  const turn = await runTurn([twoRequestBudget], DefaultFolderId.INCOGNITO);
  expect(turn.finalAnswer).toContain("The lookup is complete.");
  expect(turn.attribution[0]?.assistantMessageId).toBeNull();
}, 30_000);

it("records the signed-in incognito run in the ledger without a stored chat", async () => {
  const turn = await runTurn([twoRequestBudget], DefaultFolderId.INCOGNITO);
  expect(turn.requests).toBe(2);
  expect(turn.debits).toEqual([-twoRequestCharge]);
}, 30_000);
