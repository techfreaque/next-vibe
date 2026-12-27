import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CreditTransactionType } from "@/credits/enum";
import { PaymentStatus } from "@/payment/enum";

import type { SignupWavesResponse } from "./definition";
import { scopedTranslation } from "./i18n";

const pg = new PGlite();
const db = drizzle(pg);
void mock.module("next-vibe/database", () => ({ db }));
void mock.module("@/leads/geo/asn/lookup", () => ({
  hostingAsnForIp: (): Promise<null> => Promise.resolve(null),
  hostingIdentityLookup: (): Promise<() => null> =>
    Promise.resolve((): null => null),
}));
void mock.module("@/user/public/signup/disposable-mx", () => ({
  mailNetworkKey: (): Promise<null> => Promise.resolve(null),
  forwardingMailNetworkKey: (): Promise<null> => Promise.resolve(null),
}));
void mock.module("@/user/public/signup/email-guard", () => ({
  findAliasAccounts: (): Promise<[]> => Promise.resolve([]),
}));

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const now = new Date("2026-11-10T14:00:00Z");
const id = (n: number): string =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const chrome = (major: number): string =>
  `Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/${major}.0.0.0 Safari/537.36`;
const at = (minute: number): string =>
  `2026-11-10 12:${String(minute).padStart(2, "0")}:00`;

async function signUp(
  n: number,
  time: string,
  ua: string,
  ip: string,
): Promise<void> {
  await pg.query("INSERT INTO users (id, created_at) VALUES ($1, $2)", [
    id(n),
    time,
  ]);
  await pg.query(
    "INSERT INTO leads (id, created_at, user_agent, ip_address) VALUES ($1, $2, $3, $4)",
    [id(n + 5000), time, ua, ip],
  );
  await pg.query("INSERT INTO user_lead_links VALUES ($1, $2, 'signup', $3)", [
    id(n),
    id(n + 5000),
    time,
  ]);
  await pg.query("INSERT INTO credit_wallets VALUES ($1, NULL, $2)", [
    id(n + 5000),
    id(n + 5000),
  ]);
}

const use = async (n: number, time: string): Promise<void> => {
  await pg.query(
    `INSERT INTO credit_transactions (wallet_id, type, created_at) VALUES ($1, $2, $3)`,
    [id(n + 5000), CreditTransactionType.USAGE, time],
  );
};
const claim = async (n: number, anchor: string): Promise<void> => {
  await pg.query(
    `INSERT INTO free_pool_claims (kind, period, pool_key, subnet, granted)
     VALUES ('related', '2026-11', $1, $2, true)`,
    [`user:${id(n)}`, anchor],
  );
};
const anchorOf = async (
  n: number,
  period = "2026-11",
): Promise<string | undefined> =>
  (
    await pg.query<{ subnet: string }>(
      "SELECT subnet FROM free_pool_claims WHERE pool_key = $1 AND period = $2",
      [`user:${id(n)}`, period],
    )
  ).rows[0]?.subnet;
const events = async (kind: string): Promise<number> =>
  (
    await pg.query<{ n: number }>(
      "SELECT count(*)::int AS n FROM anti_farming_events WHERE kind = $1",
      [kind],
    )
  ).rows[0]?.n ?? 0;

async function run(
  data: { dryRun: boolean; undo?: string },
  time = now,
): Promise<SignupWavesResponse> {
  const { SignupWavesRepository } = await import("./repository");
  const result = await SignupWavesRepository.run(
    { lookbackDays: 2, ...data },
    logger,
    t,
    time,
  );
  if (!result.success) {
    expect.unreachable(result.message);
  }
  return result.data;
}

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
      last_engagement_at timestamp, is_bot boolean NOT NULL DEFAULT false
    );
    CREATE TABLE lead_lead_links (lead_id_1 uuid, lead_id_2 uuid);
    CREATE TABLE user_lead_links (
      user_id uuid, lead_id uuid, link_reason text NOT NULL, created_at timestamp NOT NULL
    );
    CREATE TABLE credit_wallets (id uuid PRIMARY KEY, user_id uuid, lead_id uuid);
    CREATE TABLE credit_packs (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), wallet_id uuid, type text);
    CREATE TABLE credit_transactions (wallet_id uuid, type text, created_at timestamp);
    CREATE TABLE chat_threads (user_id uuid, created_at timestamp);
    CREATE TABLE payment_transactions (user_id uuid, status text);
    CREATE TABLE anti_farming_events (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), kind text NOT NULL,
      subnet text, email_domain text, created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE free_pool_claims (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      kind text NOT NULL, period text NOT NULL, pool_key text NOT NULL,
      subnet text NOT NULL, granted boolean NOT NULL,
      created_at timestamp NOT NULL DEFAULT now(),
      UNIQUE (kind, period, pool_key)
    );
  `);
  for (let i = 0; i < 12; i++) {
    await signUp(1 + i, `2026-11-08 ${10 + i}:00:00`, chrome(160), "8.8.4.4");
  }
  // Sixteen accounts of one wave, each from another network.
  for (let i = 0; i < 16; i++) {
    await signUp(100 + i, at(i * 3), chrome(141), `100.200.${20 + i}.10`);
  }
  await pg.query("INSERT INTO payment_transactions VALUES ($1, $2)", [
    id(100),
    PaymentStatus.REFUNDED,
  ]);
  await use(101, "2026-11-10 12:30:00");
  await pg.query("INSERT INTO chat_threads VALUES ($1, $2)", [
    id(101),
    "2026-11-11 09:00:00",
  ]);
  await claim(102, "asn:64500");
  await claim(103, `user:${id(103)}`);
  // 104 already shares a pool with someone outside the wave.
  await claim(104, `user:${id(1)}`);
  await claim(1, `user:${id(1)}`);
});

afterAll(async () => {
  await pg.close();
});

it("pools a wave, lets people leave and can be undone", async () => {
  const { resolveRelatedFreePool } = await import("../related-pool");
  const preview = await run({ dryRun: true });
  expect(preview.waves).toHaveLength(1);
  const [wave] = preview.waves;
  expect(wave).toMatchObject({
    label: "Chrome 141, windows, 2026-11-10",
    accounts: 16,
    inUse: 2,
    alreadyShared: 2,
    toPool: 12,
  });
  const key = wave?.wave ?? "";
  expect(await anchorOf(105)).toBeUndefined();
  expect(await events("signup_wave_pool")).toBe(0);

  expect((await run({ dryRun: false })).pooled).toBe(12);
  expect(await anchorOf(100)).toBeUndefined();
  expect(await anchorOf(101)).toBeUndefined();
  expect(await anchorOf(102)).toBe("asn:64500");
  expect(await anchorOf(103)).toBe(key);
  expect(await anchorOf(104)).toBe(`user:${id(1)}`);
  expect(await anchorOf(105)).toBe(key);
  expect(await events("signup_wave_pool")).toBe(12);
  // The next run finds them again and changes nothing.
  expect((await run({ dryRun: false })).pooled).toBe(0);
  expect(await events("signup_wave_pool")).toBe(12);

  // Someone on the network of a pooled account keeps a pool of their own.
  await signUp(200, at(17), chrome(160), "100.200.25.10");
  const stranger = await resolveRelatedFreePool(`user:${id(200)}`, logger, now);
  expect(stranger?.anchor).toBe(`user:${id(200)}`);

  // One day of use keeps an account in, the second day takes it out.
  await use(106, "2026-11-10 13:00:00");
  const pool = async (n: number): Promise<string | undefined> =>
    (await resolveRelatedFreePool(`user:${id(n)}`, logger, now))?.anchor;
  expect(await pool(106)).toBe(key);
  await use(106, "2026-11-12 13:00:00");
  expect(await pool(106)).toBe(`user:${id(106)}`);
  // A payment does the same without waiting for the account's next read.
  await pg.query("INSERT INTO payment_transactions VALUES ($1, $2)", [
    id(107),
    PaymentStatus.SUCCEEDED,
  ]);
  expect((await run({ dryRun: false })).released).toBe(1);
  expect(await anchorOf(107)).toBeUndefined();
  expect((await run({ dryRun: false })).pooled).toBe(0);

  // A new month keeps the wave together from the first read on, before the job
  // ran, and without a new report line. Accounts that left stay out.
  const newMonth = new Date(2026, 11, 1);
  const early = async (n: number): Promise<string | undefined> =>
    (await resolveRelatedFreePool(`user:${id(n)}`, logger, newMonth))?.anchor;
  expect(await early(105)).toBe(key);
  expect(await early(106)).toBe(`user:${id(106)}`);
  expect(await early(107)).toBe(`user:${id(107)}`);
  expect(await early(200)).toBe(`user:${id(200)}`);
  expect(await events("signup_wave_pool")).toBe(12);
  const december = new Date(2026, 11, 1, 0, 7);
  expect((await run({ dryRun: false }, december)).pooled).toBe(9);
  expect(await anchorOf(105, "2026-12")).toBe(key);
  expect(await events("signup_wave_pool")).toBe(12);

  // One step undoes the group, and the rule leaves it alone afterwards.
  expect((await run({ dryRun: true, undo: key })).undone).toBe(10);
  expect(await anchorOf(105)).toBe(key);
  expect((await run({ dryRun: false, undo: key })).undone).toBe(10);
  expect(await anchorOf(105)).toBeUndefined();
  expect(await anchorOf(105, "2026-12")).toBeUndefined();
  expect((await run({ dryRun: false })).waves).toEqual([]);
  expect(await pool(105)).toBe(`user:${id(105)}`);
});
