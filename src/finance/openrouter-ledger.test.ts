import "server-only";

import { afterAll, beforeAll, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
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
import { TtsModelId } from "@/vibe/agent/text-to-speech/models";

import { loadOpenRouterLedgerCosts } from "./openrouter-ledger";

const leadId = crypto.randomUUID();
const attemptId = crypto.randomUUID();
// A day no other test writes OpenRouter debits on.
const day = new Date("2031-03-04T12:00:00Z");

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
    }),
  ]);
});

afterAll(async () => {
  await db.delete(providerGenerationAttempts).where(eq(providerGenerationAttempts.id, attemptId));
  await db.delete(creditWallets).where(eq(creditWallets.leadId, leadId));
  await db.delete(leads).where(eq(leads.id, leadId));
});

it("counts a list-price debit at its recorded list-price cost and a reported one at the reported cost", async () => {
  const rows = await loadOpenRouterLedgerCosts(
    new Date("2031-03-04T00:00:00Z"),
    new Date("2031-03-05T00:00:00Z"),
  );
  const byModel = new Map(rows.filter((row) => row.absorbedUsd === undefined).map((row) => [row.modelId, row.ledgerUsd]));
  expect(byModel.get(TtsModelId.ELEVENLABS_RIVER)).toBeCloseTo(0.75, 9);
  expect(byModel.get(ChatModelId.KIMI_K3)).toBeCloseTo(0.125, 9);
  expect(rows.find((row) => row.absorbedUsd !== undefined)).toMatchObject({
    modelId: ChatModelId.KIMI_K3,
    ledgerUsd: 0,
    absorbedUsd: 0.05,
  });
});
