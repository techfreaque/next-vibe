/**
 * Provider cost settle against the database: recorded OpenRouter attempts are
 * matched to the usage ledger (provider_job_id and metadata.providerJobIds),
 * attempts without a streamed cost get the generation-stats lookup (injected,
 * no live calls), and only unledgered attempts count as absorbed cost.
 * The user's ledger rows are never touched.
 */

import { afterAll, describe, expect, it } from "bun:test";
import { eq, inArray } from "drizzle-orm";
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

import type { CutOffCostResult } from "../repository/errors/cut-off-cost";
import { providerGenerationAttempts } from "./db";
import { recordNanoGptRequestEnd } from "./nano-gpt-receipts";
import { attemptRow } from "./recorder";
import { ProviderCostsRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const creditsT = creditsScopedTranslation.scopedT(defaultLocale).t;
const stamp = Date.now();
const ids = {
  ledgeredHead: `gen-${stamp}-SettleLedgerHead`,
  ledgeredStep: `gen-${stamp}-SettleLedgerStep`,
  absorbedStreamed: `gen-${stamp}-SettleAbsorbedStream`,
  absorbedLookup: `gen-${stamp}-SettleAbsorbedLookup`,
  pending404: `gen-${stamp}-SettlePending404`,
  nanoLedgered: `nano-${stamp}-SettleLedger`,
  nanoBilledStep: `req_${stamp}-SettleTurnStep`,
  nanoUnbilled: `req_${stamp}-SettleTurnCut`,
};
const rowIds: string[] = [];
const originalDeps = ProviderCostsRepository.deps;

afterAll(async () => {
  ProviderCostsRepository.deps = originalDeps;
  if (rowIds.length > 0) {
    await db
      .delete(providerGenerationAttempts)
      .where(inArray(providerGenerationAttempts.id, rowIds));
  }
});

/** An attempt that became due long ago (sorted ahead of any other row). */
async function insertAttempt(
  generationId: string,
  reportedCostUsd: number | null,
  offsetMs: number,
  apiProvider: ApiProvider = ApiProvider.OPENROUTER,
): Promise<string> {
  const id = crypto.randomUUID();
  rowIds.push(id);
  const startedAt = new Date(Date.now() - 3 * 60 * 60_000);
  await db.insert(providerGenerationAttempts).values({
    ...attemptRow({
      id,
      generationId,
      modelId: ChatModelId.CLAUDE_SONNET_5_5,
      providerModel: "anthropic/claude-sonnet-5.5",
      upstreamProvider: null,
      threadId: null,
      messageId: null,
      attempt: 1,
      httpStatus: 200,
      endedBy: reportedCostUsd === null ? "cancelled" : "body",
      finishReason: reportedCostUsd === null ? null : "content_filter",
      reportedCostUsd,
      startedAt,
      endedAt: startedAt,
    }),
    apiProvider,
    nextLookupAt: new Date(Date.UTC(2000, 0, 1) + offsetMs),
  });
  return id;
}

describe("ProviderCostsRepository.settle", () => {
  it("reclaims a prematurely failed NanoGPT lookup inside the receipt window", async () => {
    const now = Date.now();
    const hourMs = 60 * 60_000;
    const generationId = `req_${stamp}-PrematureFailure`;
    const lateGenerationId = `req_${stamp}-PrematureLateFailure`;
    const recoverable = await insertAttempt(
      generationId,
      null,
      0,
      ApiProvider.NANO_GPT,
    );
    const expired = await insertAttempt(
      `req_${stamp}-ExpiredFailure`,
      null,
      1,
      ApiProvider.NANO_GPT,
    );
    const finalAttemptDone = await insertAttempt(
      `req_${stamp}-FinalAttemptDone`,
      null,
      2,
      ApiProvider.NANO_GPT,
    );
    const lateRecoverable = await insertAttempt(
      lateGenerationId,
      null,
      3,
      ApiProvider.NANO_GPT,
    );
    for (const [id, ageHours, hoursSinceFailure, lookupAttempts, lastLookupFailure] of [
      [recoverable, 20, 1, 1, "HTTP 403"],
      [expired, 25, 8, 4, "HTTP 403"],
      [finalAttemptDone, 23.75, 0.1, 7, "HTTP 403"],
      [lateRecoverable, 23.75, 2, 5, "HTTP 404"],
    ] as const) {
      await db
        .update(providerGenerationAttempts)
        .set({
          startedAt: new Date(now - ageHours * hourMs),
          endedAt: new Date(now - (ageHours - 1) * hourMs),
          settledAt: new Date(now - hoursSinceFailure * hourMs),
          lookupAttempts,
          lookupState: "failed",
          lastLookupFailure,
        })
        .where(eq(providerGenerationAttempts.id, id));
    }

    const lookups: string[] = [];
    ProviderCostsRepository.deps = {
      ...originalDeps,
      now: () => now,
      sleep: () => Promise.resolve(),
      lookupNanoGpt: (id) => {
        lookups.push(id);
        return Promise.resolve({
          kind: "receipt",
          usd: 0.02,
          accountedAt: new Date(now - 19 * hourMs),
        });
      },
    };
    try {
      const result = await ProviderCostsRepository.settle(
        { batchSize: 2, dryRun: false },
        logger,
        defaultLocale,
      );
      expect(result.success && result.data.settled).toBe(2);
      expect(lookups).toEqual([generationId, lateGenerationId]);
      const [row] = await db
        .select()
        .from(providerGenerationAttempts)
        .where(eq(providerGenerationAttempts.id, recoverable));
      expect(row).toMatchObject({
        lookupAttempts: 2,
        lookupState: "settled",
        providerCostUsd: 0.02,
      });
      const [lateRow] = await db
        .select()
        .from(providerGenerationAttempts)
        .where(eq(providerGenerationAttempts.id, lateRecoverable));
      expect(lateRow).toMatchObject({
        lookupAttempts: 6,
        lookupState: "settled",
        providerCostUsd: 0.02,
      });
    } finally {
      ProviderCostsRepository.deps = originalDeps;
    }
  });

  it("keeps a newer claim when an old receipt lookup returns after its lease", async () => {
    const generationId = `req_${stamp}-NewerClaim`;
    const rowId = await insertAttempt(
      generationId,
      null,
      0,
      ApiProvider.NANO_GPT,
    );
    const nextLookupAt = new Date(Date.now() + 30 * 60_000);
    ProviderCostsRepository.deps = {
      ...originalDeps,
      lookupNanoGpt: async () => {
        await db
          .update(providerGenerationAttempts)
          .set({ nextLookupAt })
          .where(eq(providerGenerationAttempts.id, rowId));
        return { kind: "failed", reason: "HTTP 404" };
      },
    };
    try {
      const result = await ProviderCostsRepository.settle(
        { batchSize: 1, dryRun: false },
        logger,
        defaultLocale,
      );
      expect(result.success && result.data.failed).toBe(0);
      const [row] = await db
        .select()
        .from(providerGenerationAttempts)
        .where(eq(providerGenerationAttempts.id, rowId));
      expect(row).toMatchObject({
        lookupState: "pending",
        lookupAttempts: 0,
        nextLookupAt,
      });
    } finally {
      ProviderCostsRepository.deps = originalDeps;
      await db
        .delete(providerGenerationAttempts)
        .where(eq(providerGenerationAttempts.id, rowId));
    }
  });

  it("keeps a refund settled when the gross charge lookup was already in flight", async () => {
    const generationId = `req_${stamp}-ConcurrentRefund`;
    const rowId = await insertAttempt(
      generationId,
      null,
      0,
      ApiProvider.NANO_GPT,
    );
    const now = new Date();
    const lookups: string[] = [];
    ProviderCostsRepository.deps = {
      ...originalDeps,
      lookupNanoGpt: async (id) => {
        lookups.push(id);
        await recordNanoGptRequestEnd(
          {
            id: rowId,
            apiProvider: ApiProvider.NANO_GPT,
            generationId: id,
            startedAt: now,
          },
          { endedBy: "body", finishReason: "error", fullyRefunded: true },
          now,
          logger,
        );
        return { kind: "receipt", usd: 0.007, accountedAt: now };
      },
    };
    try {
      const result = await ProviderCostsRepository.settle(
        { batchSize: 1, dryRun: false },
        logger,
        defaultLocale,
      );
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.absorbedCostUsd).toBe(0);
      }
      expect(lookups).toEqual([generationId]);
      const [row] = await db
        .select()
        .from(providerGenerationAttempts)
        .where(eq(providerGenerationAttempts.id, rowId));
      expect(row).toMatchObject({
        lookupState: "settled",
        providerCostUsd: 0,
        costSource: "provider-refund",
        ledgered: false,
      });
    } finally {
      ProviderCostsRepository.deps = originalDeps;
      await db
        .delete(providerGenerationAttempts)
        .where(eq(providerGenerationAttempts.id, rowId));
    }
  });

  // Two credit writes, a test user and seven attempts on the shared dev
  // database: 5 s timed out in half of the full-file runs (zero-ai-1218g).
  it("prices unledgered attempts and leaves the user's ledger alone", async () => {
    const created = await createTestUser(`provider-costs-${stamp}@example.com`);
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
      const charge = await CreditRepository.deductCreditsForModelUsage(
        user,
        1,
        ChatModelId.CLAUDE_SONNET_5_5,
        logger,
        creditsT,
        defaultLocale,
        undefined,
        ApiProvider.OPENROUTER,
        undefined,
        {
          providerJobId: ids.ledgeredHead,
          providerJobIds: [ids.ledgeredHead, ids.ledgeredStep],
        },
      );
      expect(charge.success).toBe(true);
      const nanoCharge = await CreditRepository.deductCreditsForModelUsage(
        user,
        1,
        ChatModelId.CLAUDE_SONNET_5_5,
        logger,
        creditsT,
        defaultLocale,
        {
          upstreamCostUsd: 0,
          fallbackCostUsd: 0.003,
          upstreamProvider: null,
          billingBasis: "token_price",
          cutOffCarriedUsd: 0.002,
        },
        ApiProvider.NANO_GPT,
        undefined,
        { providerJobId: ids.nanoLedgered },
      );
      expect(nanoCharge.success).toBe(true);
      const nanoLedgerBefore = await db
        .select()
        .from(creditTransactions)
        .where(eq(creditTransactions.providerJobId, ids.nanoLedgered));
      expect(nanoLedgerBefore[0]?.metadata).toMatchObject({
        billingBasis: "token_price",
        fallbackCostUsd: 0.003,
      });
      const [ledgerBefore] = await db
        .select()
        .from(creditTransactions)
        .where(eq(creditTransactions.providerJobId, ids.ledgeredHead));

      const headRow = await insertAttempt(ids.ledgeredHead, 0.02, 0);
      // Cut off before its usage chunk, but billed by the turn (estimate).
      const stepRow = await insertAttempt(ids.ledgeredStep, null, 1);
      // content_filter finish: streamed cost, no ledger row.
      const streamedRow = await insertAttempt(ids.absorbedStreamed, 0.086, 2);
      // Cancelled before any chunk: no cost, no ledger row.
      const lookupRow = await insertAttempt(ids.absorbedLookup, null, 3);
      const pendingRow = await insertAttempt(ids.pending404, null, 4);
      const nanoPaid = await insertAttempt(
        ids.nanoLedgered,
        null,
        5,
        ApiProvider.NANO_GPT,
      );
      await db
        .update(providerGenerationAttempts)
        .set({
          endedBy: "cancelled",
          lookupState: "settled",
          settledAt: new Date(),
          ledgered: true,
        })
        .where(eq(providerGenerationAttempts.id, nanoPaid));
      // The OpenRouter ledger ID cannot cover another provider's charge.
      const nanoAbsorbed = await insertAttempt(
        ids.ledgeredStep,
        null,
        6,
        ApiProvider.NANO_GPT,
      );

      const lookups: string[] = [];
      const nanoLookups: string[] = [];
      const sleeps: number[] = [];
      const accountedAt = new Date(Date.now() - 3 * 60 * 60_000);
      ProviderCostsRepository.deps = {
        ...originalDeps,
        sleep: (ms) => {
          sleeps.push(ms);
          return Promise.resolve();
        },
        lookupNanoGpt: (generationId) => {
          nanoLookups.push(generationId);
          return Promise.resolve({ kind: "receipt", usd: 0.04, accountedAt });
        },
        lookup: (generationId): Promise<CutOffCostResult> => {
          lookups.push(generationId);
          if (generationId === ids.pending404) {
            return Promise.resolve({
              kind: "unavailable",
              reason: "stats-not-ready",
              generationId,
              attempts: 1,
              elapsedMs: 3,
              lastFailure: "HTTP 404",
              responseStatuses: [404],
            });
          }
          return Promise.resolve({
            kind: "reconciled",
            costUsd: generationId === ids.ledgeredStep ? 0.195 : 0.029,
            generationId,
            upstreamProvider: "Anthropic",
            nativePromptTokens: 40_000,
            nativeCompletionTokens: 12,
            providerCancelled: true,
            attempts: 1,
            elapsedMs: 3,
          });
        },
      };

      const result = await ProviderCostsRepository.settle(
        { batchSize: 7, dryRun: false },
        logger,
        defaultLocale,
      );
      expect(result.success).toBe(true);
      if (!result.success) {
        return;
      }
      expect(result.data).toMatchObject({
        claimed: 7,
        settled: 6,
        lookedUp: 5,
        retrying: 1,
        notFound: 0,
        failed: 0,
        ledgered: 3,
      });
      // content_filter 0.086 + cancelled 0.029: OpenRouter billed, we absorb.
      expect(result.data.absorbedCostUsd).toBeCloseTo(0.155, 6);
      expect(nanoLookups).toEqual([ids.nanoLedgered, ids.ledgeredStep]);
      expect(lookups).toEqual([
        ids.ledgeredStep,
        ids.absorbedLookup,
        ids.pending404,
      ]);
      expect(sleeps).toHaveLength(3);

      const rows = new Map(
        (
          await db
            .select()
            .from(providerGenerationAttempts)
            .where(inArray(providerGenerationAttempts.id, rowIds))
        ).map((row) => [row.id, row]),
      );
      expect(rows.get(headRow)).toMatchObject({
        lookupState: "settled",
        ledgered: true,
        providerCostUsd: 0.02,
        costSource: "stream-usage",
      });
      expect(rows.get(stepRow)).toMatchObject({
        lookupState: "settled",
        ledgered: true,
        providerCostUsd: 0.195,
        costSource: "generation-lookup",
      });
      expect(rows.get(streamedRow)).toMatchObject({
        lookupState: "settled",
        ledgered: false,
        providerCostUsd: 0.086,
      });
      expect(rows.get(lookupRow)).toMatchObject({
        lookupState: "settled",
        ledgered: false,
        providerCostUsd: 0.029,
        upstreamProvider: "Anthropic",
      });
      const pending = rows.get(pendingRow);
      expect(pending?.lookupState).toBe("pending");
      expect(pending?.lookupAttempts).toBe(1);
      expect(pending?.providerCostUsd).toBeNull();
      expect(pending?.nextLookupAt.getTime()).toBeGreaterThan(Date.now());
      expect(rows.get(nanoPaid)).toMatchObject({
        lookupState: "settled",
        ledgered: true,
        providerCostUsd: 0.04,
        costSource: "generation-lookup",
      });
      expect(rows.get(nanoAbsorbed)).toMatchObject({
        lookupState: "settled",
        ledgered: false,
        providerCostUsd: 0.04,
        endedAt: accountedAt,
      });

      // The user's charge is exactly what it was.
      const [ledgerAfter] = await db
        .select()
        .from(creditTransactions)
        .where(eq(creditTransactions.providerJobId, ids.ledgeredHead));
      expect(ledgerAfter).toEqual(ledgerBefore);
      const nanoLedgerAfter = await db
        .select()
        .from(creditTransactions)
        .where(eq(creditTransactions.providerJobId, ids.nanoLedgered));
      expect(nanoLedgerAfter).toEqual(nanoLedgerBefore);
    } finally {
      await deleteTestUser(user.id);
    }
  }, 30_000);

  it("keeps an unknown NanoGPT cost an error and names what the turn charged", async () => {
    const created = await createTestUser(
      `provider-costs-turn-${stamp}@example.com`,
    );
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
      // The turn billed step 0; step 1 ended without a receipt and was re-sent.
      const charge = await CreditRepository.deductCreditsForModelUsage(
        user,
        0.69,
        ChatModelId.CLAUDE_SONNET_5_5,
        logger,
        creditsT,
        defaultLocale,
        {
          upstreamCostUsd: 0.0068,
          fallbackCostUsd: 0,
          upstreamProvider: null,
          billingBasis: "upstream_cost",
          turnTiming: {
            version: 1,
            totalMs: 24_003,
            attempts: [
              {
                step: 0,
                sentAtMs: 10,
                endReason: "eof",
                apiProvider: ApiProvider.NANO_GPT,
                providerRequestId: ids.nanoBilledStep,
              },
              {
                step: 1,
                sentAtMs: 7000,
                endReason: "eof",
                apiProvider: ApiProvider.NANO_GPT,
                providerRequestId: ids.nanoUnbilled,
              },
              {
                step: 1,
                sentAtMs: 22_000,
                endReason: "eof",
                apiProvider: ApiProvider.AIMLAPI,
                providerRequestId: `P-${stamp}`,
              },
            ],
          },
        },
        ApiProvider.NANO_GPT,
        undefined,
        { providerJobId: ids.nanoBilledStep },
      );
      expect(charge.success).toBe(true);
      const billed = await db
        .select({ amount: creditTransactions.amount })
        .from(creditTransactions)
        .where(eq(creditTransactions.providerJobId, ids.nanoBilledStep));
      expect(billed).toHaveLength(1);
      const debitedCredits = -(billed[0]?.amount ?? 0);
      expect(debitedCredits).toBeGreaterThan(0);

      const id = crypto.randomUUID();
      rowIds.push(id);
      const startedAt = new Date(Date.now() - 60_000);
      await db.insert(providerGenerationAttempts).values({
        ...attemptRow({
          id,
          generationId: ids.nanoUnbilled,
          modelId: ChatModelId.CLAUDE_SONNET_5_5,
          providerModel: "anthropic/claude-sonnet-5.5",
          upstreamProvider: null,
          threadId: null,
          messageId: null,
          attempt: 1,
          httpStatus: 200,
          endedBy: "body",
          finishReason: null,
          reportedCostUsd: null,
          startedAt,
          endedAt: startedAt,
        }),
        apiProvider: ApiProvider.NANO_GPT,
        nextLookupAt: new Date(Date.UTC(2000, 0, 1)),
      });

      const errors: string[] = [];
      ProviderCostsRepository.deps = {
        ...originalDeps,
        sleep: () => Promise.resolve(),
        lookupNanoGpt: () =>
          Promise.resolve({
            kind: "failed",
            reason: "HTTP 500",
            lookupReceipt: {
              status: 500,
              elapsedMs: 23,
              requestId: "fixture-final-lookup",
            },
          }),
      };
      const result = await ProviderCostsRepository.settle(
        { batchSize: 1, dryRun: false },
        {
          ...logger,
          error: (message, ...rest): void => {
            errors.push(`${message} ${JSON.stringify(rest)}`);
          },
        },
        defaultLocale,
      );
      expect(result.success).toBe(true);
      expect(result.success && result.data.failed).toBe(1);
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain(
        `Generation cost lookups gave up (${ApiProvider.NANO_GPT})`,
      );
      // Only provider and failure kind name the group; the rows, ids and
      // receipts are per-occurrence detail outside the fingerprint.
      expect(errors[0]).toContain(
        `"provider":"${ApiProvider.NANO_GPT}","failures":"HTTP 500","refusalDetail":{"failed":1,`,
      );
      expect(errors[0]).toContain(
        `${ids.nanoUnbilled}:body:-:200:${ChatModelId.CLAUDE_SONNET_5_5}:charged:0(turn `,
      );
      expect(errors[0]).toContain(
        ` debited ${debitedCredits}cr for its other steps):turnEnd:eof:resentTo:${ApiProvider.AIMLAPI}:lookupAttempts:1`,
      );
      expect(errors[0]).toContain(
        JSON.stringify({
          generationId: ids.nanoUnbilled,
          providerModel: "anthropic/claude-sonnet-5.5",
          requestStartedAt: startedAt.toISOString(),
          requestEndedAt: startedAt.toISOString(),
          previousLookupFailure: null,
          finalLookupFailure: "HTTP 500",
          ledgered: false,
          finalLookupReceipt: {
            status: 500,
            elapsedMs: 23,
            requestId: "fixture-final-lookup",
          },
        }),
      );
    } finally {
      await deleteTestUser(user.id);
    }
  });

  // Prod 2026-12-18 cLYn: a NanoGPT receipt that answers 404 for its whole
  // window is no cost proof either way; the UTC day's usage rollup decides.
  it("reconciles missing NanoGPT receipts without counting a previous unbilled attempt", async () => {
    // A period of its own, on a random day: the run reads every waiting day
    // of the last 30, and a dev database holds real ones.
    const now =
      Date.UTC(2001, 0, 1, 12) + Math.floor(Math.random() * 3_000) * 86_400_000;
    const providerModel = `fixture/day-total-${stamp}`;
    const dayStart = new Date(
      Math.floor(now / 86_400_000) * 86_400_000 - 3 * 86_400_000,
    );
    const day = dayStart.toISOString().slice(0, 10);
    const insertNano = async (
      generationId: string | null,
      patch: Partial<typeof providerGenerationAttempts.$inferInsert>,
    ): Promise<string> => {
      const id = crypto.randomUUID();
      rowIds.push(id);
      const startedAt = new Date(dayStart.getTime() + 10 * 60 * 60_000);
      await db.insert(providerGenerationAttempts).values({
        ...attemptRow({
          id,
          generationId,
          modelId: ChatModelId.CLAUDE_SONNET_5_5,
          providerModel,
          upstreamProvider: null,
          threadId: null,
          messageId: null,
          attempt: 1,
          httpStatus: 200,
          endedBy: "body-error",
          finishReason: null,
          reportedCostUsd: null,
          startedAt,
          endedAt: startedAt,
        }),
        apiProvider: ApiProvider.NANO_GPT,
        nextLookupAt: new Date(Date.UTC(2000, 0, 1)),
        ...patch,
      });
      return id;
    };
    // Two debited requests, one already proved unbilled, and three unresolved.
    await insertNano(`req_${stamp}-DayDebitA`, {
      lookupState: "settled",
      ledgered: true,
    });
    await insertNano(`req_${stamp}-DayDebitB`, {
      lookupState: "settled",
      ledgered: true,
    });
    await insertNano(`req_${stamp}-DayUnbilled`, {
      lookupState: "not-found",
      providerCostUsd: 0,
      costSource: "day-total",
      ledgered: false,
    });
    const unresolved = [
      await insertNano(`req_${stamp}-Day404A`, {
        lookupState: "failed",
        lastLookupFailure: "HTTP 404",
      }),
      await insertNano(`req_${stamp}-DayTransportFailure`, {
        lookupState: "failed",
        lastLookupFailure: "receipt-transport-error",
      }),
      await insertNano(null, {
        lookupState: "settled",
        endedBy: "cancelled",
        costSource: "estimate",
        providerCostUsd: 0.216114,
        ledgered: false,
      }),
    ];
    const usageFor = (requests: number) => ({
      kind: "usage" as const,
      usage: {
        byLabel: new Map([
          ["Fixture Day Model", { requests, netCostUsd: requests * 0.01 }],
        ]),
        labels: new Map([[providerModel, "Fixture Day Model"]]),
      },
    });
    const errors: string[] = [];
    const run = async (requests: number): Promise<void> => {
      ProviderCostsRepository.deps = {
        ...originalDeps,
        now: () => now,
        sleep: () => Promise.resolve(),
        nanoGptDayUsage: (requested) => {
          expect(requested).toBe(day);
          return Promise.resolve(usageFor(requests));
        },
      };
      const result = await ProviderCostsRepository.settle(
        { batchSize: 1, dryRun: false },
        {
          ...logger,
          error: (message): void => {
            errors.push(message);
          },
        },
        defaultLocale,
      );
      expect(result.success).toBe(true);
    };
    try {
      // The day billed three requests: one of the unresolved attempts was billed.
      await run(3);
      const billed = await db
        .select()
        .from(providerGenerationAttempts)
        .where(inArray(providerGenerationAttempts.id, unresolved));
      expect(
        billed.map((row) => [
          row.lookupState,
          row.providerCostUsd,
          row.costSource,
        ]),
      ).toEqual([
        ["settled", 0.00333333, "day-total"],
        ["settled", 0.00333333, "day-total"],
        ["settled", 0.00333333, "day-total"],
      ]);
      expect(errors.filter((message) => message.includes("NanoGPT"))).toEqual(
        [],
      );

      // A day whose total matches the receipts proves the rest unbilled.
      await db
        .update(providerGenerationAttempts)
        .set({
          lookupState: "failed",
          providerCostUsd: null,
          costSource: null,
          lastLookupFailure: "HTTP 404",
        })
        .where(inArray(providerGenerationAttempts.id, unresolved));
      await db
        .update(providerGenerationAttempts)
        .set({
          lookupState: "settled",
          providerCostUsd: 0.216114,
          costSource: "estimate",
        })
        .where(inArray(providerGenerationAttempts.id, unresolved.slice(2)));
      await run(2);
      const proven = await db
        .select()
        .from(providerGenerationAttempts)
        .where(inArray(providerGenerationAttempts.id, unresolved));
      expect(
        proven.map((row) => [row.lookupState, row.providerCostUsd]),
      ).toEqual([
        ["not-found", 0],
        ["not-found", 0],
        ["not-found", 0],
      ]);
      expect(proven[0]?.lastLookupFailure).toBe(
        `NanoGPT day total ${day}: 2 billable requests, 2 with a receipt or debit`,
      );
    } finally {
      ProviderCostsRepository.deps = originalDeps;
    }
  });

  it("logs no per-run error for a NanoGPT receipt that answered 404 to the end", async () => {
    const id = crypto.randomUUID();
    rowIds.push(id);
    const startedAt = new Date(Date.now() - 60_000);
    await db.insert(providerGenerationAttempts).values({
      ...attemptRow({
        id,
        generationId: `req_${stamp}-Final404`,
        modelId: ChatModelId.CLAUDE_SONNET_5_5,
        providerModel: "anthropic/claude-sonnet-5.5",
        upstreamProvider: null,
        threadId: null,
        messageId: null,
        attempt: 1,
        httpStatus: 200,
        endedBy: "body",
        finishReason: null,
        reportedCostUsd: null,
        startedAt,
        endedAt: startedAt,
      }),
      apiProvider: ApiProvider.NANO_GPT,
      nextLookupAt: new Date(Date.UTC(2000, 0, 1)),
    });
    const errors: string[] = [];
    ProviderCostsRepository.deps = {
      ...originalDeps,
      sleep: () => Promise.resolve(),
      lookupNanoGpt: () =>
        Promise.resolve({ kind: "failed", reason: "HTTP 404" }),
      nanoGptDayUsage: () => Promise.resolve({ kind: "disabled" }),
    };
    try {
      const result = await ProviderCostsRepository.settle(
        { batchSize: 1, dryRun: false },
        {
          ...logger,
          error: (message): void => {
            errors.push(message);
          },
        },
        defaultLocale,
      );
      expect(result.success && result.data.failed).toBe(1);
      expect(errors).toEqual([]);
      const [row] = await db
        .select()
        .from(providerGenerationAttempts)
        .where(eq(providerGenerationAttempts.id, id));
      expect([row?.lookupState, row?.lastLookupFailure]).toEqual([
        "failed",
        "HTTP 404",
      ]);
    } finally {
      ProviderCostsRepository.deps = originalDeps;
    }
  });
});
