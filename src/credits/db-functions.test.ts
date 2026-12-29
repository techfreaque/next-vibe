import { createTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CreditPackType, CreditTransactionType } from "./enum";
import { monthPeriod } from "./anti-farming/personal-links";

let pg: PGlite;
let db: ReturnType<typeof drizzle>;
const legacySeed = crypto.randomUUID();
const legacyBridge = crypto.randomUUID();
const legacyPeer = crypto.randomUUID();

beforeAll(async () => {
  pg = await createTestDatabase();
  db = drizzle(pg);
  const database = { ...(await import("next-vibe/database/index")) };
  const client = { ...(await import("next-vibe/database/client")) };
  void mock.module("next-vibe/database/index", () => ({
    ...database,
    db,
    isPglite: true,
    supportsAdvancedSql: false,
  }));
  void mock.module("next-vibe/database/client", () => ({
    ...client,
    isPglite: true,
    pool: pg,
  }));

  // These guests are older than the pool triggers.
  await pg.exec("SET session_replication_role = replica");
  await pg.query(
    "INSERT INTO leads (id, business_name, country, language, source) SELECT id, 'Fixture', 'US', 'en', 'enums.leadSource.website' FROM unnest(ARRAY[$1::uuid, $2::uuid, $3::uuid]) AS l(id)",
    [legacySeed, legacyBridge, legacyPeer],
  );
  await pg.query(
    "INSERT INTO lead_lead_links (lead_id_1, lead_id_2, link_reason) VALUES ($1, $2, 'ip_match'), ($2, $3, 'track_page')",
    [legacySeed, legacyBridge, legacyPeer],
  );
  await pg.query(
    "INSERT INTO credit_wallets (id, lead_id, free_credits_remaining) VALUES (gen_random_uuid(), $1, 3.25)",
    [legacyPeer],
  );
  await pg.exec("SET session_replication_role = origin");
});

afterAll(async () => {
  await pg.close();
});

it("reads the same guest balance before and after backfill, then drops a split wallet", async () => {
  const { maintainGuestPools } = await import("./guest-pool/repository");
  const { getPoolBalance } = await import("./db-functions");
  const logger = createEndpointLogger(false, defaultLocale);
  const params = {
    p_user_id: null,
    p_lead_id: legacySeed,
    p_free_cap: 10,
    p_period_id: monthPeriod(new Date()),
  };
  const cleanMembershipSql = `
    SELECT 1 FROM guest_pool_members JOIN guest_pools USING (pool_id)
    WHERE lead_id = $1 AND dirty_since IS NULL
  `;
  expect((await pg.query(cleanMembershipSql, [legacySeed])).rows).toHaveLength(
    0,
  );
  expect(await getPoolBalance.call(params, logger)).toMatchObject({
    total: 3.25,
    free: 3.25,
  });
  await maintainGuestPools();
  expect((await pg.query(cleanMembershipSql, [legacySeed])).rows).toHaveLength(
    1,
  );
  expect(await getPoolBalance.call(params, logger)).toMatchObject({
    total: 3.25,
    free: 3.25,
  });
  await pg.query("UPDATE leads SET is_bot = true WHERE id = $1", [
    legacyBridge,
  ]);
  expect(await getPoolBalance.call(params, logger)).toMatchObject({
    total: 0,
    free: 0,
  });
});

it("adds raw fractional wallet and pack numerics and counts legacy free usage", async () => {
  const user = crypto.randomUUID();
  await pg.query(
    "INSERT INTO users (id, email, password, private_name, public_name, locale) VALUES ($1, $2, 'x', 'Fixture', 'Fixture', 'en-GLOBAL')",
    [user, user + "@example.invalid"],
  );
  const lead = crypto.randomUUID();
  const otherLead = crypto.randomUUID();
  const paidWallet = crypto.randomUUID();
  const leadWallet = crypto.randomUUID();
  const otherLeadWallet = crypto.randomUUID();
  await pg.query(
    "INSERT INTO leads (id, business_name, country, language, source) SELECT id, 'Fixture', 'US', 'en', 'enums.leadSource.website' FROM unnest(ARRAY[$1::uuid, $2::uuid]) AS l(id)",
    [lead, otherLead],
  );
  await pg.query(
    "INSERT INTO user_lead_links (user_id, lead_id, link_reason) VALUES ($1, $2, 'signup'), ($1, $3, 'signup')",
    [user, lead, otherLead],
  );
  await pg.query(
    `INSERT INTO credit_wallets (id, user_id, lead_id, free_credits_remaining)
       VALUES ($1, $2, NULL, 0), ($3, NULL, $4, 5.25), ($5, NULL, $6, 6.5)`,
    [paidWallet, user, leadWallet, lead, otherLeadWallet, otherLead],
  );
  await pg.query(
    `INSERT INTO credit_packs (wallet_id, type, remaining, original_amount)
       VALUES ($1, $2, 1.25, 4), ($1, $3, 2.5, 5)`,
    [paidWallet, CreditPackType.PERMANENT, CreditPackType.EARNED],
  );
  const now = new Date();
  const period = `${String(now.getFullYear())}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  await pg.query(
    `INSERT INTO credit_transactions (wallet_id, free_period_id, type, metadata, amount, balance_after)
       VALUES ($1, $3, $4, $5, -3.25, 2), ($2, $3, $4, $6, -1.5, 5)`,
    [
      leadWallet,
      otherLeadWallet,
      period,
      CreditTransactionType.USAGE,
      JSON.stringify({ freeCreditsUsed: "3.25" }),
      JSON.stringify({ freeCreditsUsed: 1.5 }),
    ],
  );

  const { getPoolBalance } = await import("./db-functions");
  const logger = createEndpointLogger(false, defaultLocale);
  const params = {
    p_user_id: user,
    p_lead_id: lead,
    p_period_id: monthPeriod(new Date()),
  };
  const capped = await getPoolBalance.call(
    { ...params, p_free_cap: 10 },
    logger,
  );
  expect(capped).toMatchObject({
    total: 9,
    free: 5.25,
    permanent: 1.25,
    earned: 2.5,
    capacity: 19,
  });
  const uncapped = await getPoolBalance.call(
    { ...params, p_free_cap: 30 },
    logger,
  );
  expect(uncapped).toMatchObject({ total: 15.5, free: 11.75, capacity: 39 });
});

it("expires only account-pool packs and still counts an unlinked session lead's free balance", async () => {
  const user = crypto.randomUUID();
  await pg.query(
    "INSERT INTO users (id, email, password, private_name, public_name, locale) VALUES ($1, $2, 'x', 'Fixture', 'Fixture', 'en-GLOBAL')",
    [user, user + "@example.invalid"],
  );
  const linkedLead = crypto.randomUUID();
  const sessionLead = crypto.randomUUID();
  const userWallet = crypto.randomUUID();
  const linkedWallet = crypto.randomUUID();
  const sessionWallet = crypto.randomUUID();
  await pg.query(
    "INSERT INTO leads (id, business_name, country, language, source) SELECT id, 'Fixture', 'US', 'en', 'enums.leadSource.website' FROM unnest(ARRAY[$1::uuid, $2::uuid]) AS l(id)",
    [linkedLead, sessionLead],
  );
  await pg.query(
    "INSERT INTO user_lead_links (user_id, lead_id, link_reason) VALUES ($1, $2, 'signup')",
    [user, linkedLead],
  );
  await pg.query(
    `INSERT INTO credit_wallets (id, user_id, lead_id, balance, free_credits_remaining)
       VALUES ($1, $2, NULL, 4, 0), ($3, NULL, $4, 4, 3), ($5, NULL, $6, 4, 2)`,
    [userWallet, user, linkedWallet, linkedLead, sessionWallet, sessionLead],
  );
  await pg.query(
    `INSERT INTO credit_packs (wallet_id, type, remaining, original_amount, expires_at)
       SELECT wallet_id, $4, 4, 4, NOW() - INTERVAL '1 day'
       FROM unnest(ARRAY[$1, $2, $3]::uuid[]) AS wallets(wallet_id)`,
    [userWallet, linkedWallet, sessionWallet, CreditPackType.SUBSCRIPTION],
  );

  const { getPoolBalance } = await import("./db-functions");
  const logger = createEndpointLogger(false, defaultLocale);
  const params = {
    p_user_id: user,
    p_lead_id: sessionLead,
    p_free_cap: 10,
    p_period_id: monthPeriod(new Date()),
  };
  expect(await getPoolBalance.call(params, logger)).toMatchObject({
    total: 5,
    free: 5,
  });
  expect(await getPoolBalance.call(params, logger)).toMatchObject({
    total: 5,
    free: 5,
  });

  const packs = await pg.query<{ wallet_id: string; remaining: string }>(
    "SELECT wallet_id, remaining FROM credit_packs WHERE wallet_id = ANY($1::uuid[])",
    [[userWallet, linkedWallet, sessionWallet]],
  );
  const remaining = Object.fromEntries(
    packs.rows.map((row) => [row.wallet_id, Number(row.remaining)]),
  );
  expect(remaining).toEqual({
    [userWallet]: 0,
    [linkedWallet]: 0,
    [sessionWallet]: 4,
  });
  const receipts = await pg.query<{ wallet_id: string }>(
    "SELECT wallet_id FROM credit_transactions WHERE wallet_id = ANY($1::uuid[])",
    [[userWallet, linkedWallet, sessionWallet]],
  );
  expect(receipts.rows.map((row) => row.wallet_id).toSorted()).toEqual(
    [userWallet, linkedWallet].toSorted(),
  );
});
