import { applyTestMigrations } from "next-vibe/tooling/testing/testing-suite/test-database";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { PaymentProvider, PaymentStatus } from "@/payment/enum";
import {
  FREE_CREDIT_MAX_TOTAL,
  FREE_CREDIT_SIGNED_IN_TOTAL,
} from "@/products/constants";

import { CreditTransactionType } from "../enum";
import { freeCreditCost } from "../spendable";
import { PAYER_ALLOWANCE_MONTHLY_CREDIT_BUDGET } from "./config";

const pg = new PGlite();
const db = drizzle(pg);
void mock.module("next-vibe/database", () => ({ db }));
void mock.module("@/leads/geo/asn/lookup", () => ({
  hostingAsnForIp: (): Promise<null> => Promise.resolve(null),
  hostingIdentityLookup: (): Promise<() => null> =>
    Promise.resolve((): null => null),
}));
const forwarding = new Map<string, string>();
void mock.module("@/user/public/signup/disposable-mx", () => ({
  mailNetworkKey: (): Promise<null> => Promise.resolve(null),
  forwardingMailNetworkKey: (domain: string): Promise<string | null> =>
    Promise.resolve(forwarding.get(domain) ?? null),
}));
const aliases = new Map<string, Array<{ id: string; createdAt: Date }>>();
void mock.module("@/user/public/signup/email-guard", () => ({
  findAliasAccounts: (
    email: string,
  ): Promise<Array<{ id: string; createdAt: Date }>> =>
    Promise.resolve(aliases.get(email) ?? []),
}));
void mock.module("./events", () => ({
  recordAntiFarmingEvent: (): Promise<void> => Promise.resolve(),
}));

const logger = createEndpointLogger(false, defaultLocale);
const signupTime = new Date("2026-12-20T00:42:00Z");
const afterSignup = (seconds: number): Date =>
  new Date(signupTime.getTime() + seconds * 1000);

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (
      id uuid PRIMARY KEY, created_at timestamp NOT NULL, private_name text,
      email text, email_verified boolean NOT NULL DEFAULT true,
      email_verification_deferred_for text, is_banned boolean NOT NULL DEFAULT false
    );
    CREATE TABLE leads (
      id uuid PRIMARY KEY, created_at timestamp NOT NULL, ip_address text,
      user_agent text, metadata jsonb, converted_user_id uuid,
      is_bot boolean NOT NULL DEFAULT false
    );
    CREATE TABLE lead_lead_links (
      lead_id_1 uuid REFERENCES leads ON DELETE CASCADE,
      lead_id_2 uuid REFERENCES leads ON DELETE CASCADE
    );
    CREATE TABLE user_lead_links (
      user_id uuid REFERENCES users, lead_id uuid REFERENCES leads ON DELETE CASCADE,
      link_reason text NOT NULL, created_at timestamp NOT NULL
    );
    CREATE TABLE credit_wallets (id uuid PRIMARY KEY, user_id uuid);
    CREATE TABLE credit_packs (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), wallet_id uuid, type text);
    CREATE TABLE free_pool_claims (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      kind text NOT NULL, period text NOT NULL, pool_key text NOT NULL,
      subnet text NOT NULL, granted boolean NOT NULL,
      created_at timestamp NOT NULL DEFAULT now(),
      UNIQUE (kind, period, pool_key)
    );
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

it("protects only a clean payer's signed-in allowance on shared networks", async () => {
  const { readRelatedMonthlyFreeCap, readRelatedFreeUsage } =
    await import("./related-pool");
  await pg.exec(`
    ALTER TABLE lead_lead_links ADD COLUMN link_reason text DEFAULT 'manual';
    ALTER TABLE credit_wallets ADD COLUMN lead_id uuid;
    CREATE TABLE credit_transactions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), wallet_id uuid, amount numeric,
      type text, free_period_id text, metadata jsonb, created_at timestamp DEFAULT now()
    );
    CREATE TABLE credit_guest_debit_reversals (
      original_debit_id uuid, wallet_id uuid, free_period_id text, amount numeric
    );
    CREATE TABLE credit_holds (pool_key text, amount numeric, expires_at timestamp, api_provider text);
    CREATE TABLE payment_transactions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, status text,
      amount numeric, provider text, provider_payment_intent_id text
    );
    CREATE TABLE payment_refunds (transaction_id uuid);
    CREATE TABLE payment_disputes (transaction_id uuid);
    CREATE TABLE payment_webhooks (event_type text, data jsonb);
  `);
  const payer = await addAccount(0, "192.0.2.1", "Firefox/129.0");
  const peer = await addAccount(0, "192.0.2.2", "Chrome/143.0");
  const ownWallet = crypto.randomUUID();
  const peerWallet = crypto.randomUUID();
  const oldPayment = crypto.randomUUID();
  const period = "2026-12";
  await pg.query(
    `INSERT INTO credit_wallets (id, lead_id)
     SELECT $1::uuid, lead_id FROM user_lead_links WHERE user_id = $2
     UNION ALL SELECT $3::uuid, lead_id FROM user_lead_links WHERE user_id = $4`,
    [ownWallet, payer.id, peerWallet, peer.id],
  );
  await pg.query(
    `INSERT INTO credit_transactions (wallet_id, amount, type, free_period_id, metadata)
     VALUES ($1, -60, $3, $4, '{"freeCreditsUsed":60}'),
       ($2, -3, $3, $4, '{"freeCreditsUsed":3,"signupCarryover":true}')`,
    [peerWallet, ownWallet, CreditTransactionType.USAGE, period],
  );
  await pg.query(
    "INSERT INTO credit_holds VALUES ($1, 2, now() + interval '1 minute')",
    [`USER_POOL:${peer.id}`],
  );
  await pg.query(
    `INSERT INTO payment_transactions VALUES
      ($1, $2, $3, 10, $4, 'pi_old'),
      (gen_random_uuid(), $2, $3, 10, $5, 'pay_clean')`,
    [
      oldPayment,
      payer.id,
      PaymentStatus.SUCCEEDED,
      PaymentProvider.STRIPE,
      PaymentProvider.WHOP,
    ],
  );
  const pool = { anchor: "asn:64500", member: payer.member, period };
  await pg.query(
    `INSERT INTO free_pool_claims (kind, period, subnet, pool_key, granted)
     VALUES ('related', $1, $2, $3, true), ('related', $1, $2, $4, true)`,
    [period, pool.anchor, payer.member, peer.member],
  );
  const read = (allowance: number = FREE_CREDIT_SIGNED_IN_TOTAL) =>
    readRelatedMonthlyFreeCap(pool, [ownWallet], allowance, undefined, true);
  for (const anchor of [
    "asn:64500",
    "mx:test",
    "mx-fwd:test",
    "mx-disposable:test",
    payer.member,
    "inbox:test",
    "wave:test",
  ]) {
    pool.anchor = anchor;
    await pg.query(
      "UPDATE free_pool_claims SET subnet = $1 WHERE kind = 'related' AND pool_key IN ($2, $3)",
      [anchor, payer.member, peer.member],
    );
    const sharedNetwork = ["asn:", "mx:", "mx-fwd:", "mx-disposable:"].some(
      (prefix) => anchor.startsWith(prefix),
    );
    const carryover = anchor.startsWith("asn:") ? 3 : 0;
    expect(await read()).toMatchObject({
      cap: sharedNetwork ? FREE_CREDIT_SIGNED_IN_TOTAL + carryover : 0,
    });
    expect((await read(FREE_CREDIT_MAX_TOTAL)).cap).toBe(
      (sharedNetwork
        ? FREE_CREDIT_SIGNED_IN_TOTAL
        : FREE_CREDIT_MAX_TOTAL - 60 - freeCreditCost(2, undefined)) +
        carryover,
    );
  }
  pool.anchor = "mx:test";
  await pg.query(
    "UPDATE free_pool_claims SET subnet = $1 WHERE kind = 'related' AND pool_key IN ($2, $3)",
    [pool.anchor, payer.member, peer.member],
  );
  expect(await read()).toEqual({
    cap: FREE_CREDIT_SIGNED_IN_TOTAL,
    showShared: false,
  });
  await pg.query(
    "UPDATE credit_transactions SET metadata = '{}' WHERE wallet_id = $1",
    [peerWallet],
  );
  expect(
    await readRelatedMonthlyFreeCap(
      pool,
      [ownWallet],
      FREE_CREDIT_SIGNED_IN_TOTAL,
    ),
  ).toEqual({ cap: FREE_CREDIT_SIGNED_IN_TOTAL, showShared: false });
  await pg.query(
    `UPDATE credit_transactions SET metadata = '{"freeCreditsUsed":60}'
     WHERE wallet_id = $1`,
    [peerWallet],
  );
  expect(
    (
      await readRelatedFreeUsage(
        pool,
        [ownWallet],
        undefined,
        false,
        new Date("2026-12-01"),
      )
    ).spent,
  ).toBe(60);

  await pg.query("INSERT INTO payment_refunds VALUES ($1)", [oldPayment]);
  expect(await read()).toEqual({ cap: 0, showShared: true });
  await pg.exec("DELETE FROM payment_refunds");
  await pg.query("INSERT INTO payment_disputes VALUES ($1)", [oldPayment]);
  expect((await read()).cap).toBe(0);
  await pg.exec("DELETE FROM payment_disputes");
  await pg.exec(`
    INSERT INTO payment_webhooks VALUES
    ('charge.succeeded', '{"data":{"object":{"id":"ch_old","payment_intent":"pi_old"}}}'),
    ('radar.early_fraud_warning.created', '{"data":{"object":{"charge":"ch_old"}}}');
  `);
  expect((await read()).cap).toBe(0);
  await pg.exec(`
    DELETE FROM payment_webhooks;
    INSERT INTO payment_webhooks VALUES
    ('whop.issuer.alert', to_jsonb('{"data":{"payment_id":"pay_clean"}}'::text));
  `);
  expect((await read()).cap).toBe(0);
  await pg.exec("DELETE FROM payment_webhooks");
  await pg.query("UPDATE payment_transactions SET status = $1 WHERE id = $2", [
    PaymentStatus.REFUNDED,
    oldPayment,
  ]);
  expect((await read()).cap).toBe(0);
  await pg.query(
    "UPDATE payment_transactions SET status = $1 WHERE user_id = $2",
    [PaymentStatus.PENDING, payer.id],
  );
  expect((await read()).cap).toBe(0);

  const first = await addAccount(0, "192.0.2.3", "Firefox/129.0");
  const second = await addAccount(0, "192.0.2.4", "Chrome/143.0");
  await pg.query(
    `INSERT INTO payment_transactions (user_id, status, amount, provider)
     VALUES ($1, $3, 10, $4), ($2, $3, 10, $4)`,
    [first.id, second.id, PaymentStatus.SUCCEEDED, PaymentProvider.STRIPE],
  );
  await pg.query(
    `INSERT INTO free_pool_claims (kind, period, subnet, pool_key, granted)
     VALUES ('related', $1, $2, $3, true), ('related', $1, $2, $4, true)`,
    [period, pool.anchor, first.member, second.member],
  );
  const slots = Math.floor(
    PAYER_ALLOWANCE_MONTHLY_CREDIT_BUDGET / FREE_CREDIT_SIGNED_IN_TOTAL,
  );
  await pg.query(
    `INSERT INTO free_pool_claims (kind, period, subnet, pool_key, granted)
     SELECT 'payer_allowance', $1, 'payer_allowance', 'user:' || gen_random_uuid(), true
     FROM generate_series(1, $2::int)`,
    [period, slots - 2],
  );
  const challengers = [first, second];
  const caps = await Promise.all(
    challengers.map(({ member }) =>
      readRelatedMonthlyFreeCap(
        { ...pool, member },
        [],
        FREE_CREDIT_SIGNED_IN_TOTAL,
      ),
    ),
  );
  expect(caps.map(({ cap }) => cap).toSorted((a, b) => a - b)).toEqual([
    0,
    FREE_CREDIT_SIGNED_IN_TOTAL,
  ]);
  const retryCaps = await Promise.all(
    challengers.map(({ member }) =>
      readRelatedMonthlyFreeCap(
        { ...pool, member },
        [],
        FREE_CREDIT_SIGNED_IN_TOTAL,
      ),
    ),
  );
  expect(retryCaps).toEqual(caps);
});

async function addLead(
  userId: string,
  reason: "signup" | "login",
  seconds: number,
  ip: string,
  agent: string,
): Promise<void> {
  const leadId = crypto.randomUUID();
  await pg.query(
    "INSERT INTO leads (id, created_at, ip_address, user_agent) VALUES ($1, $2, $3, $4)",
    [leadId, afterSignup(seconds).toISOString(), ip, agent],
  );
  await pg.query("INSERT INTO user_lead_links VALUES ($1, $2, $3, $4)", [
    userId,
    leadId,
    reason,
    afterSignup(seconds).toISOString(),
  ]);
}

async function addAccount(
  seconds: number,
  ip: string,
  agent: string,
  email: string | null = null,
  name: string | null = null,
): Promise<{ id: string; member: string }> {
  const id = crypto.randomUUID();
  await pg.query(
    "INSERT INTO users (id, created_at, email, private_name) VALUES ($1, $2, $3, $4)",
    [id, afterSignup(seconds).toISOString(), email, name],
  );
  await addLead(id, "signup", seconds, ip, agent);
  return { id, member: `user:${id}` };
}

it("merges existing rapid-signup pools when linked leads share a residential IP", async () => {
  const { lockCurrentRelatedFreePool, resolveRelatedFreePool } =
    await import("./related-pool");
  const { db: appDb } = await import("next-vibe/database");
  const first = await addAccount(0, "100.200.20.10", "Firefox/129.0");
  const second = await addAccount(21, "100.200.21.20", "Chrome/143.0");
  const stale = await addAccount(22, "100.200.22.30", "Safari/18.0");
  const slower = await addAccount(150, "100.200.24.20", "Edge/142.0");
  const sharedIp = "100.200.23.40";
  await addLead(stale.id, "login", -3600, sharedIp, "Safari/18.0");

  const firstBefore = await resolveRelatedFreePool(
    first.member,
    logger,
    afterSignup(30),
  );
  const secondBefore = await resolveRelatedFreePool(
    second.member,
    logger,
    afterSignup(30),
  );
  expect(firstBefore?.anchor).toBe(first.member);
  expect(secondBefore?.anchor).toBe(second.member);
  if (!firstBefore || !secondBefore) {
    return;
  }

  await addLead(first.id, "login", 180, sharedIp, "Firefox/129.0");
  await addLead(second.id, "login", 360, sharedIp, "Chrome/143.0");
  await addLead(slower.id, "login", 359, sharedIp, "Edge/142.0");
  const firstAfter = await resolveRelatedFreePool(
    first.member,
    logger,
    afterSignup(365),
  );
  const secondAfter = await resolveRelatedFreePool(
    second.member,
    logger,
    afterSignup(365),
  );
  const staleAfter = await resolveRelatedFreePool(
    stale.member,
    logger,
    afterSignup(365),
  );
  const slowerAfter = await resolveRelatedFreePool(
    slower.member,
    logger,
    afterSignup(365),
  );
  expect(firstAfter?.anchor).toBe(secondAfter?.anchor);
  expect(staleAfter?.anchor).toBe(stale.member);
  expect(slowerAfter?.anchor).toBe(slower.member);
  const oldPool =
    firstBefore.anchor === firstAfter?.anchor ? secondBefore : firstBefore;
  const locked = await appDb.transaction((tx) =>
    lockCurrentRelatedFreePool(tx, oldPool),
  );
  expect(locked.anchor).toBe(firstAfter?.anchor ?? "");
});

it("shares an exact historical signup IP across months while preserving a buyer's allowance", async () => {
  const { resolveRelatedFreePool } = await import("./related-pool");
  const { CreditPackType } = await import("../enum");
  const previousMonth = -60 * 24 * 60 * 60;
  const old = await addAccount(
    previousMonth,
    "203.0.113.190",
    "Firefox/129.0",
    null,
    "Example User",
  );
  const buyer = await addAccount(
    previousMonth,
    "203.0.113.192",
    "Firefox/129.0",
    null,
    "Example User",
  );
  const next = await addAccount(
    10,
    "::ffff:203.0.113.190",
    "Firefox/129.0",
    null,
    "Example User",
  );
  const unrelated = await addAccount(
    1900,
    "203.0.113.192",
    "Firefox/129.0",
    null,
    "Example User",
  );
  const reassigned = await addAccount(
    previousMonth,
    "203.0.113.195",
    "Firefox/129.0",
    null,
    "Another User",
  );
  const independent = await addAccount(
    3800,
    "203.0.113.195",
    "Firefox/129.0",
    null,
    "Third User",
  );
  const wallet = crypto.randomUUID();
  await pg.query("INSERT INTO credit_wallets (id, user_id) VALUES ($1, $2)", [
    wallet,
    buyer.id,
  ]);
  await pg.query("INSERT INTO credit_packs (wallet_id, type) VALUES ($1, $2)", [
    wallet,
    CreditPackType.PERMANENT,
  ]);

  expect(
    (await resolveRelatedFreePool(next.member, logger, afterSignup(1900)))
      ?.anchor,
  ).toBe(old.member);
  expect(
    (await resolveRelatedFreePool(old.member, logger, afterSignup(1900)))
      ?.anchor,
  ).toBe(old.member);
  expect(
    (await resolveRelatedFreePool(unrelated.member, logger, afterSignup(4000)))
      ?.anchor,
  ).toBe(unrelated.member);
  expect(
    (
      await resolveRelatedFreePool(
        independent.member,
        logger,
        afterSignup(4000),
      )
    )?.anchor,
  ).toBe(independent.member);
  expect(
    (await resolveRelatedFreePool(reassigned.member, logger, afterSignup(4000)))
      ?.anchor,
  ).toBe(reassigned.member);
});

it("counts the same IPv6 /64 across months and ignores malformed historical addresses", async () => {
  const { resolveRelatedFreePool } = await import("./related-pool");
  const previousMonth = -60 * 24 * 60 * 60;
  const old = await addAccount(
    previousMonth,
    "2001:db8:5::1",
    "Firefox/129.0",
    null,
    "IPv6 User",
  );
  await addAccount(previousMonth, "invalid", "Firefox/129.0");
  const next = await addAccount(
    10,
    "2001:0db8:0005:0000::1234",
    "Firefox/129.0",
    null,
    "IPv6 User",
  );
  expect(
    (await resolveRelatedFreePool(next.member, logger, afterSignup(1900)))
      ?.anchor,
  ).toBe(old.member);
});

it("moves existing catch-all members into the shared mail pool across IPs and TLDs", async () => {
  const { lockCurrentRelatedFreePool, resolveRelatedFreePool } =
    await import("./related-pool");
  const { db: appDb } = await import("next-vibe/database");
  const first = await addAccount(
    0,
    "203.0.113.144",
    "Firefox/129.0",
    "case@forward-a.biz.id",
  );
  const second = await addAccount(
    10,
    "198.51.100.146",
    "Chrome/143.0",
    "other@forward-b.my.id",
  );
  const existing = await resolveRelatedFreePool(
    first.member,
    logger,
    afterSignup(1900),
  );
  expect(existing?.anchor).toBe(first.member);
  if (!existing) {
    return;
  }
  forwarding.set("forward-a.biz.id", "mx-fwd:cloudflare");
  forwarding.set("forward-b.my.id", "mx-fwd:cloudflare");
  try {
    const after = await resolveRelatedFreePool(
      first.member,
      logger,
      afterSignup(1900),
    );
    const rotating = await resolveRelatedFreePool(
      second.member,
      logger,
      afterSignup(1900),
    );
    expect(after?.anchor).toBe("mx-fwd:cloudflare");
    expect(rotating?.anchor).toBe(after?.anchor);
    const reservedBeforeMove = await appDb.transaction((tx) =>
      lockCurrentRelatedFreePool(tx, existing),
    );
    expect(reservedBeforeMove.anchor).toBe("mx-fwd:cloudflare");
  } finally {
    forwarding.clear();
  }
});

it("reconciles one Gmail inbox across existing ASN pools without moving other VPN users", async () => {
  const { resolveRelatedFreePool } = await import("./related-pool");
  const firstEmail = "fixture.test+first@gmail.com";
  const secondEmail = "fixturetest+second@googlemail.com";
  const first = await addAccount(
    0,
    "203.0.113.201",
    "Firefox/129.0",
    firstEmail,
  );
  const second = await addAccount(
    10,
    "198.51.100.146",
    "Chrome/143.0",
    secondEmail,
  );
  const other = await addAccount(
    20,
    "203.0.113.202",
    "Chrome/143.0",
    "unrelated@gmail.com",
  );
  aliases.set(firstEmail, [{ id: second.id, createdAt: afterSignup(10) }]);
  aliases.set(secondEmail, [{ id: first.id, createdAt: afterSignup(0) }]);
  const period = "2026-12";
  await pg.query(
    "INSERT INTO free_pool_claims (kind, period, pool_key, subnet, granted) VALUES ('related',$1,$2,'asn:64496',true), ('related',$1,$3,'asn:64497',true), ('related',$1,$4,'asn:64496',true)",
    [period, first.member, second.member, other.member],
  );
  try {
    const pool = await resolveRelatedFreePool(
      second.member,
      logger,
      afterSignup(1900),
    );
    expect(pool?.anchor).toBe(`inbox:${first.member}`);
    expect(
      (await resolveRelatedFreePool(first.member, logger, afterSignup(1900)))
        ?.anchor,
    ).toBe(pool?.anchor);
    expect(
      (await resolveRelatedFreePool(other.member, logger, afterSignup(1900)))
        ?.anchor,
    ).toBe("asn:64496");
  } finally {
    aliases.clear();
  }
});

/** Resolve everyone in this order and return their pools. */
async function pools(
  group: { member: string }[],
  now: Date,
): Promise<(string | undefined)[]> {
  const { resolveRelatedFreePool } = await import("./related-pool");
  const anchors: (string | undefined)[] = [];
  for (const { member } of group) {
    anchors.push((await resolveRelatedFreePool(member, logger, now))?.anchor);
  }
  return anchors;
}

const january = new Date(2027, 0, 1, 0, 0, 0);
const february = new Date(2027, 1, 1, 0, 0, 0);

async function pay(id: string): Promise<void> {
  const { CreditPackType } = await import("../enum");
  const wallet = crypto.randomUUID();
  await pg.query("INSERT INTO credit_wallets (id, user_id) VALUES ($1, $2)", [
    wallet,
    id,
  ]);
  await pg.query("INSERT INTO credit_packs (wallet_id, type) VALUES ($1, $2)", [
    wallet,
    CreditPackType.PERMANENT,
  ]);
}

it("keeps accounts of one network and browser together after every refill", async () => {
  const day = 5 * 24 * 3600;
  const pair = [
    await addAccount(day, "100.200.60.10", "Firefox/140.0"),
    await addAccount(day + 60, "100.200.60.11", "Firefox/140.0"),
  ];
  const [first] = pair;
  const anchor = first?.member;
  expect(await pools(pair, afterSignup(day + 120))).toEqual([anchor, anchor]);
  // The later account reads first, and right at the change of the month.
  expect(await pools(pair.toReversed(), january)).toEqual([anchor, anchor]);
  expect(await pools(pair, february)).toEqual([anchor, anchor]);
});

it("finds the group again after a month nobody used it", async () => {
  const day = 6 * 24 * 3600;
  const pair = [
    await addAccount(day, "100.200.61.10", "Firefox/140.0"),
    await addAccount(day + 60, "100.200.61.11", "Firefox/140.0"),
  ];
  const [anchor] = await pools(pair, afterSignup(day + 120));
  expect(await pools(pair, new Date(2027, 3, 9))).toEqual([anchor, anchor]);
});

it("leaves payers out of the group without giving the rest their key", async () => {
  const day = 7 * 24 * 3600;
  const group = [
    await addAccount(day, "100.200.62.10", "Firefox/140.0"),
    await addAccount(day + 30, "100.200.62.11", "Firefox/140.0"),
    await addAccount(day + 60, "100.200.62.12", "Firefox/140.0"),
  ];
  await pools(group, afterSignup(day + 120));
  const [payer, second] = group;
  await pay(payer?.id ?? "");
  expect(await pools(group, january)).toEqual([
    payer?.member,
    second?.member,
    second?.member,
  ]);
});

it("brings the personal link back but never a shared network", async () => {
  const day = 8 * 24 * 3600;
  const pair = [
    await addAccount(day, "100.200.63.10", "Firefox/140.0"),
    await addAccount(day + 60, "100.200.63.11", "Firefox/140.0"),
  ];
  const [stranger] = [await addAccount(day, "100.200.64.10", "Chrome/143.0")];
  const [anchor] = await pools(pair, afterSignup(day + 120));
  // Both signed in through one VPN for the rest of December, like a stranger.
  await pg.query(
    `INSERT INTO free_pool_claims (kind, period, pool_key, subnet, granted)
     SELECT 'related', '2026-12', key, 'asn:64500', true FROM unnest($1::text[]) key
     ON CONFLICT (kind, period, pool_key) DO UPDATE SET subnet = excluded.subnet`,
    [[...pair.map(({ member }) => member), stranger.member]],
  );
  expect(await pools([stranger, ...pair], january)).toEqual([
    stranger.member,
    anchor,
    anchor,
  ]);
});

it("fills pools of eight on one connection and never splits a larger one", async () => {
  const day = 9 * 24 * 3600;
  const group = [];
  for (let i = 0; i < 20; i++) {
    group.push(
      await addAccount(
        day + i * 3600,
        "100.200.65.10",
        `Firefox/${String(100 + i)}.0`,
        null,
        `Person ${String(i)}`,
      ),
    );
  }
  const sizes = (anchors: (string | undefined)[]): number[] =>
    [...Map.groupBy(anchors, (key) => key).values()]
      .map((pool) => pool.length)
      .toSorted((a, b) => b - a);
  const now = afterSignup(day + 21 * 3600);
  const december = await pools(group, now);
  expect(sizes(december)).toEqual([8, 8, 4]);
  // The first person again, with the same browser: back into the full pool.
  const again = await addAccount(
    day + 21 * 3600,
    "100.200.65.10",
    "Firefox/100.0",
    null,
    "Person 0",
  );
  expect(await pools([again], now)).toEqual([december[0]]);
  expect(sizes(await pools([...group.toReversed(), again], january))).toEqual([
    9, 8, 4,
  ]);
});

it("carries pools from before links were remembered separately", async () => {
  const day = 10 * 24 * 3600 + 3600;
  const pair = [
    await addAccount(day, "100.200.66.10", "Firefox/140.0"),
    await addAccount(day + 60, "100.200.66.11", "Firefox/140.0"),
  ];
  const [anchor] = await pools(pair, afterSignup(day + 120));
  await pg.query(
    "DELETE FROM free_pool_claims WHERE kind = 'personal' AND pool_key = ANY($1)",
    [pair.map(({ member }) => member)],
  );
  expect(await pools(pair, january)).toEqual([anchor, anchor]);
});
