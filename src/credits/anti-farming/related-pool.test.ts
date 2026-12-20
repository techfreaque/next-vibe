import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

const pg = new PGlite();
const db = drizzle(pg);
void mock.module("next-vibe/database", () => ({ db }));
void mock.module("@/leads/geo/asn/lookup", () => ({
  hostingIdentityLookup: (): Promise<() => null> =>
    Promise.resolve((): null => null),
}));
void mock.module("@/user/public/signup/disposable-mx", () => ({
  mailNetworkKey: (): Promise<null> => Promise.resolve(null),
}));
void mock.module("@/user/public/signup/email-guard", () => ({
  findAliasAccounts: (): Promise<[]> => Promise.resolve([]),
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
    CREATE TABLE free_pool_claims (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      kind text NOT NULL, period text NOT NULL, pool_key text NOT NULL,
      subnet text NOT NULL, granted boolean NOT NULL,
      created_at timestamp NOT NULL DEFAULT now(),
      UNIQUE (kind, period, pool_key)
    );
  `);
  await pg.exec(
    (await Bun.file("drizzle/20261220002617_public_onslaught.sql").text()) +
      (await Bun.file("drizzle/20261220023421_powerful_magdalene.sql").text()),
  );
});

afterAll(async () => {
  await pg.close();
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
): Promise<{ id: string; member: string }> {
  const id = crypto.randomUUID();
  await pg.query("INSERT INTO users (id, created_at) VALUES ($1, $2)", [
    id,
    afterSignup(seconds).toISOString(),
  ]);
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
