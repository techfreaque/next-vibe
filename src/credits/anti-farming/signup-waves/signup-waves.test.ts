import { createTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock, spyOn } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CreditTransactionType } from "@/credits/enum";
import { PaymentStatus } from "@/payment/enum";

import { EmailSendingRepository } from "@/messenger/providers/email/smtp-client/email-sending/repository";
import * as emailGuard from "@/user/public/signup/email-guard";

import type { SignupWavesResponse } from "./definition";
import { scopedTranslation } from "./i18n";

let pg: PGlite;
void mock.module("@/leads/geo/asn/lookup", () => ({
  hostingAsnForIp: (): Promise<null> => Promise.resolve(null),
  hostingIdentityLookup: (): Promise<() => null> =>
    Promise.resolve((): null => null),
}));
void mock.module("@/user/public/signup/disposable-mx", () => ({
  mailNetworkKey: (): Promise<null> => Promise.resolve(null),
  forwardingMailNetworkKey: (): Promise<null> => Promise.resolve(null),
}));
const realEmailGuard = { ...emailGuard };
void mock.module("@/user/public/signup/email-guard", () => ({
  ...realEmailGuard,
  findAliasAccounts: (): Promise<[]> => Promise.resolve([]),
}));

const logger = createEndpointLogger(false, defaultLocale);
const sendEmail = spyOn(EmailSendingRepository, "sendEmail");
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
  unopened = false,
): Promise<void> {
  await pg.query("INSERT INTO users (id, created_at, email, password, private_name, public_name, locale, email_verified) VALUES ($1, $2, $3, 'x', '', 'Fixture', 'en-GLOBAL', true)", [
    id(n),
    time,
    "member@seed-" + String(n) + ".invalid",
  ]);
  await pg.query(
    "INSERT INTO leads (id, created_at, user_agent, ip_address, metadata) VALUES ($1, $2, $3, $4, $5)",
    [
      id(n + 5000),
      time,
      ua,
      ip,
      JSON.stringify(unopened ? { signupBeforeAppAt: time } : {}),
    ],
  );
  await pg.query("INSERT INTO user_lead_links (user_id, lead_id, link_reason, created_at) VALUES ($1, $2, 'signup', $3)", [
    id(n),
    id(n + 5000),
    time,
  ]);
  await pg.query("INSERT INTO credit_wallets (id, user_id, lead_id) VALUES ($1, NULL, $2)", [
    id(n + 5000),
    id(n + 5000),
  ]);
}

const use = async (n: number, time: string): Promise<void> => {
  await pg.query(
    `INSERT INTO credit_transactions (wallet_id, type, created_at, amount, balance_after) VALUES ($1, $2, $3, -1, 0)`,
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
  pg = await createTestDatabase();
  void mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
  sendEmail.mockResolvedValue(
    success({
      result: {
        messageId: "<wave@example.com>",
        accountId: "",
        accountName: "Fixture",
        accepted: [],
        rejected: [],
        response: "250 Ok",
      },
    }),
  );
  await pg.exec(`
    -- The fixtures below only vary the attributes used by these queries.
    ALTER TABLE leads ALTER COLUMN business_name SET DEFAULT '';
    ALTER TABLE leads ALTER COLUMN country SET DEFAULT 'US';
    ALTER TABLE leads ALTER COLUMN language SET DEFAULT 'en';
    ALTER TABLE leads ALTER COLUMN source SET DEFAULT 'enums.leadSource.website';
  `);
  for (let i = 0; i < 12; i++) {
    await signUp(1 + i, `2026-11-08 ${10 + i}:00:00`, chrome(160), "8.8.4.4");
  }
  // Sixteen accounts of one wave, each from another network.
  for (let i = 0; i < 16; i++) {
    // Browsers and networks differ: only our app never ran.
    await signUp(
      100 + i,
      at(i * 3),
      chrome(130 + i),
      `100.200.${20 + i}.10`,
      true,
    );
  }
  await pg.query("INSERT INTO payment_transactions (user_id, status, amount, currency) VALUES ($1, $2, 1, 'USD')", [
    id(100),
    PaymentStatus.REFUNDED,
  ]);
  await use(101, "2026-11-10 12:30:00");
  await pg.query("INSERT INTO chat_threads (user_id, created_at, title, root_folder_id) VALUES ($1, $2, 'Fixture', 'private')", [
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
  sendEmail.mockRestore();
  await pg.close();
});

const address = (n: number): string => `member@seed-${n}.invalid`;

it("knows a wave account at signup, before the job ran", async () => {
  const { signedUpInWave } = await import("./members");
  const inWave = async (n: number): Promise<boolean> =>
    await signedUpInWave(id(n), logger);
  expect(await inWave(103)).toBe(true);
  expect(await inWave(110)).toBe(true);
  expect(await inWave(115)).toBe(true);
  // Our app ran for them: people.
  expect(await inWave(12)).toBe(false);
  expect(await inWave(999)).toBe(false);
});

it("pools a wave, lets people leave and can be undone", async () => {
  const { personOf } = await import("../person");
  const preview = await run({ dryRun: true });
  expect(preview.waves).toHaveLength(1);
  const [wave] = preview.waves;
  expect(wave).toMatchObject({
    label: "our app never ran, 2026-11-10",
    accounts: 16,
    inUse: 2,
    alreadyShared: 2,
    toPool: 12,
  });
  const key = wave?.wave ?? "";
  expect(await anchorOf(105)).toBeUndefined();
  expect(await events("signup_wave_pool")).toBe(0);

  // A mail that did not leave is sent by the next run.
  expect(sendEmail).not.toHaveBeenCalled();
  sendEmail.mockResolvedValueOnce(
    fail({ message: t("title"), errorType: ErrorResponseTypes.EMAIL_ERROR }),
  );
  expect((await run({ dryRun: false })).pooled).toBe(12);
  expect(await events("signup_wave_alert")).toBe(0);
  expect(await anchorOf(100)).toBeUndefined();
  expect(await anchorOf(101)).toBeUndefined();
  expect(await anchorOf(102)).toBe("asn:64500");
  expect(await anchorOf(103)).toBe(key);
  expect(await anchorOf(104)).toBe(`user:${id(1)}`);
  expect(await anchorOf(105)).toBe(key);
  expect(await events("signup_wave_pool")).toBe(12);
  // The next run finds them again and changes nothing.
  expect((await run({ dryRun: false })).pooled).toBe(0);
  expect((await run({ dryRun: false })).pooled).toBe(0);
  expect(sendEmail).toHaveBeenCalledTimes(2);
  expect(sendEmail.mock.lastCall?.[0].subject).toBe(
    "14 automated signups: our app never ran, 2026-11-10",
  );
  // No mail they did not ask for, whatever pool they draw from.
  const { waveMemberEmails } = await import("./members");
  const { loadAutomatedMailSuppression } =
    await import("@/messenger/system-mailbox/suppression/automated-mail");
  expect(await waveMemberEmails()).toHaveLength(14);
  expect(
    await loadAutomatedMailSuppression([1, 100, 101, 102, 104, 105].map(address)),
  ).toEqual(new Set([102, 104, 105].map(address)));
  expect(await events("signup_wave_pool")).toBe(12);

  // Half of the call was paid with a pack: only the free half counts.
  await pg.query(
    `INSERT INTO credit_transactions (wallet_id, type, created_at, amount, balance_after, metadata)
     VALUES ($1, $2, $3, -4, 0, $4)`,
    [
      id(5105),
      CreditTransactionType.USAGE,
      "2026-11-10 13:00:00",
      JSON.stringify({
        freeCreditsUsed: 2,
        packCreditsUsed: 2,
        upstreamCostUsd: 0.03,
        fallbackCostUsd: 0.01,
      }),
    ],
  );
  const { signupWaveFacts } = await import("./facts");
  const facts = await signupWaveFacts(key);
  expect(facts).toMatchObject({
    accounts: 14,
    freeCredits: 2,
    signupsThatDay: 16,
    signupsNormalDay: 0,
  });
  expect(facts?.costUsd).toBeCloseTo(0.02);
  expect(await signupWaveFacts("user:1")).toBeNull();

  // Someone on the network of a pooled account keeps a pool of their own.
  await signUp(200, at(17), chrome(160), "100.200.25.10");
  const stranger = await personOf(`user:${id(200)}`, logger, now);
  expect(stranger?.anchor).toBe(`user:${id(200)}`);

  // One day of use keeps an account in, the second day takes it out.
  await use(106, "2026-11-10 13:00:00");
  const pool = async (n: number): Promise<string | undefined> =>
    (await personOf(`user:${id(n)}`, logger, now))?.anchor;
  expect(await pool(106)).toBe(key);
  await use(106, "2026-11-12 13:00:00");
  expect(await pool(106)).toBe(`user:${id(106)}`);
  expect(await waveMemberEmails([address(106)])).toEqual([]);
  // A payment does the same without waiting for the account's next read.
  await pg.query("INSERT INTO payment_transactions (user_id, status, amount, currency) VALUES ($1, $2, 1, 'USD')", [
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
    (await personOf(`user:${id(n)}`, logger, newMonth))?.anchor;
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
  expect((await run({ dryRun: true, undo: key })).undone).toBe(12);
  expect(await anchorOf(105)).toBe(key);
  expect((await run({ dryRun: false, undo: key })).undone).toBe(12);
  expect(await waveMemberEmails()).toEqual([]);
  expect(await anchorOf(105)).toBeUndefined();
  expect(await anchorOf(105, "2026-12")).toBeUndefined();
  expect((await run({ dryRun: false })).waves).toEqual([]);
  expect(await pool(105)).toBe(`user:${id(105)}`);
});
