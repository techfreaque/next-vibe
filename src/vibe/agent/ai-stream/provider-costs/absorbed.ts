/**
 * Absorbed provider cost: recorded generation attempts the provider billed
 * that customer debits did not cover (provider_generation_attempts with
 * ledgered = false). Stops before the first chunk, guard resends, failed
 * media jobs, uncharged embeddings and model wallet shortfalls land here.
 * Finance adds this to the covered share of ledger costs.
 *
 * Attempts count on the UTC day they started. Pending ledger checks and
 * unconfirmed spend estimates are reported as unsettled.
 */

import "server-only";

import {
  and,
  eq,
  gte,
  inArray,
  isNotNull,
  lt,
  type SQL,
  sql,
} from "drizzle-orm";
import { db } from "next-vibe/database";

import type { ChargeWaiver } from "@/credits/charge-waiver";

import { agentUsageLedger } from "../../usage-meter/db";
import { providerGenerationAttempts } from "./db";

export interface AbsorbedCostGroup {
  /** UTC day the attempts started, YYYY-MM-DD; YYYY-MM-DDTHH with bucket "hour". */
  day: string;
  apiProvider: string;
  /** Our model id; null for attempts recorded without one. */
  modelId: string | null;
  /** Unledgered attempts with a known cost (0 = never billed). */
  attempts: number;
  /** Provider cost of those attempts, USD, no markup. */
  absorbedUsd: number;
  /** Absorbed provider attempts and owner runs, excluding settlement records. */
  unpaidAttemptUsd: number;
  ownerUsageUsd: number;
  ownerUsageRecords: number;
  /** Portion from settlement records rather than provider attempts. */
  walletShortfallUsd: number;
  /**
   * Part of walletShortfallUsd from free-tier replies that ran past the
   * allowance: marketing cost, never a user debt (Max 2026-12-18, Q85).
   */
  freeTierOvershootUsd: number;
  /** Charges nobody paid because the turn left nothing, per reason. */
  waived: Record<ChargeWaiver, { usd: number; charges: number }>;
  /** Attempts awaiting a ledger check or provider cost evidence. */
  unsettledAttempts: number;
}

/** Amounts without completed delivery or provider evidence stay provisional. */
export function unconfirmedAttemptCost(): SQL {
  const table = providerGenerationAttempts;
  return sql`(${table.costSource} = 'estimate' and (${table.endedBy} = 'cancelled' or ${table.apiProvider} = 'uncensored-ai')) is true`;
}

/**
 * Per UTC day (or hour, for reconciles against hourly wallet buckets),
 * provider and model, attempts started in [from, to).
 */
export async function absorbedCostGroups(params: {
  from: Date;
  to: Date;
  apiProviders?: readonly string[];
  bucket?: "day" | "hour";
}): Promise<AbsorbedCostGroup[]> {
  const table = providerGenerationAttempts;
  const day =
    params.bucket === "hour"
      ? sql<string>`to_char(date_trunc('hour', ${table.startedAt}), 'YYYY-MM-DD"T"HH24')`
      : sql<string>`to_char(date_trunc('day', ${table.startedAt}), 'YYYY-MM-DD')`;
  const unconfirmed = unconfirmedAttemptCost();
  const absorbed = sql`${table.ledgered} = false and ${table.providerCostUsd} is not null and not (${unconfirmed})`;
  // Settlement records (not provider attempts): a wallet that ran dry, or a
  // free-tier reply that ran past its allowance.
  const settlementShortfall = sql`${table.absorptionReason} in ('wallet-shortfall', 'free-tier-overshoot')`;
  const settlementRecord = sql`(${settlementShortfall} or ${table.absorptionReason} in ('nothing-delivered', 'provider-refusal')) is true`;
  const rows = await db
    .select({
      day,
      apiProvider: table.apiProvider,
      modelId: table.modelId,
      attempts: sql<string>`count(*) filter (where ${absorbed})`,
      absorbedUsd: sql<string>`coalesce(sum(${table.providerCostUsd}) filter (where ${absorbed}), 0)`,
      unpaidAttemptUsd: sql<string>`coalesce(sum(${table.providerCostUsd}) filter (where ${absorbed} and not (${settlementRecord})), 0)`,
      walletShortfallUsd: sql<string>`coalesce(sum(${table.providerCostUsd}) filter (where ${absorbed} and ${settlementShortfall}), 0)`,
      freeTierOvershootUsd: sql<string>`coalesce(sum(${table.providerCostUsd}) filter (where ${absorbed} and ${table.absorptionReason} = 'free-tier-overshoot'), 0)`,
      undeliveredUsd: sql<string>`coalesce(sum(${table.providerCostUsd}) filter (where ${absorbed} and ${table.absorptionReason} = 'nothing-delivered'), 0)`,
      undeliveredCharges: sql<string>`count(*) filter (where ${absorbed} and ${table.absorptionReason} = 'nothing-delivered')`,
      refusedUsd: sql<string>`coalesce(sum(${table.providerCostUsd}) filter (where ${absorbed} and ${table.absorptionReason} = 'provider-refusal'), 0)`,
      refusedCharges: sql<string>`count(*) filter (where ${absorbed} and ${table.absorptionReason} = 'provider-refusal')`,
      unsettledAttempts: sql<string>`count(*) filter (where (${table.ledgered} is null and ${table.generationId} is not null) or (${table.ledgered} is distinct from true and ${unconfirmed}))`,
    })
    .from(table)
    .where(
      and(
        gte(table.startedAt, params.from),
        lt(table.startedAt, params.to),
        sql`${table.ledgered} is distinct from true`,
        notAnOwnerRun(params),
        params.apiProviders
          ? inArray(table.apiProvider, [...params.apiProviders])
          : undefined,
      ),
    )
    .groupBy(day, table.apiProvider, table.modelId)
    .orderBy(day, table.apiProvider, table.modelId);
  const groups = new Map<string, AbsorbedCostGroup>();
  for (const row of rows) {
    groups.set(JSON.stringify([row.day, row.apiProvider, row.modelId]), {
      day: row.day,
      apiProvider: row.apiProvider,
      modelId: row.modelId,
      attempts: Number(row.attempts),
      absorbedUsd: Number(row.absorbedUsd),
      unpaidAttemptUsd: Number(row.unpaidAttemptUsd),
      ownerUsageUsd: 0,
      ownerUsageRecords: 0,
      walletShortfallUsd: Number(row.walletShortfallUsd),
      freeTierOvershootUsd: Number(row.freeTierOvershootUsd),
      waived: {
        "nothing-delivered": {
          usd: Number(row.undeliveredUsd),
          charges: Number(row.undeliveredCharges),
        },
        "provider-refusal": {
          usd: Number(row.refusedUsd),
          charges: Number(row.refusedCharges),
        },
      },
      unsettledAttempts: Number(row.unsettledAttempts),
    });
  }
  for (const owner of await ownerAbsorbedCostGroups(params)) {
    const key = JSON.stringify([owner.day, owner.apiProvider, owner.modelId]);
    const existing = groups.get(key);
    if (existing) {
      existing.attempts += owner.attempts;
      existing.absorbedUsd += owner.absorbedUsd;
      existing.unpaidAttemptUsd += owner.unpaidAttemptUsd;
      existing.ownerUsageUsd += owner.ownerUsageUsd;
      existing.ownerUsageRecords += owner.ownerUsageRecords;
    } else {
      groups.set(key, owner);
    }
  }
  return [...groups.values()].toSorted(
    (a, b) =>
      a.day.localeCompare(b.day) ||
      a.apiProvider.localeCompare(b.apiProvider) ||
      (a.modelId ?? "").localeCompare(b.modelId ?? ""),
  );
}

/** Metered owner runs of a period, on our own provider keys. */
function ownerRuns(params: { from: Date; to: Date }): SQL | undefined {
  return and(
    sql`${agentUsageLedger.source} like 'api-key:%'`,
    gte(agentUsageLedger.createdAt, params.from),
    lt(agentUsageLedger.createdAt, params.to),
    isNotNull(agentUsageLedger.reportedCostUsd),
  );
}

/**
 * Leaves out the recorded attempt of an owner run. Only some providers record
 * one, often under another model name, so the run itself is what counts.
 */
function notAnOwnerRun(params: { from: Date; to: Date }): SQL {
  const ids = sql`${agentUsageLedger.entry}->'evidence'->'providerRequestIds'`;
  return sql`not exists (
    select 1 from (
      select distinct receipt.id from ${agentUsageLedger}
      cross join lateral jsonb_array_elements_text(
        case when jsonb_typeof(${ids}) = 'array' then ${ids} else '[]'::jsonb end
      ) as receipt(id)
      where ${ownerRuns(params)}
    ) owner_receipt
    where owner_receipt.id = ${providerGenerationAttempts.generationId}
  )`;
}

async function ownerAbsorbedCostGroups(params: {
  from: Date;
  to: Date;
  apiProviders?: readonly string[];
  bucket?: "day" | "hour";
}): Promise<AbsorbedCostGroup[]> {
  const table = agentUsageLedger;
  const day =
    params.bucket === "hour"
      ? sql<string>`to_char(date_trunc('hour', ${table.createdAt} at time zone 'UTC'), 'YYYY-MM-DD"T"HH24')`
      : sql<string>`to_char(${table.createdAt} at time zone 'UTC', 'YYYY-MM-DD')`;
  const apiProvider = sql<string>`substr(${table.source}, length('api-key:') + 1)`;
  const rows = await db
    .select({
      day,
      apiProvider,
      modelId: table.modelId,
      attempts: sql<number>`count(*)`.mapWith(Number),
      absorbedUsd: sql<number>`sum(${table.reportedCostUsd})`.mapWith(Number),
    })
    .from(table)
    .where(
      and(
        params.apiProviders
          ? inArray(
              table.source,
              params.apiProviders.map((provider) => `api-key:${provider}`),
            )
          : undefined,
        ownerRuns(params),
      ),
    )
    .groupBy(day, apiProvider, table.modelId);
  return rows.map((row) => ({
    ...row,
    unpaidAttemptUsd: row.absorbedUsd,
    ownerUsageUsd: row.absorbedUsd,
    ownerUsageRecords: row.attempts,
    walletShortfallUsd: 0,
    freeTierOvershootUsd: 0,
    waived: {
      "nothing-delivered": { usd: 0, charges: 0 },
      "provider-refusal": { usd: 0, charges: 0 },
    },
    unsettledAttempts: 0,
  }));
}

/** Total absorbed USD of the given providers' attempts started in [from, to). */
export async function absorbedCostUsd(params: {
  from: Date;
  to: Date;
  apiProviders: readonly string[];
}): Promise<number> {
  if (params.apiProviders.length === 0) {
    return 0;
  }
  const table = providerGenerationAttempts;
  const [row] = await db
    .select({
      usd: sql<string>`coalesce(sum(${table.providerCostUsd}), 0)`,
    })
    .from(table)
    .where(
      and(
        inArray(table.apiProvider, [...params.apiProviders]),
        gte(table.startedAt, params.from),
        lt(table.startedAt, params.to),
        eq(table.ledgered, false),
        isNotNull(table.providerCostUsd),
        sql`not (${unconfirmedAttemptCost()})`,
        notAnOwnerRun(params),
      ),
    );
  // Owner-metered runs (admin on our own provider key) debit no wallet: the
  // usage meter row is their ledger, so the provider spend is absorbed cost.
  const [metered] = await db
    .select({
      usd: sql<string>`coalesce(sum(${agentUsageLedger.reportedCostUsd}), 0)`,
    })
    .from(agentUsageLedger)
    .where(
      and(
        inArray(
          agentUsageLedger.source,
          params.apiProviders.map((provider) => `api-key:${provider}`),
        ),
        gte(agentUsageLedger.createdAt, params.from),
        lt(agentUsageLedger.createdAt, params.to),
      ),
    );
  return Number(row?.usd ?? 0) + Number(metered?.usd ?? 0);
}
