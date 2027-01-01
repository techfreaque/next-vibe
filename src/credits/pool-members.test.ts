import { applyTestMigrations } from "next-vibe/tooling/testing/testing-suite/test-database";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock, spyOn } from "bun:test";
import { fillPlaceholders, type Query, type SQL, sql } from "drizzle-orm";
import { PgDialect } from "drizzle-orm/pg-core";
import { drizzle } from "drizzle-orm/pglite";

import {
  guestPoolLeadIdsSql,
  guestPoolWalkLeadIdsSql,
  guestPoolWalletLeadIdsSql,
  peerGuestPoolLeadIdsSql,
  peerGuestPoolWalkLeadIdsSql,
  peerGuestPoolWalletLeadIdsSql,
  userPoolLeadIdsSql,
} from "./pool-members";

const pg = new PGlite();
const dialect = new PgDialect();
void mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

function id(number: number): string {
  return `00000000-0000-0000-0000-${String(number).padStart(12, "0")}`;
}

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY);
    CREATE TABLE leads (
      id uuid PRIMARY KEY, converted_user_id uuid REFERENCES users,
      is_bot boolean NOT NULL DEFAULT false, ip_address text
    );
    CREATE TABLE lead_lead_links (
      lead_id_1 uuid REFERENCES leads ON DELETE CASCADE,
      lead_id_2 uuid REFERENCES leads ON DELETE CASCADE,
      link_reason text NOT NULL
    );
    CREATE TABLE user_lead_links (
      user_id uuid REFERENCES users ON DELETE CASCADE,
      lead_id uuid REFERENCES leads ON DELETE CASCADE
    );
    CREATE TABLE credit_wallets (lead_id uuid NOT NULL);
    INSERT INTO users VALUES ('${id(20)}'), ('${id(21)}'), ('${id(22)}');
    INSERT INTO leads (id)
      SELECT ('00000000-0000-0000-0000-' || lpad(i::text, 12, '0'))::uuid
      FROM generate_series(1, 13) AS i;
    UPDATE leads SET is_bot = true WHERE id = '${id(7)}';
    UPDATE leads SET converted_user_id = '${id(20)}' WHERE id = '${id(9)}';
    UPDATE leads SET converted_user_id = '${id(21)}' WHERE id = '${id(10)}';
    INSERT INTO user_lead_links VALUES
      ('${id(20)}', '${id(1)}'), ('${id(20)}', '${id(2)}'),
      ('${id(21)}', '${id(2)}'), ('${id(21)}', '${id(4)}');
    INSERT INTO lead_lead_links VALUES
      ('${id(1)}', '${id(3)}', 'manual'), ('${id(3)}', '${id(4)}', 'manual'),
      ('${id(5)}', '${id(4)}', 'manual'), ('${id(3)}', '${id(6)}', 'ip_match'),
      ('${id(3)}', '${id(7)}', 'manual'), ('${id(8)}', '${id(7)}', 'manual'),
      ('${id(2)}', '${id(11)}', 'manual'), ('${id(11)}', '${id(10)}', 'manual'),
      ('${id(12)}', '${id(9)}', 'manual'), ('${id(12)}', '${id(3)}', 'manual'),
      ('${id(3)}', '${id(12)}', 'manual'), ('${id(13)}', '${id(10)}', 'manual');
    INSERT INTO credit_wallets (lead_id) VALUES
      ('${id(3)}'), ('${id(4)}'), ('${id(6)}'), ('${id(9)}');
  `);
  await applyTestMigrations(
    pg,
    "20261220002617_public_onslaught",
    "20261220023421_powerful_magdalene",
  );
});

afterAll(async () => {
  await pg.close();
});

async function members(query: SQL): Promise<string[]> {
  const statement = dialect.sqlToQuery(query);
  const result = await pg.query<{ lead_id: string }>(
    statement.sql,
    statement.params,
  );
  return result.rows.map((row) => row.lead_id).toSorted();
}

it("follows guest IP links without crossing ownership or bot boundaries", async () => {
  expect(await members(guestPoolLeadIdsSql(id(3)))).toEqual([3, 6, 12].map(id));
  expect(await members(guestPoolLeadIdsSql(id(1)))).toEqual(
    [1, 3, 6, 12].map(id),
  );
});

it("uses both edge indexes for a small guest pool beside a large unrelated graph", async () => {
  await pg.exec(`
    CREATE INDEX credit_pool_fixture_lead1 ON lead_lead_links (lead_id_1);
    CREATE INDEX credit_pool_fixture_lead2 ON lead_lead_links (lead_id_2);
    INSERT INTO leads (id, is_bot)
      SELECT ('00000000-0000-0000-0000-' || lpad(i::text, 12, '0'))::uuid, true
      FROM generate_series(1000, 11001) AS i;
    INSERT INTO lead_lead_links
      SELECT
        ('00000000-0000-0000-0000-' || lpad(i::text, 12, '0'))::uuid,
        ('00000000-0000-0000-0000-' || lpad((i + 1)::text, 12, '0'))::uuid,
        'ip_match'
      FROM generate_series(1000, 11000) AS i;
    ANALYZE lead_lead_links;
  `);

  const query = guestPoolWalkLeadIdsSql(id(3));
  const statement = dialect.sqlToQuery(query);
  const plan = await pg.query<{ "QUERY PLAN": string }>(
    `EXPLAIN (COSTS OFF) ${statement.sql}`,
    statement.params,
  );
  const lines = plan.rows.map((row) => row["QUERY PLAN"]).join("\n");

  expect(lines).toContain("credit_pool_fixture_lead1");
  expect(lines).toContain("credit_pool_fixture_lead2");
  expect(await members(query)).toEqual([3, 6, 12].map(id));
});

it("visits overlapping peer guest pools once and preserves owned seeds", async () => {
  const seedIds = [1, 3, 6, 9];
  const seeds = sql.join(
    seedIds.map((n) => sql`(${id(n)}::uuid)`),
    sql`, `,
  );
  const peers = await members(peerGuestPoolLeadIdsSql(sql`VALUES ${seeds}`));
  const individualPools = await Promise.all(
    seedIds.map((n) => members(guestPoolLeadIdsSql(id(n)))),
  );
  expect(peers).toEqual([...new Set(individualPools.flat())].toSorted());
  expect(peers).toEqual([1, 3, 6, 9, 12].map(id));
});

it("keeps all account seeds and follows only strong links through eligible leads", async () => {
  expect(await members(userPoolLeadIdsSql(id(20)))).toEqual(
    [1, 2, 3, 9, 11, 12].map(id),
  );
  expect(await members(userPoolLeadIdsSql(id(22)))).toEqual([]);
});

it.each([
  {
    pool: "guest",
    leadIds: guestPoolWalletLeadIdsSql,
    owner: 3,
    wallets: [3, 6],
  },
  { pool: "account", leadIds: userPoolLeadIdsSql, owner: 20, wallets: [3, 9] },
])(
  "binds a $pool pool placeholder inside the wallet query",
  async ({ leadIds, owner, wallets }) => {
    const statement = dialect.sqlToQuery(sql`
    SELECT lead_id FROM credit_wallets
    WHERE lead_id IN (${leadIds(sql.placeholder("owner"))})
    ORDER BY lead_id
  `);
    const result = await pg.query<{ lead_id: string }>(
      statement.sql,
      fillPlaceholders(statement.params, { owner: id(owner) }),
    );
    expect(result.rows.map((row) => row.lead_id)).toEqual(wallets.map(id));
  },
);

/** The pool of every seed in one statement: "<seed> <member>". */
function poolsOf(seedNumbers: number[], pool: (seed: SQL) => SQL): SQL {
  return sql`
    SELECT seed.id || ' ' || member.lead_id AS lead_id
    FROM (VALUES ${sql.join(
      seedNumbers.map((seed) => sql`(${id(seed)}::uuid)`),
      sql`, `,
    )}) AS seed(id)
    CROSS JOIN LATERAL (${pool(sql`seed.id`)}) AS member(lead_id)
  `;
}

async function expectEquivalent(
  seedNumbers: number[],
  peerNumbers: number[],
): Promise<void> {
  const pools = await members(poolsOf(seedNumbers, guestPoolLeadIdsSql));
  // Every seed belongs to its own pool, so none is missing from the answer.
  expect(new Set(pools.map((row) => row.split(" ")[0])).size).toBe(
    seedNumbers.length,
  );
  expect(pools).toEqual(
    await members(poolsOf(seedNumbers, guestPoolWalkLeadIdsSql)),
  );
  const peerSeeds = sql`VALUES ${sql.join(
    peerNumbers.map((seed) => sql`(${id(seed)}::uuid)`),
    sql`, `,
  )}`;
  expect(await members(peerGuestPoolLeadIdsSql(peerSeeds))).toEqual(
    await members(peerGuestPoolWalkLeadIdsSql(peerSeeds)),
  );
  expect(await members(peerGuestPoolWalletLeadIdsSql(peerSeeds))).toEqual(
    await members(sql`
      SELECT lead_id FROM credit_wallets
      WHERE lead_id IN (${peerGuestPoolWalkLeadIdsSql(peerSeeds)})
    `),
  );
}

it("keeps the original membership during backfill, unions, account merges, and splits", async () => {
  const { maintainGuestPools } = await import("./guest-pool/repository");
  const counts = async (): Promise<{ missing: number; dirty: number }> => {
    const { rows } = await pg.query<{ missing: number; dirty: number }>(`
      SELECT (
        SELECT count(*)::int FROM leads l
        WHERE NOT l.is_bot AND l.converted_user_id IS NULL
          AND NOT EXISTS (SELECT 1 FROM guest_pool_members m WHERE m.lead_id = l.id)
          AND NOT EXISTS (SELECT 1 FROM user_lead_links ull WHERE ull.lead_id = l.id)
      ) AS missing, (
        SELECT count(*)::int FROM guest_pools WHERE dirty_since IS NOT NULL
      ) AS dirty
    `);
    return rows[0] ?? { missing: -1, dirty: -1 };
  };
  const seeds = [
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
  ];
  const peerSeeds = [1, 3, 9, 14, 16, 19];
  const repair = async (): Promise<void> => {
    await expectEquivalent(seeds, peerSeeds);
    await maintainGuestPools();
    expect(await counts()).toEqual({ missing: 0, dirty: 0 });
    await expectEquivalent(seeds, peerSeeds);
  };
  expect((await counts()).missing).toBeGreaterThan(0);

  // The new guest connects to a legacy pool before backfill reaches it.
  await pg.exec(`
    INSERT INTO leads (id, ip_address) VALUES
      ('${id(14)}', '192.0.2.1'), ('${id(15)}', '192.0.2.1'),
      ('${id(16)}', '192.0.2.2'), ('${id(17)}', '192.0.2.3'),
      ('${id(18)}', '192.0.2.4'), ('${id(19)}', '192.0.2.5');
    INSERT INTO lead_lead_links VALUES ('${id(14)}', '${id(3)}', 'ip_match');
  `);
  await repair();

  // Same-IP edges and same-device page tracking merge components. Distinct
  // guests on the same subnet are separate peer seeds until linked.
  await pg.exec(`
    INSERT INTO lead_lead_links VALUES
      ('${id(15)}', '${id(14)}', 'ip_match'),
      ('${id(16)}', '${id(17)}', 'track_page'),
      ('${id(17)}', '${id(18)}', 'referral'),
      ('${id(15)}', '${id(16)}', 'manual');
  `);
  expect((await counts()).dirty).toBe(0);
  await expectEquivalent(seeds, peerSeeds);
  expect(await members(guestPoolLeadIdsSql(id(19)))).toEqual([id(19)]);

  await pg.exec(
    `INSERT INTO user_lead_links VALUES ('${id(22)}', '${id(16)}')`,
  );
  // Foreground writes only enqueue changes. Until the worker runs, the
  // pending events must invalidate the formerly clean component.
  expect((await counts()).dirty).toBe(0);
  expect(await members(guestPoolLeadIdsSql(id(16)))).toEqual(
    await members(guestPoolWalkLeadIdsSql(id(16))),
  );
  await repair();
  await pg.exec(`DELETE FROM users WHERE id = '${id(22)}'`);
  await repair();

  await pg.exec(
    `UPDATE leads SET converted_user_id = '${id(20)}' WHERE id = '${id(15)}'`,
  );
  await repair();
  await pg.exec(
    `UPDATE leads SET converted_user_id = NULL WHERE id = '${id(15)}'`,
  );
  await repair();

  await pg.exec(`UPDATE leads SET is_bot = true WHERE id = '${id(17)}'`);
  await repair();
  await pg.exec(`UPDATE leads SET is_bot = false WHERE id = '${id(17)}'`);
  await repair();

  await pg.exec(
    `DELETE FROM lead_lead_links WHERE lead_id_1 = '${id(15)}' AND lead_id_2 = '${id(16)}'`,
  );
  await repair();
  await pg.exec(
    `UPDATE lead_lead_links SET lead_id_2 = '${id(19)}' WHERE lead_id_1 = '${id(16)}'`,
  );
  await repair();
  await pg.exec(`DELETE FROM leads WHERE id = '${id(14)}'`);
  await repair();
}, 120_000);

it("plans singleton backfill with explicit lead_lead_links anti-joins instead of a ProjectSet filter", async () => {
  const { planSingletonsSql } = await import("./guest-pool/repository");
  const statement = dialect.sqlToQuery(planSingletonsSql(null));
  const plan = await pg.query<{ "QUERY PLAN": string }>(
    `EXPLAIN (COSTS OFF) ${statement.sql}`,
    statement.params,
  );
  const lines = plan.rows.map((row) => row["QUERY PLAN"]).join("\n");

  expect(lines).not.toContain("ProjectSet");
  expect(lines).toContain("Anti Join");
  expect(lines).toContain("credit_pool_fixture_lead1");
  expect(lines).toContain("credit_pool_fixture_lead2");
});

it("skips leads backfill scans on steady-state maintenance ticks once backfill_complete is true", async () => {
  const { maintainGuestPools } = await import("./guest-pool/repository");
  await maintainGuestPools();
  const state = await pg.query<{ backfill_complete: boolean }>(
    `SELECT backfill_complete FROM guest_pool_maintenance WHERE id`,
  );
  expect(state.rows[0]?.backfill_complete).toBe(true);

  const queries: string[] = [];
  const origQuery = pg.query.bind(pg);
  const querySpy = spyOn(pg, "query").mockImplementation(
    (query, params, options) => {
      queries.push(query);
      return origQuery(query, params, options);
    },
  );
  try {
    expect(await maintainGuestPools()).toBe(0);
  } finally {
    querySpy.mockRestore();
  }

  expect(
    queries.some((q) => q.includes('UPDATE "guest_pool_maintenance"')),
  ).toBe(false);
  expect(queries.some((q) => q.includes('FROM "leads"'))).toBe(false);
});

it("reads a pool's wallets and usage without touching unrelated wallets", async () => {
  const { readRelatedFreeUsage } = await import("./anti-farming/related-pool");
  const { walletOfLeads } = await import("./pool-members");
  const { maintainGuestPools } = await import("./guest-pool/repository");
  await pg.exec(`
    ALTER TABLE credit_wallets ADD COLUMN id uuid NOT NULL DEFAULT gen_random_uuid();
    CREATE INDEX wallet_fixture_lead ON credit_wallets (lead_id);
    CREATE TABLE free_pool_claims (
      kind text, subnet text, period text, pool_key text
    );
    CREATE TABLE credit_guest_debit_reversals (
      original_debit_id uuid, wallet_id uuid, free_period_id text, amount numeric
    );
    CREATE TABLE credit_transactions (
      id uuid DEFAULT gen_random_uuid(), wallet_id uuid, amount numeric,
      type text, free_period_id text, metadata jsonb, created_at timestamp
    );
    INSERT INTO leads (id)
      SELECT ('00000000-0000-0000-0000-' || lpad(i::text, 12, '0'))::uuid
      FROM generate_series(20000, 25999) AS i;
    INSERT INTO credit_wallets (lead_id)
      SELECT ('00000000-0000-0000-0000-' || lpad(i::text, 12, '0'))::uuid
      FROM generate_series(20000, 25999) AS i;
    INSERT INTO free_pool_claims
      SELECT 'related', 'asn:64500', '2026-12',
        'lead:00000000-0000-0000-0000-' || lpad(i::text, 12, '0')
      FROM generate_series(25000, 25999) AS i
      UNION ALL VALUES ('related', 'asn:64500', '2026-12', 'user:${id(20)}');
    INSERT INTO credit_transactions
      SELECT gen_random_uuid(), id, -2, 'enums.transactionType.usage', '2026-12',
        '{"freeCreditsUsed": 1.5}'::jsonb, '2026-12-26'::timestamp FROM credit_wallets
      UNION ALL
      SELECT gen_random_uuid(), id, -9, 'enums.transactionType.usage', '2026-11',
        '{"freeCreditsUsed": 9}', '2026-11-26' FROM credit_wallets
      UNION ALL
      SELECT gen_random_uuid(), id, -7, 'enums.transactionType.usage', '2026-12',
        '{"freeCreditsUsed": 7, "signupCarryover": "true"}', '2026-12-26'
      FROM credit_wallets;
    CREATE INDEX transaction_fixture_wallet ON credit_transactions (wallet_id, created_at);
  `);
  await maintainGuestPools();
  // Shared IPs link a few leads thousands of times, so the planner expects
  // every pool walk to return more leads than there are wallets.
  await pg.exec(`
    SET session_replication_role = replica;
    INSERT INTO lead_lead_links
      SELECT
        ('00000000-0000-0000-0000-' || lpad((1000 + i % 20)::text, 12, '0'))::uuid,
        ('00000000-0000-0000-0000-' || lpad((1000 + i % 19)::text, 12, '0'))::uuid,
        'manual'
      FROM generate_series(1, 60000) AS i;
    RESET session_replication_role;
    ANALYZE;
  `);

  const own = await pg.query<{ id: string }>(
    `SELECT id FROM credit_wallets WHERE lead_id = '${id(25_000)}'`,
  );
  const accountWallets = await pg.query(
    `SELECT id FROM credit_wallets WHERE lead_id IN ('${id(3)}', '${id(9)}')`,
  );
  const pool = {
    anchor: "asn:64500",
    member: `lead:${id(25_000)}`,
    period: "2026-12",
  };
  const ownIds = own.rows.map((row) => row.id);
  const run = pg.query.bind(pg);
  const usageReads: Query[] = [];
  const querySpy = spyOn(pg, "query").mockImplementation(
    (query, params, options) => {
      if (query.includes("peer_leads")) {
        usageReads.push({ sql: query, params: params ?? [] });
      }
      return run(query, params, options);
    },
  );
  for (const since of [undefined, new Date("2026-12-01T00:00:00Z")]) {
    const usage = await readRelatedFreeUsage(
      pool,
      ownIds,
      undefined,
      false,
      since,
    );
    // 999 other guests and the linked account's wallets, 1.5 credits each.
    expect(usage.spent).toBe((999 + accountWallets.rows.length) * 1.5);
    expect(usage.shared).toBe(true);
  }

  // Each ledger lookup belongs to a pool wallet, not to one of the others.
  querySpy.mockRestore();
  expect(usageReads).toHaveLength(2);
  for (const { sql: query, params } of usageReads) {
    const plan = await pg.query<{ "QUERY PLAN": string }>(
      `EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF) ${query}`,
      params,
    );
    const loops = plan.rows.flatMap(({ "QUERY PLAN": line }) =>
      line.includes(" on credit_transactions")
        ? [Number(/loops=(\d+)/.exec(line)?.[1] ?? 0)]
        : [],
    );
    expect(Math.max(...loops)).toBeGreaterThan(0);
    expect(Math.max(...loops)).toBeLessThanOrEqual(1001);
  }

  const wallets = dialect.sqlToQuery(sql`
    SELECT lead_id FROM credit_wallets
    WHERE ${walletOfLeads(guestPoolWalletLeadIdsSql(id(3)))}
  `);
  const walletPlan = await pg.query<{ "QUERY PLAN": string }>(
    `EXPLAIN (COSTS OFF) ${wallets.sql}`,
    wallets.params,
  );
  expect(
    walletPlan.rows.map((row) => row["QUERY PLAN"]).join("\n"),
  ).not.toContain("Seq Scan on credit_wallets");
  expect(
    await members(sql`
    SELECT lead_id FROM credit_wallets
    WHERE ${walletOfLeads(guestPoolWalletLeadIdsSql(id(3)))}
  `),
  ).toEqual(
    await members(sql`
      SELECT lead_id FROM credit_wallets
      WHERE lead_id IN (${guestPoolWalkLeadIdsSql(id(3))})
    `),
  );
}, 30_000);
