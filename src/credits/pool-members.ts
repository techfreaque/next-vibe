/**
 * Free-credit pool membership for an account.
 *
 * One account = one monthly free pool. Its members are:
 * - leads linked to the account (user_lead_links: signup, login, second device)
 * - leads converted into the account (leads.converted_user_id)
 * - guest leads connected to those through STRONG lead_lead_links (tracked
 *   page, referral, manual): never through ip_match. Sharing an IP is not
 *   proof of being the same person, so strangers behind one IP never share an
 *   account's pool (see credits/anti-farming for the IP-based guest rules).
 * The walk never enters a lead that belongs to ANOTHER account.
 *
 * A guest pool (no account) = guest leads connected through ANY link,
 * including ip_match (same IP within 24 h), never entering an account's lead.
 *
 * Shared by the TS pool resolver (credits/repository.ts) and the PL/v8 balance
 * function (credits/db-functions.ts) so both always agree on who is in the pool.
 * Check ownership before expanding each distinct lead. A blocked neighbor
 * can enter the work table once, but it cannot extend the walk or enter the
 * result. This keeps ownership checks proportional to leads in a dense graph.
 * Account walks look up both directions for each admitted lead so they can
 * use the endpoint indexes without scanning unrelated IP links. Guest walks
 * also use indexed lookups so a small component never scans the whole graph.
 */

import "server-only";

import { type SQL, sql } from "drizzle-orm";
import {
  guestPoolChanges,
  guestPoolMembers,
  guestPools,
  leadLeadLinks,
  leads,
  userLeadLinks,
} from "next-vibe/identity/lead/db";

import { creditWallets } from "./db";

/**
 * Subquery returning `lead_id` for every lead in the account's free pool.
 * `userId` is a uuid string or a db-function placeholder.
 */
export function userPoolLeadIdsSql(
  userId: string | SQL | ReturnType<typeof sql.placeholder>,
): SQL {
  const canShare = sql`(
    pl.lead_id IN (SELECT lead_id FROM seed_leads)
    OR (
      NOT EXISTS (
        SELECT 1 FROM ${userLeadLinks} other_ull
        WHERE other_ull.lead_id = pl.lead_id
          AND other_ull.user_id <> ${userId}::uuid
      )
      AND NOT EXISTS (
        SELECT 1 FROM ${leads} other_l
        WHERE other_l.id = pl.lead_id
          AND (
            other_l.is_bot = true
            OR (
              other_l.converted_user_id IS NOT NULL
              AND other_l.converted_user_id <> ${userId}::uuid
            )
          )
      )
    )
  )`;
  return sql`
    /* credit-account-pool */
    WITH RECURSIVE seed_leads(lead_id) AS MATERIALIZED (
      SELECT ull.lead_id FROM ${userLeadLinks} ull
      WHERE ull.user_id = ${userId}::uuid
      UNION
      SELECT cl.id FROM ${leads} cl
      WHERE cl.converted_user_id = ${userId}::uuid
    ), pool_leads(lead_id) AS (
      SELECT lead_id FROM seed_leads
      UNION
      SELECT nxt.lead_id
      FROM pool_leads pl
      CROSS JOIN LATERAL (
        SELECT pl.lead_id WHERE ${canShare} OFFSET 0
      ) admitted
      CROSS JOIN LATERAL (
        SELECT ll.lead_id_2 AS lead_id
        FROM ${leadLeadLinks} ll
        WHERE ll.lead_id_1 = admitted.lead_id AND ll.link_reason <> 'ip_match'
        UNION ALL
        SELECT ll.lead_id_1 AS lead_id
        FROM ${leadLeadLinks} ll
        WHERE ll.lead_id_2 = admitted.lead_id AND ll.link_reason <> 'ip_match'
        OFFSET 0
      ) nxt
    )
    SELECT eligible.lead_id FROM pool_leads pl
    CROSS JOIN LATERAL (
      SELECT pl.lead_id WHERE ${canShare} OFFSET 0
    ) eligible
  `;
}

const isGuest = sql`(
    NOT EXISTS (
      SELECT 1 FROM ${userLeadLinks} owned_ull
      WHERE owned_ull.lead_id = gl.lead_id
    )
    AND NOT EXISTS (
      SELECT 1 FROM ${leads} owned_l
      WHERE owned_l.id = gl.lead_id
        AND (owned_l.converted_user_id IS NOT NULL OR owned_l.is_bot = true)
    )
  )`;

/**
 * Subquery returning `lead_id` for every lead in a GUEST pool: the start lead
 * plus guest leads connected through any lead_lead_links (incl. ip_match),
 * never entering a lead that belongs to an account.
 */
export function guestPoolWalkLeadIdsSql(
  leadId: string | SQL | ReturnType<typeof sql.placeholder>,
): SQL {
  return sql`
    /* credit-guest-pool */
    WITH RECURSIVE guest_leads(lead_id) AS (
      SELECT ${leadId}::uuid
      UNION
      SELECT nxt.lead_id
      FROM guest_leads gl
      CROSS JOIN LATERAL (
        SELECT gl.lead_id
        WHERE gl.lead_id = ${leadId}::uuid OR ${isGuest}
        OFFSET 0
      ) admitted
      CROSS JOIN LATERAL (
        SELECT ll.lead_id_2 AS lead_id
        FROM ${leadLeadLinks} ll
        WHERE ll.lead_id_1 = admitted.lead_id
        UNION ALL
        SELECT ll.lead_id_1 AS lead_id
        FROM ${leadLeadLinks} ll
        WHERE ll.lead_id_2 = admitted.lead_id
        OFFSET 0
      ) nxt
    )
    SELECT eligible.lead_id FROM guest_leads gl
    CROSS JOIN LATERAL (
      SELECT gl.lead_id
      WHERE gl.lead_id IS NOT DISTINCT FROM ${leadId}::uuid OR ${isGuest}
      OFFSET 0
    ) eligible
  `;
}

/** Walk the union of peer guest pools once. Each seed keeps the single-pool
 * start-lead exception, including when it has since converted to an account. */
export function peerGuestPoolWalkLeadIdsSql(seeds: SQL): SQL {
  const canShare = sql`(
    gl.lead_id IN (SELECT lead_id FROM seed_leads) OR ${isGuest}
  )`;
  return sql`
    WITH RECURSIVE seed_leads(lead_id) AS MATERIALIZED (${seeds}),
    guest_leads(lead_id) AS (
      SELECT lead_id FROM seed_leads
      UNION
      SELECT nxt.lead_id
      FROM guest_leads gl
      CROSS JOIN LATERAL (
        SELECT gl.lead_id WHERE ${canShare} OFFSET 0
      ) admitted
      CROSS JOIN LATERAL (
        SELECT ll.lead_id_2 AS lead_id FROM ${leadLeadLinks} ll
        WHERE ll.lead_id_1 = admitted.lead_id
        UNION ALL
        SELECT ll.lead_id_1 AS lead_id FROM ${leadLeadLinks} ll
        WHERE ll.lead_id_2 = admitted.lead_id
        OFFSET 0
      ) nxt
    )
    SELECT gl.lead_id FROM guest_leads gl WHERE ${canShare}
  `;
}

export function guestPoolLeadIdsSql(
  leadId: string | SQL | ReturnType<typeof sql.placeholder>,
): SQL {
  return peerGuestPoolLeadIdsSql(sql`SELECT ${leadId}::uuid`);
}

/**
 * An owned or bot seed contributes itself and the guest components immediately
 * adjacent to it. Missing and dirty components are read from the live graph.
 */
export function peerGuestPoolLeadIdsSql(seeds: SQL): SQL {
  return readGuestPoolLeadIdsSql(seeds, false);
}

export function guestPoolWalletLeadIdsSql(
  leadId: string | SQL | ReturnType<typeof sql.placeholder>,
): SQL {
  return peerGuestPoolWalletLeadIdsSql(sql`SELECT ${leadId}::uuid`);
}

export function peerGuestPoolWalletLeadIdsSql(seeds: SQL): SQL {
  return readGuestPoolLeadIdsSql(seeds, true);
}

/**
 * Wallet condition for a pool: `lead_id` is one of these leads.
 * The planner cannot estimate a pool walk. As `IN (subquery)` it assumed a huge
 * list and read every wallet on the platform for each guest balance. An array
 * is resolved first and then looked up in the lead index.
 */
export function walletOfLeads(leadIds: SQL): SQL {
  return sql`${creditWallets.leadId} = ANY(ARRAY(${leadIds}))`;
}

/** Its members are current: no pending repair and no change waiting to drain.
 * Hardly any pool is stale, so list those once instead of looking up each pool
 * (guest_pool_members.pool_id always references an existing pool). */
function cleanPool(poolId: SQL): SQL {
  return sql`${poolId} NOT IN (SELECT pool_id FROM stale_pools)`;
}

// Per-lead primary-key lookups. A free hash join over the whole guest-pool
// tables made a 15k-member hosting pool cost seconds.
function poolOf(lead: SQL): SQL {
  return sql`(
  SELECT member.pool_id FROM ${guestPoolMembers} member
  WHERE member.lead_id = ${lead}
)`;
}

function readGuestPoolLeadIdsSql(seeds: SQL, walletsOnly: boolean): SQL {
  // Keep the clean wallet branch free to join from either index. Most members
  // of a large shared-IP pool have never created a wallet.
  const cleanMembers = walletsOnly
    ? sql`
      SELECT wallet.lead_id FROM ${creditWallets} wallet
      JOIN ${guestPoolMembers} member USING (lead_id)
      JOIN clean_pools USING (pool_id)
    `
    : sql`
      SELECT member.lead_id
      FROM clean_pools
      CROSS JOIN LATERAL (
        SELECT lead_id FROM ${guestPoolMembers} member
        WHERE member.pool_id = clean_pools.pool_id
        OFFSET 0
      ) member
    `;
  // A lookup per lead. As a semi join the planner hashed every wallet even
  // when no lead needed the check.
  const filterWallets = (lead: SQL): SQL =>
    walletsOnly
      ? sql`WHERE (SELECT true FROM ${creditWallets} wallet WHERE wallet.lead_id = ${lead} LIMIT 1)`
      : sql``;
  return sql`
    /* credit-materialized-guest-pool */
    WITH seeds(lead_id) AS MATERIALIZED (${seeds}),
    stale_pools AS MATERIALIZED (
      SELECT pool_id FROM ${guestPools} WHERE dirty_since IS NOT NULL
      UNION
      SELECT change.deleted_from_pool_id AS pool_id
      FROM ${guestPoolChanges} change
      WHERE change.deleted_from_pool_id IS NOT NULL
      UNION
      SELECT changed.pool_id
      FROM ${guestPoolChanges} change
      JOIN ${guestPoolMembers} changed ON changed.lead_id = change.lead_id
    ), seed_pools AS MATERIALIZED (
      SELECT seeds.lead_id, ${poolOf(sql`seeds.lead_id`)} AS pool_id FROM seeds
    ), clean_seed_pools AS MATERIALIZED (
      SELECT entry.pool_id
      FROM (SELECT DISTINCT pool_id FROM seed_pools WHERE pool_id IS NOT NULL) entry
      WHERE ${cleanPool(sql`entry.pool_id`)}
    ), open_seeds AS MATERIALIZED (
      -- A clean pool holds guests only, so just the other seeds need the check.
      SELECT gl.lead_id, ${isGuest} AS is_guest
      FROM seed_pools gl
      WHERE gl.pool_id IS NULL
        OR gl.pool_id NOT IN (SELECT pool_id FROM clean_seed_pools)
    ), blocked AS MATERIALIZED (
      SELECT lead_id FROM open_seeds WHERE NOT is_guest
    ), neighbors AS MATERIALIZED (
      -- Linked bots mostly point at each other: drop those edges first.
      SELECT ll.lead_id_2 AS lead_id
      FROM blocked JOIN ${leadLeadLinks} ll ON ll.lead_id_1 = blocked.lead_id
      WHERE ll.lead_id_2 NOT IN (SELECT lead_id FROM blocked)
      UNION
      SELECT ll.lead_id_1
      FROM blocked JOIN ${leadLeadLinks} ll ON ll.lead_id_2 = blocked.lead_id
      WHERE ll.lead_id_1 NOT IN (SELECT lead_id FROM blocked)
    ), neighbor_pools AS MATERIALIZED (
      SELECT neighbors.lead_id, ${poolOf(sql`neighbors.lead_id`)} AS pool_id
      FROM neighbors
    ), clean_pools AS MATERIALIZED (
      SELECT pool_id FROM clean_seed_pools
      UNION
      SELECT entry.pool_id
      FROM (SELECT DISTINCT pool_id FROM neighbor_pools WHERE pool_id IS NOT NULL) entry
      WHERE ${cleanPool(sql`entry.pool_id`)}
    ), open_guests AS MATERIALIZED (
      SELECT lead_id FROM open_seeds WHERE is_guest
      UNION
      SELECT gl.lead_id FROM neighbor_pools gl
      WHERE (
          gl.pool_id IS NULL
          OR gl.pool_id NOT IN (SELECT pool_id FROM clean_pools)
        ) AND ${isGuest}
    )
    SELECT lead_id FROM open_seeds ${filterWallets(sql`open_seeds.lead_id`)}
    UNION
    ${cleanMembers}
    UNION
    SELECT lead_id FROM (
      ${peerGuestPoolWalkLeadIdsSql(sql`SELECT lead_id FROM open_guests`)}
    ) fallback ${filterWallets(sql`fallback.lead_id`)}
  `;
}
