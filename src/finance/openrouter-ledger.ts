import "server-only";

import { and, eq, gte, isNotNull, lt, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { creditTransactions } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { notSignupCarryover } from "@/credits/usage-filter";
import { providerGenerationAttempts } from "@/vibe/agent/ai-stream/provider-costs/db";
import { allModelDefinitions } from "@/vibe/agent/models/all-models";
import { ApiProvider } from "@/vibe/agent/models/models";

import type { OpenRouterLedgerCost } from "./openrouter-reconciliation";

export const openRouterModelSlugs: ReadonlyMap<string, string> = new Map(
  allModelDefinitions.flatMap(({ providers }) =>
    providers
      .filter(({ apiProvider }) => apiProvider === ApiProvider.OPENROUTER)
      .map(({ id, providerModel }): [string, string] => [id, providerModel]),
  ),
);

/** Known costs from OpenRouter responses finished inside the counter window. */
export async function loadOpenRouterReceiptCost(
  from: Date,
  to: Date,
): Promise<number> {
  const attempts = providerGenerationAttempts;
  const receipts = db
    .select({
      cost: sql<number>`max(${attempts.reportedCostUsd})`.as("cost"),
    })
    .from(attempts)
    .where(
      and(
        eq(attempts.apiProvider, ApiProvider.OPENROUTER),
        eq(attempts.costSource, "stream-usage"),
        gte(attempts.createdAt, from),
        lt(attempts.createdAt, to),
        gte(attempts.endedAt, from),
        lt(attempts.endedAt, to),
        isNotNull(attempts.generationId),
      ),
    )
    .groupBy(attempts.generationId)
    .having(
      sql`min(${attempts.reportedCostUsd}) = max(${attempts.reportedCostUsd})`,
    )
    .as("receipts");
  const [total] = await db
    .select({
      cost: sql<number>`coalesce(sum(${receipts.cost}), 0)`.mapWith(Number),
    })
    .from(receipts);
  return total?.cost ?? 0;
}

export async function loadOpenRouterLedgerCosts(
  from: Date,
  to: Date,
): Promise<OpenRouterLedgerCost[]> {
  const cost = sql`${creditTransactions.metadata}->'upstreamCostUsd'`;
  return db
    .select({
      day: sql<string>`${creditTransactions.createdAt}::date::text`,
      modelId: creditTransactions.modelId,
      ledgerUsd: sql<number>`sum((${cost})::numeric)`.mapWith(Number),
    })
    .from(creditTransactions)
    .where(
      and(
        eq(creditTransactions.type, CreditTransactionType.USAGE),
        notSignupCarryover,
        sql`${creditTransactions.metadata}->>'apiProvider' = ${ApiProvider.OPENROUTER}`,
        sql`jsonb_typeof(${cost}) = 'number'`,
        gte(creditTransactions.createdAt, from),
        lt(creditTransactions.createdAt, to),
      ),
    )
    .groupBy(sql`1, 2`);
}
