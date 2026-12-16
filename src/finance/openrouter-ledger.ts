import "server-only";

import { and, eq, gte, lt, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { creditTransactions } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { notSignupCarryover } from "@/credits/usage-filter";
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
