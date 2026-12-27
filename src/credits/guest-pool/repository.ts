import "server-only";

import { setTimeout } from "node:timers/promises";

import { type SQL, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import {
  guestPoolChanges,
  guestPoolMaintenance,
  guestPoolMembers,
  guestPools,
  leadLeadLinks,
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

async function drainChanges(): Promise<number> {
  return db.transaction(async (tx) => {
    // This lock coordinates workers only. A writer racing this batch appends
    // a separate event that remains visible to the exact read fallback.
    await tx.execute(sql`SELECT guest_pool_graph_lock()`);
    const { rows } = await tx.execute<{
      lead_ids: string[];
      pool_ids: string[];
      count: number;
    }>(sql`
      WITH consumed AS (
        DELETE FROM ${guestPoolChanges}
        WHERE id IN (SELECT id FROM ${guestPoolChanges} ORDER BY id LIMIT ${BATCH_SIZE})
        RETURNING lead_id, deleted_from_pool_id
      ), affected_pools AS (
        SELECT deleted_from_pool_id AS pool_id FROM consumed
        WHERE deleted_from_pool_id IS NOT NULL
        UNION
        SELECT member.pool_id FROM consumed
        JOIN ${guestPoolMembers} member USING (lead_id)
      )
      SELECT ARRAY(SELECT DISTINCT lead_id FROM consumed) AS lead_ids,
        ARRAY(SELECT pool_id FROM affected_pools) AS pool_ids,
        (SELECT count(*)::int FROM consumed) AS count
    `);
    const batch = rows[0];
    if (!batch?.count) {
      return 0;
    }

    const leadIds = sql`string_to_array(${batch.lead_ids.join(",")}, ',')::uuid[]`;
    const poolIds = sql`string_to_array(${batch.pool_ids.join(",")}, ',')::uuid[]`;
    await tx.execute(sql`
      WITH ineligible AS MATERIALIZED (
        SELECT member.lead_id FROM ${guestPoolMembers} member
        WHERE member.lead_id = ANY(${leadIds}) AND NOT guest_pool_is_guest(member.lead_id)
      ), locked AS MATERIALIZED (
        SELECT l.id FROM ${leads} l JOIN ineligible ON ineligible.lead_id = l.id
        FOR KEY SHARE OF l SKIP LOCKED
      ), removed AS (
        DELETE FROM ${guestPoolMembers} member USING locked
        WHERE member.lead_id = locked.id RETURNING member.lead_id
      )
      INSERT INTO ${guestPoolChanges} (lead_id)
      SELECT lead_id FROM ineligible
      WHERE NOT EXISTS (SELECT 1 FROM removed WHERE removed.lead_id = ineligible.lead_id)
    `);
    await tx.execute(sql`
      UPDATE ${guestPools} pool
      SET dirty_since = coalesce(pool.dirty_since, now()), size = (
        SELECT count(*)::int FROM ${guestPoolMembers} member WHERE member.pool_id = pool.pool_id
      )
      WHERE pool.pool_id = ANY(${poolIds})
    `);
    await tx.execute(sql`
      DELETE FROM ${guestPools} WHERE pool_id = ANY(${poolIds}) AND size = 0
    `);
    await tx.execute(sql`
      UPDATE ${guestPoolMaintenance} SET generation = gen_random_uuid(),
        backfill_complete = backfill_complete AND NOT EXISTS (
          SELECT 1 FROM unnest(${leadIds}) candidate(lead_id)
          WHERE guest_pool_is_guest(candidate.lead_id)
            AND NOT EXISTS (
              SELECT 1 FROM ${guestPoolMembers} member WHERE member.lead_id = candidate.lead_id
            )
        )
      WHERE id
    `);
    return batch.count;
  });
}

async function isBackfillComplete(): Promise<boolean> {
  const { rows } = await db.execute<{ backfill_complete: boolean }>(sql`
    SELECT backfill_complete FROM ${guestPoolMaintenance} WHERE id
  `);
  return rows[0]?.backfill_complete ?? false;
}

async function findSeed(includeBackfill: boolean): Promise<string | undefined> {
  const { rows } = await db.execute<{ lead_id: string | null }>(
    includeBackfill
      ? sql`
          SELECT coalesce(
            (
              SELECT member.lead_id FROM ${guestPools} pool
              CROSS JOIN LATERAL (
                SELECT lead_id FROM ${guestPoolMembers}
                WHERE pool_id = pool.pool_id AND guest_pool_is_guest(lead_id) LIMIT 1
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
        `
      : sql`
          SELECT member.lead_id FROM ${guestPools} pool
          CROSS JOIN LATERAL (
            SELECT lead_id FROM ${guestPoolMembers}
            WHERE pool_id = pool.pool_id AND guest_pool_is_guest(lead_id) LIMIT 1
          ) member
          WHERE pool.dirty_since IS NOT NULL
          ORDER BY pool.dirty_since LIMIT 1
        `,
  );
  return rows[0]?.lead_id ?? undefined;
}

async function planRepair(seed: string): Promise<RepairPlan | undefined> {
  const { rows } = await db.execute<RepairPlan>(sql`
    WITH members AS (${guestPoolWalkLeadIdsSql(seed)}),
    -- Lookups per member and per pool. The planner cannot estimate the walk, so
    -- plain joins read both guest-pool tables completely for every repair.
    current_membership AS MATERIALIZED (
      SELECT members.lead_id, (
        SELECT current_member.pool_id FROM ${guestPoolMembers} current_member
        WHERE current_member.lead_id = members.lead_id
      ) AS pool_id
      FROM members
    ), found AS MATERIALIZED (
      SELECT pool_id, count(*) AS members FROM current_membership
      WHERE pool_id IS NOT NULL GROUP BY pool_id
    ), retained AS (
      SELECT found.pool_id FROM found
      CROSS JOIN LATERAL (
        SELECT size FROM ${guestPools} WHERE guest_pools.pool_id = found.pool_id
        OFFSET 0
      ) pool
      WHERE found.members = pool.size
      ORDER BY pool.size DESC, found.pool_id LIMIT 1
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

/** Build the singleton-planning query so callers and plan tests share the exact SQL.
 * Using explicit NOT EXISTS anti-joins against lead_lead_links (instead of a
 * set-returning SQL function) lets Postgres evaluate them after the
 * guest_pool_members / user_lead_links anti-joins rather than pushing a
 * ProjectSet SubPlan into the leads scan filter for every backfilled lead. */
export function planSingletonsSql(afterLeadId: string | null): SQL {
  return sql`
    SELECT state.generation, ARRAY(
      SELECT l.id FROM ${leads} l
      WHERE NOT l.is_bot AND l.converted_user_id IS NULL
        ${afterLeadId === null ? sql`` : sql`AND l.id > ${afterLeadId}::uuid`}
        AND NOT EXISTS (SELECT 1 FROM ${guestPoolMembers} m WHERE m.lead_id = l.id)
        AND NOT EXISTS (SELECT 1 FROM ${userLeadLinks} ull WHERE ull.lead_id = l.id)
        AND NOT EXISTS (SELECT 1 FROM ${leadLeadLinks} l1 WHERE l1.lead_id_1 = l.id)
        AND NOT EXISTS (SELECT 1 FROM ${leadLeadLinks} l2 WHERE l2.lead_id_2 = l.id)
      ORDER BY l.id LIMIT ${BATCH_SIZE}
    ) AS lead_ids
    FROM ${guestPoolMaintenance} state WHERE state.id AND NOT state.backfill_complete
  `;
}

/** Plan isolated legacy leads together, so a large sparse graph costs one
 * batch per 5,000 leads instead of one database transaction per singleton. */
async function planSingletons(
  afterLeadId: string | null,
): Promise<{ lead_ids: string[]; generation: string } | undefined> {
  const { rows } = await db.execute<{
    lead_ids: string[];
    generation: string;
  }>(planSingletonsSql(afterLeadId));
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
        ON CONFLICT (pool_id) DO UPDATE SET size = ${guestPools.size} + excluded.size,
          dirty_since = coalesce(${guestPools.dirtySince}, excluded.dirty_since)
      `);
      await tx.execute(sql`
        WITH removed AS (
          SELECT pool_id, count(*)::int AS count
          FROM ${guestPoolMembers} WHERE lead_id = ANY(${ids}) GROUP BY pool_id
        )
        UPDATE ${guestPools} pool SET size = pool.size - removed.count,
          dirty_since = coalesce(pool.dirty_since, now())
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
  await db.transaction(async (tx) => {
    // Take the completion snapshot after any competing worker finishes draining.
    // A restoration after this snapshot still has a durable change to drain.
    await tx.execute(sql`SELECT guest_pool_graph_lock()`);
    // Guard before the UPDATE: PostgreSQL hoists the uncorrelated NOT EXISTS
    // subquery into a top-level One-Time Filter InitPlan that scans the entire
    // leads table before checking NOT state.backfill_complete.
    const { rows } = await tx.execute<{ backfill_complete: boolean }>(sql`
      SELECT backfill_complete FROM ${guestPoolMaintenance} WHERE id
    `);
    if (rows[0]?.backfill_complete) {
      return;
    }
    await tx.execute(sql`
      UPDATE ${guestPoolMaintenance} state SET backfill_complete = true
      WHERE state.id AND NOT state.backfill_complete AND NOT EXISTS (
        SELECT 1 FROM ${leads} l
        WHERE NOT l.is_bot AND l.converted_user_id IS NULL
          AND NOT EXISTS (SELECT 1 FROM ${guestPoolMembers} m WHERE m.lead_id = l.id)
          AND NOT EXISTS (SELECT 1 FROM ${userLeadLinks} ull WHERE ull.lead_id = l.id)
      )
    `);
  });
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
  let afterLeadId: string | null = null;
  while (Date.now() - started < SWEEP_BUDGET_MS) {
    if (signal?.aborted) {
      break;
    }
    const drained = await drainChanges();
    if (drained === BATCH_SIZE) {
      await setTimeout(BATCH_PAUSE_MS);
    }
    const backfillComplete = await isBackfillComplete();
    if (!backfillComplete && scanSingletons) {
      const singletons = await planSingletons(afterLeadId);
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
          afterLeadId = leadIds.at(-1) ?? null;
          updated += leadIds.length;
          await setTimeout(BATCH_PAUSE_MS);
        }
      }
    }

    const seed = await findSeed(!backfillComplete);
    if (!seed && drained < BATCH_SIZE) {
      if (!backfillComplete) {
        await verifyBackfillComplete();
      }
      break;
    }
    if (!seed) {
      continue;
    }
    if (!(await repairSeed(seed, signal))) {
      break;
    }
    updated++;
    await setTimeout(BATCH_PAUSE_MS);
  }
  return updated;
}
