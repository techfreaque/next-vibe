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
  const filterWallets = (lead: SQL): SQL =>
    walletsOnly
      ? sql`WHERE EXISTS (SELECT 1 FROM ${creditWallets} wallet WHERE wallet.lead_id = ${lead})`
      : sql``;
  return sql`
    /* credit-materialized-guest-pool */
    WITH seeds(lead_id) AS MATERIALIZED (${seeds}),
    entry_points AS MATERIALIZED (
      SELECT s.lead_id FROM seeds s
      UNION
      SELECT neighbor.lead_id
      FROM seeds gl
      CROSS JOIN LATERAL (
        SELECT gl.lead_id WHERE NOT ${isGuest}
        OFFSET 0
      ) blocked
      CROSS JOIN LATERAL (
        SELECT ll.lead_id_2 AS lead_id FROM ${leadLeadLinks} ll
        WHERE ll.lead_id_1 = blocked.lead_id
        UNION ALL
        SELECT ll.lead_id_1 AS lead_id FROM ${leadLeadLinks} ll
        WHERE ll.lead_id_2 = blocked.lead_id
        OFFSET 0
      ) neighbor
    ), touched_pools AS MATERIALIZED (
      SELECT change.deleted_from_pool_id AS pool_id
      FROM ${guestPoolChanges} change
      WHERE change.deleted_from_pool_id IS NOT NULL
      UNION
      SELECT changed.pool_id
      FROM ${guestPoolChanges} change
      JOIN ${guestPoolMembers} changed ON changed.lead_id = change.lead_id
    ), guest_entries AS MATERIALIZED (
      SELECT gl.lead_id, pool.pool_id,
        pool.pool_id IS NOT NULL AND pool.dirty_since IS NULL
          AND NOT EXISTS (
            SELECT 1 FROM touched_pools touched
            WHERE touched.pool_id = pool.pool_id
          ) AS clean
      FROM entry_points gl
      -- Per-lead primary-key lookups. A free hash join over the whole
      -- guest-pool tables made a 15k-member hosting pool cost seconds.
      LEFT JOIN LATERAL (
        SELECT p.pool_id, p.dirty_since
        FROM ${guestPoolMembers} member
        JOIN ${guestPools} p ON p.pool_id = member.pool_id
        WHERE member.lead_id = gl.lead_id
        OFFSET 0
      ) pool ON true
      WHERE ${isGuest}
    ), clean_pools AS (
      SELECT DISTINCT pool_id FROM guest_entries
      WHERE clean
    )
    SELECT lead_id FROM seeds ${filterWallets(sql`seeds.lead_id`)}
    UNION
    ${cleanMembers}
    UNION
    SELECT lead_id FROM (
      ${peerGuestPoolWalkLeadIdsSql(sql`
        SELECT lead_id FROM guest_entries
        WHERE NOT clean
      `)}
    ) fallback ${filterWallets(sql`fallback.lead_id`)}
  `;
}
