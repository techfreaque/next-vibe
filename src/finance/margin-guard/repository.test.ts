/**
 * Margin guard window and model totals: the guard reconciles the last
 * closed UTC day, checks every media model and any other model with
 * absorbed attempts (its ledger rows joined in), never a chat model
 * without absorbed cost.
 */

import { describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  creditTransactions,
  creditWallets,
  type UsageUpstreamCost,
} from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { ChatModelId } from "@/vibe/agent/ai-stream/models";
import { providerGenerationAttempts } from "@/vibe/agent/ai-stream/provider-costs/db";
import { ApiProvider } from "@/vibe/agent/models/models";
import { agentUsageLedger } from "@/vibe/agent/usage-meter/db";

import { financeProviderSnapshots } from "../db";
import { FinanceSource } from "../enum";
import { scopedTranslation } from "../i18n";
import { FinanceMarginGuardRepository } from "./repository";

describe("margin guard repository", () => {
  it("reconciles owner receipts only within measured wallet intervals", async () => {
    await pgliteReady;
    const snapshotId = crypto.randomUUID();
    const attemptId = crypto.randomUUID();
    const runId = crypto.randomUUID();
    const actorId = crypto.randomUUID();
    const capturedAt = new Date("2031-04-04T02:13:00Z");
    const chargedAt = new Date("2031-04-04T01:14:00Z");
    const providerRequestId = "fixture-wallet-owner";
    try {
      await db.insert(financeProviderSnapshots).values({
        id: snapshotId,
        provider: FinanceSource.NANO_GPT,
        bucketAt: new Date("2031-04-04T02:00:00Z"),
        capturedAt,
        elapsedHours: 1,
        spendUsd: 3,
        spendEvidence: "balance-delta",
      });
      await db.insert(providerGenerationAttempts).values({
        id: attemptId,
        apiProvider: ApiProvider.NANO_GPT,
        generationId: providerRequestId,
        startedAt: chargedAt,
        providerCostUsd: 3,
        costSource: "generation-lookup",
        ledgered: true,
        lookupState: "settled",
      });
      await db.insert(agentUsageLedger).values(
        [chargedAt, new Date("2031-04-04T01:12:00Z"), capturedAt].map((createdAt): typeof agentUsageLedger.$inferInsert => {
          const id = crypto.randomUUID();
          return {
            id,
            runId,
            chargeKey: id,
            actorId,
            feature: "fixture",
            source: `api-key:${ApiProvider.NANO_GPT}`,
            reportedCostUsd: 3,
            createdAt,
            entry: {
              id,
              source: { kind: "api-key", provider: ApiProvider.NANO_GPT },
              cashCost: { basis: "reported", usd: 3 },
              listValue: { basis: "unavailable" },
              settlement: "completed-turn",
              evidence: {
                provider: ApiProvider.NANO_GPT,
                providerModel: null,
                upstreamProvider: null,
                requestCount: 1,
                providerRequestIds: [providerRequestId],
                attempts: [],
                nativeReportedUsd: null,
                quotaShare: null,
              },
            },
          };
        }),
      );
      const { t } = scopedTranslation.scopedT(defaultLocale);
      const result = await FinanceMarginGuardRepository.check(
        { dryRun: true },
        createEndpointLogger(false, defaultLocale),
        t,
        new Date("2031-04-05T00:00:00Z"),
      );
      expect(result.success ? result.data.reconcile : result.message).toContain(
        "Reconcile NanoGPT (1 wallet hours): wallet $3.00 = ledger $0.00 + absorbed $3.00 + unexplained $0.00",
      );
    } finally {
      await db.delete(agentUsageLedger).where(eq(agentUsageLedger.runId, runId));
      await db.delete(providerGenerationAttempts).where(eq(providerGenerationAttempts.id, attemptId));
      await db.delete(financeProviderSnapshots).where(eq(financeProviderSnapshots.id, snapshotId));
    }
  });

  it("lists per provider what stopped answers cost beyond what people paid", async () => {
    await pgliteReady;
    const walletId = crypto.randomUUID();
    const row = (
      apiProvider: ApiProvider,
      billingBasis: UsageUpstreamCost["billingBasis"],
      cutOffCarriedUsd: number | undefined,
    ): typeof creditTransactions.$inferInsert => ({
      walletId,
      type: CreditTransactionType.USAGE,
      amount: -1,
      balanceAfter: 0,
      modelId: ChatModelId.GLM_5_3_UNCENSORED,
      createdAt: new Date("2031-07-04T10:00:00Z"),
      metadata: {
        cost: 1,
        apiProvider,
        upstreamCostUsd: 0.01,
        fallbackCostUsd: 0,
        upstreamProvider: null,
        billingBasis,
        cutOffCarriedUsd,
      },
    });
    try {
      await db.insert(creditWallets).values({ id: walletId });
      await db
        .insert(creditTransactions)
        .values([
          row(ApiProvider.NANO_GPT, "upstream_cost", 0.004),
          row(ApiProvider.NANO_GPT, "token_price", 0.001),
          row(ApiProvider.NANO_GPT, "upstream_cost", undefined),
          row(ApiProvider.OPENUNCENSORED, "token_price", 0.002),
        ]);
      const { t } = scopedTranslation.scopedT(defaultLocale);
      const result = await FinanceMarginGuardRepository.check(
        { dryRun: true },
        createEndpointLogger(false, defaultLocale),
        t,
        new Date("2031-07-05T00:00:00Z"),
      );
      expect(result.success ? result.data.reconcile : result.message).toBe(
        [
          "Stopped answers nano-gpt: carried $0.0050 across 2 answers (provider receipts: $0.0040 across 1)",
          "Stopped answers openuncensored: carried $0.0020 across 1 answers (provider receipts: $0.0000 across 0)",
        ].join("\n"),
      );
    } finally {
      await db.delete(creditWallets).where(eq(creditWallets.id, walletId));
    }
  });

  it("uses the last closed UTC day as its window", () => {
    expect(
      FinanceMarginGuardRepository.window(
        new Date("2026-12-06T07:37:12.000Z"),
      ),
    ).toEqual({
      from: new Date("2026-12-05T00:00:00.000Z"),
      to: new Date("2026-12-06T00:00:00.000Z"),
    });
  });

  it("joins absorbed attempts to their model's ledger rows", () => {
    const models = FinanceMarginGuardRepository.modelTotals(
      [
        // Chat model with absorbed attempts: checked with its ledger cost.
        {
          hour: "2026-12-05T10",
          apiProvider: "openrouter",
          modelId: "kimi-k3",
          credits: 900,
          costUsd: 5.1,
          jobs: 60,
          atCostCredits: 0,
          atCostUsd: 0,
          atCostJobs: 0,
        },
        // Chat model without absorbed attempts: left to the provider line.
        {
          hour: "2026-12-05T10",
          apiProvider: "openrouter",
          modelId: "deepseek-v4.1-flash",
          credits: 400,
          costUsd: 2,
          jobs: 30,
          atCostCredits: 0,
          atCostUsd: 0,
          atCostJobs: 0,
        },
        // Media model: always checked.
        {
          hour: "2026-12-05T11",
          apiProvider: "modelslab",
          modelId: "hailuo-2-3-fast-i2v",
          credits: 240,
          costUsd: 1.5,
          jobs: 4,
          atCostCredits: 0,
          atCostUsd: 0,
          atCostJobs: 0,
        },
      ],
      [
        {
          hour: "2026-12-05T10",
          apiProvider: "openrouter",
          modelId: "kimi-k3",
          absorbedUsd: 0.4,
          attempts: 11,
        },
        // Absorbed only (every job failed): checked from its absorbed cost.
        {
          hour: "2026-12-05T12",
          apiProvider: "openrouter",
          modelId: "grok-imagine-video-1.5-lite",
          absorbedUsd: 0.3,
          attempts: 2,
        },
        // No model id: counts for the provider line only.
        {
          hour: "2026-12-05T12",
          apiProvider: "openrouter",
          modelId: null,
          absorbedUsd: 0.1,
          attempts: 1,
        },
      ],
    );
    expect(
      models
        .map((m) => [
          m.modelId,
          m.ledgerCostUsd,
          m.absorbedCostUsd,
          m.absorbedAttempts,
          m.credits,
        ])
        .toSorted((a, b) => String(a[0]).localeCompare(String(b[0]))),
    ).toEqual([
      ["grok-imagine-video-1.5-lite", 0, 0.3, 2, 0],
      ["hailuo-2-3-fast-i2v", 1.5, 0, 0, 240],
      ["kimi-k3", 5.1, 0.4, 11, 900],
    ]);
  });

  it("keeps provider-billed refusals charged at cost out of a model's margin", () => {
    // Prod 2026-12-17: every Grok Imagine video was a refusal recovered at
    // cost (Max 2026-12-13), read as "0.0% net" by the guard.
    const models = FinanceMarginGuardRepository.modelTotals(
      [
        {
          hour: "2026-12-17T22",
          apiProvider: "openrouter",
          modelId: "grok-imagine-video-1.5-lite",
          credits: 95.49 + 31.9,
          costUsd: 0.75 + 0.17,
          jobs: 4,
          atCostCredits: 95.49,
          atCostUsd: 0.75,
          atCostJobs: 3,
        },
      ],
      [],
    );
    expect(models).toHaveLength(1);
    const model = models[0];
    expect(model?.modelId).toBe("grok-imagine-video-1.5-lite");
    expect(model?.jobs).toBe(1);
    expect(model?.ledgerCostUsd).toBeCloseTo(0.17, 9);
    expect(model?.credits).toBeCloseTo(31.9, 9);
    expect(model?.atCostUsd).toBeCloseTo(0.75, 9);
    expect(model?.atCostCredits).toBeCloseTo(95.49, 9);
    expect(model?.atCostJobs).toBe(3);
  });

  it("uses NanoGPT closed-day usage API instead of hold-skewed balance deltas", async () => {
    await pgliteReady;
    const snapshotId = crypto.randomUUID();
    const attemptId = crypto.randomUUID();
    const requestUrls: string[] = [];
    try {
      // Simulate a temporary pre-auth hold inflating balance-delta ($18.26)
      // while the provider's authoritative day usage API reports $17.65.
      await db.insert(financeProviderSnapshots).values({
        id: snapshotId,
        provider: FinanceSource.NANO_GPT,
        bucketAt: new Date("2031-05-04T10:00:00Z"),
        capturedAt: new Date("2031-05-04T10:11:00Z"),
        elapsedHours: 1,
        spendUsd: 18.26,
        spendEvidence: "balance-delta",
      });
      await db.insert(providerGenerationAttempts).values({
        id: attemptId,
        apiProvider: ApiProvider.NANO_GPT,
        generationId: "fixture-nanogpt-day-usage",
        startedAt: new Date("2031-05-04T11:30:00Z"),
        providerCostUsd: 0.65,
        costSource: "generation-lookup",
        ledgered: false,
        lookupState: "settled",
      });
      const { t } = scopedTranslation.scopedT(defaultLocale);
      const result = await FinanceMarginGuardRepository.check(
        { dryRun: true },
        createEndpointLogger(false, defaultLocale),
        t,
        new Date("2031-05-05T07:38:00Z"),
        {
          apiKey: (source) =>
            source === FinanceSource.NANO_GPT ? "test-nano-key" : undefined,
          http: (req) => {
            requestUrls.push(req.url);
            return Promise.resolve({
              status: 200,
              json: {
                object: "usage",
                totals: { netCostUsd: 17.65 },
              },
            });
          },
        },
      );
      expect(requestUrls).toEqual([
        "https://api.nano-gpt.com/api/v1/usage?from=2031-05-04&to=2031-05-04&group_by=day",
      ]);
      expect(result.success ? result.data.reconcile : result.message).toContain(
        "Reconcile NanoGPT (24 wallet hours): wallet $17.65 = ledger $0.00 + absorbed $0.65 + unexplained $17.00",
      );
    } finally {
      await db
        .delete(providerGenerationAttempts)
        .where(eq(providerGenerationAttempts.id, attemptId));
      await db
        .delete(financeProviderSnapshots)
        .where(eq(financeProviderSnapshots.id, snapshotId));
    }
  });

  it("falls back to wallet snapshots when NanoGPT day usage API fails", async () => {
    await pgliteReady;
    const snapshotId = crypto.randomUUID();
    try {
      await db.insert(financeProviderSnapshots).values({
        id: snapshotId,
        provider: FinanceSource.NANO_GPT,
        bucketAt: new Date("2031-05-06T10:00:00Z"),
        capturedAt: new Date("2031-05-06T10:11:00Z"),
        elapsedHours: 1,
        spendUsd: 4.5,
        spendEvidence: "balance-delta",
      });
      const { t } = scopedTranslation.scopedT(defaultLocale);
      const result = await FinanceMarginGuardRepository.check(
        { dryRun: true },
        createEndpointLogger(false, defaultLocale),
        t,
        new Date("2031-05-07T07:38:00Z"),
        {
          apiKey: (source) =>
            source === FinanceSource.NANO_GPT ? "test-nano-key" : undefined,
          http: () => Promise.resolve({ status: 503, json: null }),
        },
      );
      expect(result.success ? result.data.reconcile : result.message).toContain(
        "Reconcile NanoGPT (1 wallet hours): wallet $4.50 = ledger $0.00 + absorbed $0.00 + unexplained $4.50",
      );
    } finally {
      await db
        .delete(financeProviderSnapshots)
        .where(eq(financeProviderSnapshots.id, snapshotId));
    }
  });
});
