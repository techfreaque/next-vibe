import "server-only";

import { afterAll, beforeAll, expect, it } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { getLanguageAndCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { leads } from "next-vibe/identity/lead/db";
import { LeadSource } from "next-vibe/identity/lead/enum";

import {
  creditTransactions,
  creditWallets,
  type UsageMetadata,
} from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { providerGenerationAttempts } from "@/vibe/agent/ai-stream/provider-costs/db";
import { ChatModelId } from "@/vibe/agent/ai-stream/models";
import { ApiProvider } from "@/vibe/agent/models/models";
import { TtsModelId } from "@/vibe/agent/media/text-to-speech/models";
import { agentUsageLedger } from "@/vibe/agent/usage-meter/db";
import type { UsageMeterEntry } from "@/vibe/agent/usage-meter/schema";

import { loadOpenRouterLedgerCosts } from "./openrouter-ledger";

const leadId = crypto.randomUUID();
const attemptId = crypto.randomUUID();
const ownerReceiptId = `gen-owner-${attemptId}`;
const walletReceiptId = `gen-wallet-${attemptId}`;
const unknownReceiptId = `gen-unknown-${attemptId}`;
const fixtureGenerationIds = [
  `gen-${attemptId}`,
  ownerReceiptId,
  walletReceiptId,
  unknownReceiptId,
];
// A day no other test writes OpenRouter debits on.
const day = new Date("2031-03-06T12:00:00Z");

beforeAll(async () => {
  expect(await pgliteReady).toBeUndefined();
  const { country, language } = getLanguageAndCountryFromLocale(defaultLocale);
  await db.insert(leads).values({
    id: leadId,
    businessName: "",
    country,
    language,
    source: LeadSource.WEBSITE,
  });
  const [wallet] = await db
    .insert(creditWallets)
    .values({ leadId })
    .returning({ id: creditWallets.id });
  if (!wallet) {
    return expect.unreachable("Expected the fixture wallet");
  }
  const debit = (
    modelId: TtsModelId | ChatModelId,
    metadata: Omit<UsageMetadata, "cost" | "apiProvider">,
  ): typeof creditTransactions.$inferInsert => ({
    walletId: wallet.id,
    amount: -1,
    balanceAfter: 0,
    type: CreditTransactionType.USAGE,
    modelId,
    createdAt: day,
    metadata: { cost: 1, apiProvider: ApiProvider.OPENROUTER, ...metadata },
  });
  await db.insert(providerGenerationAttempts).values({
    id: attemptId,
    generationId: `gen-${attemptId}`,
    apiProvider: ApiProvider.OPENROUTER,
    modelId: ChatModelId.KIMI_K3,
    providerModel: "moonshotai/kimi-k3",
    startedAt: day,
    createdAt: day,
    finishReason: "content_filter",
    providerCostUsd: 0.05,
    reportedCostUsd: 0.05,
    costSource: "stream-usage",
    ledgered: false,
    lookupState: "settled",
  });
  const receipt = (
    generationId: string,
    providerCostUsd: number,
  ): typeof providerGenerationAttempts.$inferInsert => ({
    id: crypto.randomUUID(),
    generationId,
    apiProvider: ApiProvider.OPENROUTER,
    modelId: ChatModelId.KIMI_K3,
    providerModel: "moonshotai/kimi-k3",
    startedAt: day,
    createdAt: day,
    providerCostUsd,
    costSource: "generation-lookup",
    ledgered: true,
    lookupState: "settled",
  });
  await db.insert(providerGenerationAttempts).values([
    receipt(ownerReceiptId, 0.21),
    receipt(ownerReceiptId, 0.21),
    receipt(walletReceiptId, 0.125),
    receipt(unknownReceiptId, 0.41),
  ]);
  const ownerEntry = (providerRequestIds: string[]): UsageMeterEntry => ({
    id: crypto.randomUUID(),
    source: { kind: "api-key", provider: ApiProvider.OPENROUTER },
    cashCost: { basis: "estimated", usd: 1.5 },
    listValue: { basis: "unavailable" },
    settlement: "completed-turn",
    evidence: {
      provider: ApiProvider.OPENROUTER,
      providerModel: "moonshotai/kimi-k3",
      upstreamProvider: null,
      requestCount: providerRequestIds.length,
      providerRequestIds,
      attempts: [],
      nativeReportedUsd: null,
      quotaShare: null,
    },
  });
  await db.insert(agentUsageLedger).values(
    [
      ownerEntry([ownerReceiptId, walletReceiptId]),
      ownerEntry([ownerReceiptId]),
    ].map((entry) => ({
      id: entry.id,
      runId: crypto.randomUUID(),
      chargeKey: "fixture",
      actorId: leadId,
      feature: "fixture",
      source: `api-key:${ApiProvider.OPENROUTER}`,
      entry,
      // The metered turn finished the day after the generation started.
      createdAt: new Date("2031-03-07T00:01:00Z"),
    })),
  );
  await db.insert(creditTransactions).values([
    // OpenRouter speech: no reported cost, billed at the list price.
    debit(TtsModelId.ELEVENLABS_RIVER, {
      billingBasis: "token_price",
      upstreamCostUsd: 0,
      fallbackCostUsd: 0.5,
    }),
    debit(TtsModelId.ELEVENLABS_RIVER, {
      billingBasis: "token_price",
      upstreamCostUsd: 0,
      fallbackCostUsd: 0.25,
    }),
    // Chat: the provider-reported cost.
    debit(ChatModelId.KIMI_K3, {
      billingBasis: "upstream_cost",
      upstreamCostUsd: 0.125,
      fallbackCostUsd: 0,
      providerJobIds: [walletReceiptId],
    }),
  ]);
});

afterAll(async () => {
  await db.delete(agentUsageLedger).where(eq(agentUsageLedger.actorId, leadId));
  await db.delete(providerGenerationAttempts).where(inArray(providerGenerationAttempts.generationId, fixtureGenerationIds));
  await db.delete(creditWallets).where(eq(creditWallets.leadId, leadId));
  await db.delete(leads).where(eq(leads.id, leadId));
});

it("counts a list-price debit at its recorded list-price cost and a reported one at the reported cost", async () => {
  const rows = await loadOpenRouterLedgerCosts(
    new Date("2031-03-06T00:00:00Z"),
    new Date("2031-03-07T00:00:00Z"),
  );
  const byModel = new Map(rows.filter((row) => row.absorbedUsd === undefined).map((row) => [row.modelId, row.ledgerUsd]));
  expect(byModel.get(TtsModelId.ELEVENLABS_RIVER)).toBeCloseTo(0.75, 9);
  expect(byModel.get(ChatModelId.KIMI_K3)).toBeCloseTo(0.125, 9);
  expect(rows.find((row) => row.absorbedUsd !== undefined)).toMatchObject({
    modelId: ChatModelId.KIMI_K3,
    ledgerUsd: 0.21,
    absorbedUsd: 0.05,
  });
});
