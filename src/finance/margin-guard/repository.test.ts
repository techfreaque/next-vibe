/**
 * Margin guard window and model totals: the guard reconciles the last
 * closed UTC day, checks every media model and any other model with
 * absorbed attempts (its ledger rows joined in), never a chat model
 * without absorbed cost in the operating margin check. The paid margin
 * check covers every model with recorded paid usage, independently.
 */

import { describe, expect, it } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  creditTransactions,
  creditWallets,
  type UsageUpstreamCost,
} from "@/credits/db";
import { CreditFundingType, CreditTransactionType } from "@/credits/enum";
import { PAID_NET_CASH_PER_CREDIT_USD } from "@/products/constants";
import { ChatModelId } from "@/vibe/agent/ai-stream/models";
import { providerGenerationAttempts } from "@/vibe/agent/ai-stream/provider-costs/db";
import { ApiProvider } from "@/vibe/agent/models/models";
import { agentUsageLedger } from "@/vibe/agent/usage-meter/db";
import { VIDEO_GEN_ALIAS } from "@/vibe/agent/media/video-generation/constants";
import { VideoGenModelId } from "@/vibe/agent/media/video-generation/models";

import { financeProviderSnapshots } from "../db";
import { FinanceSource } from "../enum";
import { scopedTranslation } from "../i18n";
import { defaultFinanceDeps } from "../repository";
import { FinanceMarginGuardRepository } from "./repository";

function expectWalletReconciliation(
  result: Awaited<ReturnType<typeof FinanceMarginGuardRepository.check>>,
  provider: string,
  expected: {
    hours: number;
    walletUsd: number;
    ledgerUsd: number;
    absorbedUsd: number;
    unexplainedUsd: number;
  },
): void {
  expect(result.success ? true : result.message).toBe(true);
  if (!result.success) {
    return;
  }
  const lines = result.data.reconcile
    .split("\n")
    .filter((line) => line.startsWith(`Reconcile ${provider} (`));
  expect(lines).toHaveLength(1);
  const line = lines[0] ?? "";
  expect({
    hours: Number(line.match(/\((\d+(?:\.\d+)?) wallet hours\)/)?.[1]),
    walletUsd: Number(line.match(/\bwallet \$(-?\d+(?:\.\d+)?)/)?.[1]),
    ledgerUsd: Number(line.match(/\bledger \$(-?\d+(?:\.\d+)?)/)?.[1]),
    absorbedUsd: Number(line.match(/\babsorbed \$(-?\d+(?:\.\d+)?)/)?.[1]),
    unexplainedUsd: Number(line.match(/\bunexplained \$(-?\d+(?:\.\d+)?)/)?.[1]),
  }).toEqual(expected);
}

describe("margin guard repository", () => {
  it("reports a small paid chat loss without treating free or grant debits as paid", async () => {
    await pgliteReady;
    const walletId = crypto.randomUUID();
    const createdAt = new Date("2031-07-14T05:00:00Z");
    const paidCredits = 10;
    const netRevenue = (paidCredits * PAID_NET_CASH_PER_CREDIT_USD).toFixed(2);
    try {
      await db.insert(creditWallets).values({ id: walletId });
      await db.insert(creditTransactions).values(
        [
          {
            fundingType: CreditFundingType.SUBSCRIPTION,
            credits: paidCredits,
            cost: 0.1,
            shownPriceCarriedUsd: 0.05,
          },
          {
            fundingType: CreditFundingType.FREE_ALLOWANCE,
            credits: 40,
            cost: 0.2,
            shownPriceCarriedUsd: 0.15,
          },
          {
            fundingType: CreditFundingType.ADMIN_GRANT,
            credits: 200,
            cost: 0.5,
            shownPriceCarriedUsd: 0,
          },
        ].map(
          ({
            fundingType,
            credits,
            cost,
            shownPriceCarriedUsd,
          }): typeof creditTransactions.$inferInsert => ({
            walletId,
            type: CreditTransactionType.USAGE,
            fundingType,
            amount: -credits,
            balanceAfter: 0,
            modelId: ChatModelId.CLAUDE_OPUS_5_5,
            createdAt,
            metadata: {
              cost: credits,
              apiProvider: ApiProvider.NANO_GPT,
              upstreamCostUsd: cost,
              shownPriceCarriedUsd,
              fallbackCostUsd: 0,
              upstreamProvider: null,
              billingBasis: "upstream_cost",
            },
          }),
        ),
      );
      const { t } = scopedTranslation.scopedT(defaultLocale);
      const result = await FinanceMarginGuardRepository.check(
        { dryRun: true },
        createEndpointLogger(false, defaultLocale),
        t,
        new Date("2031-07-15T00:00:00Z"),
      );
      expect(result.success ? true : result.message).toBe(true);
      if (result.success) {
        expect(result.data.modelsChecked).toBe(1);
        expect(result.data.alertsSent).toBe(0);
        expect(result.data.belowTarget).toContain(
          "claude-opus-5.5 (nano-gpt) (paid usage)",
        );
        expect(result.data.belowTarget).toContain(
          `cash $0.10 vs net revenue $${netRevenue}, 1 jobs, $0.05 carried above shown price`,
        );
      }
    } finally {
      await db.delete(creditWallets).where(eq(creditWallets.id, walletId));
    }
  });

  it("matches a late video settlement to the wallet capture that contains its queue debit", async () => {
    await pgliteReady;
    const snapshotId = crypto.randomUUID();
    const walletId = crypto.randomUUID();
    const captureStart = new Date("2031-07-14T01:11:30Z");
    const captureEnd = new Date("2031-07-14T02:11:30Z");
    const queuedAt = new Date("2031-07-14T02:09:00Z");
    const settledAt = new Date("2031-07-14T02:12:40Z");
    const queuePrefix = queuedAt.getTime().toString(16).padStart(12, "0");
    const queueId = `${queuePrefix.slice(0, 8)}-${queuePrefix.slice(8)}-7000-8000-000000000000`;

    try {
      await db.insert(financeProviderSnapshots).values({
        id: snapshotId,
        provider: FinanceSource.VENICE,
        bucketAt: new Date("2031-07-14T02:00:00Z"),
        capturedAt: captureEnd,
        elapsedHours: 1,
        spendUsd: 1.3,
        spendEvidence: "balance-delta",
      });
      await db.insert(creditWallets).values({ id: walletId });
      await db.insert(creditTransactions).values({
        walletId,
        type: CreditTransactionType.USAGE,
        amount: -222,
        balanceAfter: 0,
        feature: VIDEO_GEN_ALIAS,
        modelId: VideoGenModelId.WAN_3_0_UNCENSORED,
        providerJobId: queueId,
        createdAt: settledAt,
        metadata: {
          cost: 222,
          apiProvider: ApiProvider.VENICE_AI,
          upstreamCostUsd: 1.3,
          fallbackCostUsd: 0,
          upstreamProvider: null,
          billingBasis: "token_price",
        },
      });
      const { t } = scopedTranslation.scopedT(defaultLocale);
      const result = await FinanceMarginGuardRepository.check(
        { dryRun: true },
        createEndpointLogger(false, defaultLocale),
        t,
        new Date("2031-07-15T00:00:00Z"),
      );
      expectWalletReconciliation(result, "Venice", {
        hours: 1,
        walletUsd: 1.3,
        ledgerUsd: 1.3,
        absorbedUsd: 0,
        unexplainedUsd: 0,
      });
      const { usageBreakdown } = defaultFinanceDeps.usageLedger;
      const byWallet = await usageBreakdown(
        [ApiProvider.VENICE_AI],
        captureStart,
        captureEnd,
        "wallet-debit",
      );
      const bySettlement = await usageBreakdown(
        [ApiProvider.VENICE_AI],
        captureStart,
        captureEnd,
      );
      expect(byWallet.upstreamCostUsd).toBe(1.3);
      expect(bySettlement.upstreamCostUsd).toBe(0);
    } finally {
      await db
        .delete(financeProviderSnapshots)
        .where(eq(financeProviderSnapshots.id, snapshotId));
      await db.delete(creditWallets).where(eq(creditWallets.id, walletId));
    }
  });

  it("uses the UTC usage day for a wallet that posts model totals in a batch", async () => {
    await pgliteReady;
    const snapshotId = crypto.randomUUID();
    const walletId = crypto.randomUUID();
    try {
      await db.insert(financeProviderSnapshots).values({
        id: snapshotId,
        provider: FinanceSource.MODELSLAB,
        bucketAt: new Date("2031-07-15T00:00:00Z"),
        capturedAt: new Date("2031-07-15T00:50:00Z"),
        elapsedHours: 24,
        spendUsd: 3,
        spendEvidence: "balance-delta",
      });
      await db.insert(creditWallets).values({ id: walletId });
      await db.insert(creditTransactions).values(
        [
          { createdAt: new Date("2031-07-14T00:20:00Z"), cost: 1 },
          { createdAt: new Date("2031-07-14T23:40:00Z"), cost: 2 },
          { createdAt: new Date("2031-07-15T00:20:00Z"), cost: 0.5 },
        ].map(({ createdAt, cost }) => ({
          walletId,
          type: CreditTransactionType.USAGE,
          amount: -200,
          balanceAfter: 0,
          createdAt,
          metadata: { cost: 200, apiProvider: ApiProvider.MODELSLAB, upstreamCostUsd: cost },
        })),
      );
      const { t } = scopedTranslation.scopedT(defaultLocale);
      const result = await FinanceMarginGuardRepository.check(
        { dryRun: true },
        createEndpointLogger(false, defaultLocale),
        t,
        new Date("2031-07-15T01:00:00Z"),
      );
      expectWalletReconciliation(result, "ModelsLab", {
        hours: 1,
        walletUsd: 3,
        ledgerUsd: 3,
        absorbedUsd: 0,
        unexplainedUsd: 0,
      });
    } finally {
      await db.delete(creditWallets).where(eq(creditWallets.id, walletId));
      await db.delete(financeProviderSnapshots).where(eq(financeProviderSnapshots.id, snapshotId));
    }
  });

  it("uses a measured dashboard counter even when the adapter falls back to ledger estimates", async () => {
    await pgliteReady;
    const measuredId = crypto.randomUUID();
    const estimatedId = crypto.randomUUID();
    const confirmedId = crypto.randomUUID();
    const provisionalId = crypto.randomUUID();
    try {
      await db.insert(financeProviderSnapshots).values([
        {
          id: measuredId,
          provider: FinanceSource.UNCENSORED_AI,
          bucketAt: new Date("2031-07-14T01:00:00Z"),
          capturedAt: new Date("2031-07-14T01:12:00Z"),
          elapsedHours: 1,
          spendUsd: 3,
          spendEvidence: "counter",
        },
        {
          id: estimatedId,
          provider: FinanceSource.UNCENSORED_AI,
          bucketAt: new Date("2031-07-14T02:00:00Z"),
          capturedAt: new Date("2031-07-14T02:12:00Z"),
          elapsedHours: 1,
          spendUsd: 9,
          spendEvidence: "usage-estimate",
        },
      ]);
      const attempt = {
        apiProvider: ApiProvider.UNCENSORED_AI,
        modelId: ChatModelId.UNCENSORED_LM_V1_2,
        providerCostUsd: 0.05,
        endedBy: "http-error",
        lookupState: "settled",
        ledgered: false,
        startedAt: new Date("2031-07-14T01:02:00Z"),
      } satisfies Omit<typeof providerGenerationAttempts.$inferInsert, "id">;
      await db.insert(providerGenerationAttempts).values([
        { ...attempt, id: confirmedId, costSource: "catalog-price" },
        { ...attempt, id: provisionalId, costSource: "estimate" },
      ]);
      const { t } = scopedTranslation.scopedT(defaultLocale);
      const result = await FinanceMarginGuardRepository.check(
        { dryRun: true },
        createEndpointLogger(false, defaultLocale),
        t,
        new Date("2031-07-15T00:00:00Z"),
      );
      expectWalletReconciliation(result, "uncensored.ai", {
        hours: 1,
        walletUsd: 3,
        ledgerUsd: 0,
        absorbedUsd: 0.05,
        unexplainedUsd: 2.95,
      });
    } finally {
      await db
        .delete(providerGenerationAttempts)
        .where(inArray(providerGenerationAttempts.id, [confirmedId, provisionalId]));
      await db
        .delete(financeProviderSnapshots)
        .where(eq(financeProviderSnapshots.id, measuredId));
      await db
        .delete(financeProviderSnapshots)
        .where(eq(financeProviderSnapshots.id, estimatedId));
    }
  });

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
      expectWalletReconciliation(result, "NanoGPT", {
        hours: 1,
        walletUsd: 3,
        ledgerUsd: 0,
        absorbedUsd: 3,
        unexplainedUsd: 0,
      });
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

  it("names model, host, both prices and our share when a host bills above the list price", async () => {
    await pgliteReady;
    const walletId = crypto.randomUUID();
    const row = (
      upstreamProvider: string,
      upstreamCostUsd: number,
      shownPriceCarriedUsd: number | undefined,
    ): typeof creditTransactions.$inferInsert => ({
      walletId,
      type: CreditTransactionType.USAGE,
      amount: -1,
      balanceAfter: 0,
      modelId: ChatModelId.KIMI_K3,
      createdAt: new Date("2031-08-04T10:00:00Z"),
      metadata: {
        cost: 1,
        apiProvider: ApiProvider.OPENROUTER,
        upstreamCostUsd,
        fallbackCostUsd: 0,
        upstreamProvider,
        billingBasis: "upstream_cost",
        shownPriceCarriedUsd,
      },
    });
    try {
      await db.insert(creditWallets).values({ id: walletId });
      await db.insert(creditTransactions).values([
        row("Particle AI", 0.045, 0.037),
        row("Particle AI", 0.031, 0.017),
        row("Wafer", 0.01, undefined),
        row("Fireworks", 0.004, 0.001),
      ]);
      const { t } = scopedTranslation.scopedT(defaultLocale);
      const result = await FinanceMarginGuardRepository.check(
        { dryRun: true },
        createEndpointLogger(false, defaultLocale),
        t,
        new Date("2031-08-05T00:00:00Z"),
      );
      expect(result.success ? result.data.belowTarget : result.message).toBe(
        "Above list price kimi-k3 (openrouter, host Particle AI): billed $0.0760 vs listed $0.0220, carried $0.0540 across 2 answers",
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
      expectWalletReconciliation(result, "NanoGPT", {
        hours: 24,
        walletUsd: 17.65,
        ledgerUsd: 0,
        absorbedUsd: 0.65,
        unexplainedUsd: 17,
      });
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
      expectWalletReconciliation(result, "NanoGPT", {
        hours: 1,
        walletUsd: 4.5,
        ledgerUsd: 0,
        absorbedUsd: 0,
        unexplainedUsd: 4.5,
      });
    } finally {
      await db
        .delete(financeProviderSnapshots)
        .where(eq(financeProviderSnapshots.id, snapshotId));
    }
  });
});
