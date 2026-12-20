import "server-only";

import { and, eq, gte, inArray, isNotNull, lt, or, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { creditTransactions } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { notSignupCarryover } from "@/credits/usage-filter";
import { providerGenerationAttempts } from "@/vibe/agent/ai-stream/provider-costs/db";
import { allModelDefinitions } from "@/vibe/agent/models/all-models";
import { MEDIA_PROVIDER_REFUSAL_REASON } from "@/vibe/agent/models/media-refusal";
import { ApiProvider } from "@/vibe/agent/models/models";

import type { OpenRouterLedgerCost } from "./openrouter-reconciliation";

export const openRouterModelSlugs: ReadonlyMap<string, string> = new Map(
  allModelDefinitions.flatMap(({ providers }) =>
    providers
      .filter(({ apiProvider }) => apiProvider === ApiProvider.OPENROUTER)
      .map(({ id, providerModel }): [string, string] => [id, providerModel]),
  ),
);

/** A submitted attempt can prove ownership before its customer debit exists. */
export async function loadRecordedOpenRouterGenerationIds(
  generationIds: string[],
  before: Date,
): Promise<Set<string>> {
  const [attempts, debits] = await Promise.all([
    db
      .selectDistinct({ id: providerGenerationAttempts.generationId })
      .from(providerGenerationAttempts)
      .where(
        and(
          eq(providerGenerationAttempts.apiProvider, ApiProvider.OPENROUTER),
          inArray(providerGenerationAttempts.generationId, generationIds),
          lt(providerGenerationAttempts.createdAt, before),
        ),
      ),
    db
      .selectDistinct({ id: creditTransactions.providerJobId })
      .from(creditTransactions)
      .where(
        and(
          eq(creditTransactions.type, CreditTransactionType.USAGE),
          inArray(creditTransactions.providerJobId, generationIds),
          sql`${creditTransactions.metadata}->>'apiProvider' = ${ApiProvider.OPENROUTER}`,
          lt(creditTransactions.createdAt, before),
        ),
      ),
  ]);
  return new Set(
    [...attempts, ...debits].flatMap(({ id }) => (id ? [id] : [])),
  );
}

/** Known costs from OpenRouter generations finished inside the counter window. */
export async function loadOpenRouterReceiptCost(
  from: Date,
  to: Date,
): Promise<number> {
  const attempts = providerGenerationAttempts;
  const reportedCost = sql<number>`case
    when ${attempts.costSource} = 'stream-usage' then ${attempts.reportedCostUsd}
    when ${attempts.costSource} = 'generation-lookup' then ${attempts.providerCostUsd}
  end`;
  const receipts = db
    .select({
      jobId: sql<string>`${attempts.generationId}`.as("receipt_job_id"),
      cost: sql<number>`max(${reportedCost})`.as("receipt_cost"),
    })
    .from(attempts)
    .where(
      and(
        eq(attempts.apiProvider, ApiProvider.OPENROUTER),
        gte(attempts.createdAt, from),
        lt(attempts.createdAt, to),
        gte(attempts.endedAt, from),
        lt(attempts.endedAt, to),
        isNotNull(attempts.generationId),
      ),
    )
    .groupBy(attempts.generationId)
    .having(
      or(
        sql`min(${reportedCost}) = max(${reportedCost})`,
        sql`count(${reportedCost}) = 0`,
      ),
    )
    .as("receipts");

  // A refused video poll can omit the price. Its debit carries the verified
  // generation lookup cost, split across the packs used for that job.
  const upstreamCost = sql`${creditTransactions.metadata}->'upstreamCostUsd'`;
  const refusalCosts = db
    .select({
      jobId: sql<string>`${creditTransactions.providerJobId}`.as(
        "refusal_job_id",
      ),
      cost: sql<number>`sum((${upstreamCost})::numeric)`.as("refusal_cost"),
    })
    .from(creditTransactions)
    .where(
      and(
        eq(creditTransactions.type, CreditTransactionType.USAGE),
        gte(creditTransactions.createdAt, from),
        lt(creditTransactions.createdAt, to),
        isNotNull(creditTransactions.providerJobId),
        sql`${creditTransactions.metadata}->>'apiProvider' = ${ApiProvider.OPENROUTER}`,
        sql`${creditTransactions.metadata}->>'reason' = ${MEDIA_PROVIDER_REFUSAL_REASON}`,
        sql`${creditTransactions.metadata}->>'billingBasis' = 'upstream_cost'`,
        sql`jsonb_typeof(${upstreamCost}) = 'number'`,
      ),
    )
    .groupBy(creditTransactions.providerJobId)
    .as("refusal_costs");

  const [total] = await db
    .select({
      cost: sql<number>`coalesce(sum(coalesce(${receipts.cost}, ${refusalCosts.cost})), 0)`.mapWith(
        Number,
      ),
    })
    .from(receipts)
    .leftJoin(refusalCosts, eq(refusalCosts.jobId, receipts.jobId));
  return total?.cost ?? 0;
}

/**
 * Per day and model, what our ledger says OpenRouter should charge: the
 * provider-reported cost, or for a debit billed at the route's list price
 * (billingBasis token_price: OpenRouter speech returns no cost) the list-price
 * cost recorded with it. Reading only upstreamCostUsd showed every OpenRouter
 * TTS day as a full billing gap (prod 12-19: eleven-v4 0.8588 USD on
 * OpenRouter vs a recorded list-price cost of exactly 0.8588 USD).
 */
export async function loadOpenRouterLedgerCosts(
  from: Date,
  to: Date,
): Promise<OpenRouterLedgerCost[]> {
  const upstream = sql`${creditTransactions.metadata}->'upstreamCostUsd'`;
  const fallback = sql`${creditTransactions.metadata}->'fallbackCostUsd'`;
  const cost = sql`case
    when ${creditTransactions.metadata}->>'billingBasis' in ('token_price', 'mixed')
      and jsonb_typeof(${fallback}) = 'number'
      then (case when jsonb_typeof(${upstream}) = 'number'
        then (${upstream})::numeric else 0 end) + (${fallback})::numeric
    when jsonb_typeof(${upstream}) = 'number' then (${upstream})::numeric
  end`;
  const ledger = db
    .select({
      day: sql<string>`${creditTransactions.createdAt}::date::text`,
      modelId: creditTransactions.modelId,
      ledgerUsd: sql<number>`sum(${cost})`.mapWith(Number),
    })
    .from(creditTransactions)
    .where(
      and(
        eq(creditTransactions.type, CreditTransactionType.USAGE),
        notSignupCarryover,
        sql`${creditTransactions.metadata}->>'apiProvider' = ${ApiProvider.OPENROUTER}`,
        sql`(${cost}) is not null`,
        gte(creditTransactions.createdAt, from),
        lt(creditTransactions.createdAt, to),
      ),
    )
    .groupBy(sql`1, 2`);
  const [debits, absorbed] = await Promise.all([
    ledger,
    loadOpenRouterAbsorbedCosts(from, to),
  ]);
  return [...debits, ...absorbed];
}

/** Verified provider receipts for generations the settlement task found unbilled. */
async function loadOpenRouterAbsorbedCosts(
  from: Date,
  to: Date,
): Promise<OpenRouterLedgerCost[]> {
  const attempts = providerGenerationAttempts;
  const receipts = db
    .select({
      day: sql<string>`min(${attempts.startedAt})::date::text`.as(
        "receipt_day",
      ),
      modelId:
        sql<string>`min(coalesce(${attempts.modelId}, ${attempts.providerModel}))`.as(
          "receipt_model",
        ),
      cost: sql<number>`max(${attempts.providerCostUsd})`.as("receipt_cost"),
    })
    .from(attempts)
    .where(
      and(
        eq(attempts.apiProvider, ApiProvider.OPENROUTER),
        eq(attempts.lookupState, "settled"),
        eq(attempts.ledgered, false),
        inArray(attempts.costSource, [
          "stream-usage",
          "generation-lookup",
          "provider-reported",
        ]),
        isNotNull(attempts.generationId),
        gte(attempts.createdAt, from),
        lt(attempts.createdAt, to),
        gte(attempts.startedAt, from),
        lt(attempts.startedAt, to),
      ),
    )
    .groupBy(attempts.generationId)
    .having(
      sql`min(${attempts.providerCostUsd}) = max(${attempts.providerCostUsd})`,
    )
    .as("unbilled_receipts");
  return db
    .select({
      day: receipts.day,
      modelId: receipts.modelId,
      ledgerUsd: sql<number>`0`.mapWith(Number),
      absorbedUsd: sql<number>`sum(${receipts.cost})`.mapWith(Number),
    })
    .from(receipts)
    .groupBy(receipts.day, receipts.modelId);
}
