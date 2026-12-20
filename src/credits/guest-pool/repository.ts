import "server-only";

import { setTimeout } from "node:timers/promises";

import { sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import {
  guestPoolMaintenance,
  guestPoolMembers,
  guestPools,
  leads,
  userLeadLinks,
} from "next-vibe/identity/lead/db";

import { guestPoolWalkLeadIdsSql } from "../pool-members";

// The backfill writes at most this many lead memberships per transaction.
// Pauses between commits give replication and foreground writers room to run.
const BATCH_SIZE = 5_000;
const BATCH_PAUSE_MS = 100;
const SWEEP_BUDGET_MS = 45_000;

type RepairPlan = {
  lead_ids: string[];
  generation: string;
  retained_pool: string | null;
};

const generationSql = sql`SELECT generation FROM ${guestPoolMaintenance} WHERE id`;

async function findSeed(): Promise<string | undefined> {
  const { rows } = await db.execute<{ lead_id: string | null }>(sql`
    SELECT coalesce(
      (
        SELECT member.lead_id FROM ${guestPools} pool
        CROSS JOIN LATERAL (
          SELECT lead_id FROM ${guestPoolMembers}
          WHERE pool_id = pool.pool_id LIMIT 1
        ) member
        WHERE pool.dirty_since IS NOT NULL
        ORDER BY pool.dirty_since LIMIT 1
      ),
      (
        SELECT CASE WHEN NOT state.backfill_complete THEN (
          SELECT l.id FROM ${leads} l
          WHERE NOT l.is_bot AND l.converted_user_id IS NULL
            AND NOT EXISTS (SELECT 1 FROM ${guestPoolMembers} m WHERE m.lead_id = l.id)
            AND NOT EXISTS (SELECT 1 FROM ${userLeadLinks} ull WHERE ull.lead_id = l.id)
          ORDER BY l.id LIMIT 1
        ) END FROM ${guestPoolMaintenance} state WHERE state.id
      )
    ) AS lead_id
  `);
  return rows[0]?.lead_id ?? undefined;
}

async function planRepair(seed: string): Promise<RepairPlan | undefined> {
  const { rows } = await db.execute<RepairPlan>(sql`
    WITH members AS (${guestPoolWalkLeadIdsSql(seed)}),
    current_membership AS MATERIALIZED (
      SELECT members.lead_id, current_member.pool_id
      FROM members LEFT JOIN ${guestPoolMembers} current_member USING (lead_id)
    ), retained AS (
      SELECT m.pool_id FROM current_membership m JOIN ${guestPools} pool USING (pool_id)
      GROUP BY m.pool_id, pool.size
      HAVING count(*) = pool.size
      ORDER BY pool.size DESC, m.pool_id LIMIT 1
    )
    SELECT state.generation, retained.pool_id AS retained_pool, ARRAY(
      SELECT m.lead_id FROM current_membership m
      WHERE m.pool_id IS NULL OR m.pool_id IS DISTINCT FROM retained.pool_id
    ) AS lead_ids
    FROM ${guestPoolMaintenance} state LEFT JOIN retained ON true
    WHERE state.id AND guest_pool_is_guest(${seed}::uuid)
  `);
  return rows[0];
}

/** Plan isolated legacy leads together, so a large sparse graph costs one
 * batch per 5,000 leads instead of one database transaction per singleton. */
async function planSingletons(): Promise<
  { lead_ids: string[]; generation: string } | undefined
> {
  const { rows } = await db.execute<{
    lead_ids: string[];
    generation: string;
  }>(sql`
    SELECT state.generation, ARRAY(
      SELECT l.id FROM ${leads} l
      WHERE NOT l.is_bot AND l.converted_user_id IS NULL
        AND NOT EXISTS (SELECT 1 FROM ${guestPoolMembers} m WHERE m.lead_id = l.id)
        AND NOT EXISTS (SELECT 1 FROM ${userLeadLinks} ull WHERE ull.lead_id = l.id)
        AND NOT EXISTS (SELECT guest_pool_neighbors(l.id))
      ORDER BY l.id LIMIT ${BATCH_SIZE}
    ) AS lead_ids
    FROM ${guestPoolMaintenance} state WHERE state.id AND NOT state.backfill_complete
  `);
  return rows[0];
}

async function applyBatch({
  leadIds,
  generation,
  poolId,
  final,
}: {
  leadIds: string[];
  generation: string;
  poolId: string | null;
  final: boolean;
}): Promise<string | undefined> {
  // Passing a single bind parameter keeps this under the wire protocol's
  // parameter limit even when the batch size changes.
  const ids = sql`string_to_array(${leadIds.join(",")}, ',')::uuid[]`;
  return db.transaction(async (tx) => {
    if (leadIds.length > 0) {
      // Take FK locks before the graph lock. A retention transaction can
      // already hold FOR UPDATE on a lead it will remove from the graph.
      const locked = await tx.execute<{ count: number }>(sql`
        SELECT count(*)::int AS count FROM (
          SELECT id FROM ${leads} WHERE id = ANY(${ids}) FOR KEY SHARE SKIP LOCKED
        ) locked
      `);
      if (locked.rows[0]?.count !== leadIds.length) {
        return undefined;
      }
    }
    await tx.execute(sql`SELECT guest_pool_graph_lock()`);
    const state = await tx.execute<{ generation: string }>(generationSql);
    if (state.rows[0]?.generation !== generation) {
      return undefined;
    }

    if (poolId === null) {
      await tx.execute(sql`
        WITH singletons AS MATERIALIZED (
          SELECT lead_id, gen_random_uuid() AS pool_id
          FROM unnest(${ids}) AS lead(lead_id)
        ), created AS (
          INSERT INTO ${guestPools} (pool_id, size)
          SELECT pool_id, 1 FROM singletons RETURNING pool_id
        )
        INSERT INTO ${guestPoolMembers} (lead_id, pool_id)
        SELECT lead_id, pool_id FROM singletons JOIN created USING (pool_id)
      `);
    } else if (leadIds.length > 0) {
      await tx.execute(sql`
        INSERT INTO ${guestPools} (pool_id, size, dirty_since)
        VALUES (${poolId}::uuid, ${leadIds.length}, now())
        ON CONFLICT (pool_id) DO UPDATE SET size = ${guestPools.size} + excluded.size
      `);
      await tx.execute(sql`
        WITH removed AS (
          SELECT pool_id, count(*)::int AS count
          FROM ${guestPoolMembers} WHERE lead_id = ANY(${ids}) GROUP BY pool_id
        )
        UPDATE ${guestPools} pool SET size = pool.size - removed.count
        FROM removed WHERE pool.pool_id = removed.pool_id
      `);
      await tx.execute(sql`
        INSERT INTO ${guestPoolMembers} (lead_id, pool_id)
        SELECT unnest(${ids}), ${poolId}::uuid
        ON CONFLICT (lead_id) DO UPDATE SET pool_id = excluded.pool_id
      `);
      await tx.execute(sql`
        DELETE FROM ${guestPools} WHERE dirty_since IS NOT NULL AND size = 0
      `);
    }
    if (poolId !== null && final) {
      await tx.execute(sql`
        UPDATE ${guestPools} SET dirty_since = NULL WHERE pool_id = ${poolId}::uuid
      `);
    }

    const result = await tx.execute<{ generation: string }>(sql`
      SELECT guest_pool_graph_changed() AS generation
    `);
    return result.rows[0]?.generation;
  });
}

async function verifyBackfillComplete(): Promise<void> {
  // If a concurrent graph writer gets here first, it either materializes the
  // changed lead itself or leaves it guest and missing for this predicate.
  await db.execute(sql`
    UPDATE ${guestPoolMaintenance} state SET backfill_complete = true
    WHERE state.id AND NOT state.backfill_complete AND NOT EXISTS (
      SELECT 1 FROM ${leads} l
      WHERE NOT l.is_bot AND l.converted_user_id IS NULL
        AND NOT EXISTS (SELECT 1 FROM ${guestPoolMembers} m WHERE m.lead_id = l.id)
        AND NOT EXISTS (SELECT 1 FROM ${userLeadLinks} ull WHERE ull.lead_id = l.id)
    )
  `);
}

async function repairSeed(
  seed: string,
  signal?: AbortSignal,
): Promise<boolean> {
  const plan = await planRepair(seed);
  if (!plan) {
    return false;
  }
  if (plan.lead_ids.length === 0 && plan.retained_pool) {
    return Boolean(
      await applyBatch({
        leadIds: [],
        generation: plan.generation,
        poolId: plan.retained_pool,
        final: true,
      }),
    );
  }

  // Keep the largest pool fully contained in this component. This preserves
  // partial progress across invalidated batches and avoids rewriting its IDs.
  const poolId = plan.retained_pool ?? crypto.randomUUID();
  let generation = plan.generation;
  for (let offset = 0; offset < plan.lead_ids.length; offset += BATCH_SIZE) {
    if (signal?.aborted) {
      return false;
    }
    const next = await applyBatch({
      leadIds: plan.lead_ids.slice(offset, offset + BATCH_SIZE),
      generation,
      poolId,
      final: offset + BATCH_SIZE >= plan.lead_ids.length,
    });
    if (!next) {
      // The exact walk remains available for both sides of any partial move.
      return false;
    }
    generation = next;
    if (offset + BATCH_SIZE < plan.lead_ids.length) {
      await setTimeout(BATCH_PAUSE_MS);
    }
  }
  return true;
}

export async function maintainGuestPools(
  signal?: AbortSignal,
): Promise<number> {
  const started = Date.now();
  let updated = 0;
  let scanSingletons = true;
  while (Date.now() - started < SWEEP_BUDGET_MS) {
    if (signal?.aborted) {
      break;
    }
    if (scanSingletons) {
      const singletons = await planSingletons();
      scanSingletons = singletons?.lead_ids.length === BATCH_SIZE;
      if (singletons && singletons.lead_ids.length > 0) {
        const { lead_ids: leadIds, generation } = singletons;
        const applied = await applyBatch({
          leadIds,
          generation,
          poolId: null,
          final: true,
        });
        if (applied) {
          updated += leadIds.length;
          await setTimeout(BATCH_PAUSE_MS);
        }
      }
    }

    const seed = await findSeed();
    if (!seed) {
      await verifyBackfillComplete();
      break;
    }
    if (!(await repairSeed(seed, signal))) {
      break;
    }
    updated++;
    await setTimeout(BATCH_PAUSE_MS);
  }
  return updated;
}
