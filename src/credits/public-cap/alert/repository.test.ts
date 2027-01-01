import { readTestMigration } from "next-vibe/tooling/testing/testing-suite/test-database";

import { render } from "@react-email/render";
import { PGlite } from "@electric-sql/pglite";
import {
  afterAll,
  beforeAll,
  beforeEach,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { cliEnv } from "next-vibe/platforms/cli/env";

import type {
  PlatformMailInput,
  PlatformMailResult,
} from "@/messenger/system-mailbox/platform-send";

import { contactClientRepository } from "@/contact/repository-client";

import { CreditTransactionType } from "../../enum";
import { scopedTranslation as capScopedTranslation } from "../i18n";
import * as environment from "./environment";
import { scopedTranslation } from "./i18n";

const pg = new PGlite();
const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const { t: capT } = capScopedTranslation.scopedT(defaultLocale);
const send = mock(
  async (_mail: PlatformMailInput): Promise<PlatformMailResult> => ({
    ok: true,
    detail: "sent",
    messageId: "<first@test>",
  }),
);
void mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
void mock.module("@/messenger/system-mailbox/platform-send", () => ({
  PLATFORM_SENDER: "hi@unbottled.ai",
  isProductionMailer: () => true,
  sendViaPlatformMailer: send,
}));

let PublicCapAlertRepository: (typeof import("./repository"))["PublicCapAlertRepository"];
let PublicCapRepository: (typeof import("../repository"))["PublicCapRepository"];
let tasks: (typeof import("./task"))["tasks"];
spyOn(contactClientRepository, "getSupportEmail").mockReturnValue(
  "hi@unbottled.ai",
);
const enabled = spyOn(environment, "isTheaQuotaAlertEnabled");
const now = new Date("2026-12-02T18:25:00.000Z");
const nextDay = new Date("2026-12-03T00:05:00.000Z");

beforeAll(async () => {
  const initialAlertStateSql = await readTestMigration(
    "20261202223509_public_cap_alert_state",
  );
  const migrateAlertStateSql = await readTestMigration(
    "20261213210524_large_tenebrous",
  );

  const settingsMigrationSql = await readTestMigration(
    "20261216131604_black_starhawk",
  );
  const alertCasesSql = [
    await readTestMigration("20261231233722_alert_cases"),
    `ALTER TABLE alert_case_events ADD COLUMN note text;`,
  ].join("\n");
  ({ PublicCapAlertRepository } = await import("./repository"));
  ({ PublicCapRepository } = await import("../repository"));
  ({ tasks } = await import("./task"));
  await pg.exec(`
  CREATE TABLE public_free_tier_daily_cap (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    cap_amount numeric(16, 6) NOT NULL,
    spend_today numeric(16, 6) NOT NULL,
    per_lead_cap numeric(16, 6) NOT NULL DEFAULT 70,
    per_ip_cap numeric(16, 6) NOT NULL DEFAULT 130,
    last_reset_at timestamp NOT NULL,
    created_at timestamp NOT NULL DEFAULT now(),
    updated_at timestamp NOT NULL DEFAULT now()
  );
  ${settingsMigrationSql}
  ${initialAlertStateSql}
  INSERT INTO public_cap_alert_state (threshold, utc_day) VALUES (80, '2026-12-01');
  ${migrateAlertStateSql}
  ${alertCasesSql}
  CREATE TABLE credit_transactions (
    amount numeric, created_at timestamp, metadata jsonb, model_id text,
    wallet_id uuid, message_id uuid, feature text,
    type text DEFAULT '${CreditTransactionType.USAGE}'
  );
  CREATE TABLE leads (
    id uuid PRIMARY KEY,
    geo_country text,
    source text,
    continues_lead_id uuid,
    converted_user_id uuid,
    signed_up_at timestamp
  );
  CREATE TABLE credit_wallets (id uuid PRIMARY KEY, user_id uuid, lead_id uuid);
  CREATE TABLE credit_packs (wallet_id uuid, type text);
  CREATE TABLE payment_transactions (user_id uuid, status text, amount numeric);
  CREATE TABLE user_lead_links (lead_id uuid, user_id uuid, linked_at timestamp);
  CREATE TABLE chat_threads (id uuid PRIMARY KEY, lead_id uuid, user_id uuid);
  CREATE TABLE chat_messages (thread_id uuid, role text, created_at timestamp);
  CREATE TABLE public_cap_spenders (
    day text NOT NULL,
    kind text NOT NULL,
    key text NOT NULL,
    spend numeric(16, 6) NOT NULL DEFAULT 0,
    updated_at timestamp NOT NULL DEFAULT now(),
    PRIMARY KEY (day, kind, key)
  );
  CREATE TABLE public_cap_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    kind text NOT NULL,
    lead_id text,
    ip_hash text,
    model text,
    cost numeric(16, 6) NOT NULL DEFAULT 0,
    spend_today numeric(16, 6) NOT NULL DEFAULT 0,
    cap_amount numeric(16, 6) NOT NULL DEFAULT 0,
    hits integer NOT NULL DEFAULT 1,
    created_at timestamp NOT NULL DEFAULT now()
  );
`);
});

beforeEach(async () => {
  enabled.mockReturnValue(true);
  send.mockClear();
  await pg.exec(`
    TRUNCATE alert_cases, alert_case_events, public_free_tier_daily_cap, public_cap_alert_state, public_cap_hourly_alert_state,
      credit_transactions, public_cap_spenders, public_cap_events, leads,
      user_lead_links, chat_threads, chat_messages, credit_wallets,
      credit_packs, payment_transactions;
    INSERT INTO public_free_tier_daily_cap (cap_amount, spend_today, last_reset_at)
      VALUES (5000, 0, '2026-12-02 00:01');
    UPDATE public_free_tier_daily_cap SET pacing = pacing || '{"rule":"hours"}';
  `);
});

afterAll(async () => {
  enabled.mockRestore();
  await pg.close();
});

async function spend(credits: number, resetAt = "2026-12-02 00:01") {
  await pg.query(
    "UPDATE public_free_tier_daily_cap SET spend_today = $1, last_reset_at = $2",
    [credits, resetAt],
  );
}

async function setCap(capAmount: number) {
  await pg.query("UPDATE public_free_tier_daily_cap SET cap_amount = $1", [
    capAmount,
  ]);
}

it("runs every five minutes and skips sends outside Thea", async () => {
  expect(tasks[0]).toMatchObject({
    type: "cron",
    id: "free-tier-quota-alert",
    name: "quotaAlertTitle",
    schedule: "3/5 * * * *",
    enabled: false,
  });
  enabled.mockReturnValue(false);
  await spend(5001);
  expect(await PublicCapAlertRepository.check(logger, t, now)).toMatchObject({
    success: true,
    data: { alertsSent: 0 },
  });
  expect(send).toHaveBeenCalledTimes(0);
});

it("claims one hourly alert under concurrent checks, digests new hours after the interval, and starts fresh at midnight", async () => {
  await spend(800);
  await pg.exec(`
    INSERT INTO public_cap_events (kind, hits, created_at) VALUES
      ('stage-slot-full', 1, '2026-12-02 18:07:21'),
      ('slot-full', 2, '2026-12-02 18:15:00'),
      ('slot-full', 3, '2026-12-02 18:21:00'),
      ('stage-slot-full', 1, '2026-12-02 19:11:00'),
      ('slot-full', 9, '2026-12-02 19:20:00'),
      ('slot-full', 1, '2026-12-03 00:01:00');
    INSERT INTO public_cap_events (kind, lead_id, created_at) VALUES
      ('slot-step-full', '00000000-0000-0000-0000-000000000001', '2026-12-01 17:05'),
      ('slot-step-full', '00000000-0000-0000-0000-000000000001', '2026-12-01 17:06'),
      ('slot-full', '00000000-0000-0000-0000-000000000002', '2026-12-01 17:10'),
      ('stage-slot-full', '00000000-0000-0000-0000-000000000003', '2026-12-01 17:15');
    INSERT INTO user_lead_links VALUES (
      '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000004',
      '2026-12-01 17:20'
    );
    INSERT INTO chat_threads (id, user_id) VALUES
      ('00000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000004');
    INSERT INTO chat_messages VALUES
      ('00000000-0000-0000-0000-000000000005', 'user', '2026-12-01 17:21')
  `);
  const check = (at: Date) => PublicCapAlertRepository.check(logger, t, at);
  await Promise.all([check(now), check(now)]);
  expect(send).toHaveBeenCalledTimes(1);
  const first = send.mock.calls[0]?.[0];
  expect(first?.subject).toBe(
    "[unbottled] The hourly free allowance ran out · 16%",
  );
  expect(first?.text).toContain("Delayed attempts: 5");
  expect(first?.text).toContain("Free allowance used · 800 / 5,000");
  expect(first?.text).toContain(
    "No chat activity recorded within 24 hours: 1 / 2",
  );
  expect(first?.text).not.toContain("7:00 PM");
  if (!first?.jsx) {
    return expect.unreachable("Expected an hourly alert body");
  }
  const html = await render(first.jsx);
  expect(html).toContain("Delayed attempts by hour");
  expect(html).toContain('title="6:00 PM · 5"');

  await check(new Date("2026-12-02T21:24:59.000Z"));
  expect(send).toHaveBeenCalledTimes(1);
  const digestAt = new Date("2026-12-02T21:25:00.000Z");
  await Promise.all([check(digestAt), check(digestAt)]);
  expect(send).toHaveBeenCalledTimes(2);
  expect(send.mock.calls[1]?.[0].text).toContain(
    "Peak demand at 7:00 PM, with 9 delayed attempts.",
  );
  await check(new Date("2026-12-02T23:59:00.000Z"));
  expect(send).toHaveBeenCalledTimes(2);

  await spend(20, "2026-12-03 00:01");
  await Promise.all([check(nextDay), check(nextDay)]);
  expect(send).toHaveBeenCalledTimes(3);
  expect(send.mock.calls[2]?.[0].text).toContain("Delayed attempts: 1");
  expect(send.mock.calls[2]?.[0].text).not.toContain("6:00 PM");
});

it("lists release-step waits and reopen waits apart from refusals of a full hour", async () => {
  await spend(800);
  await pg.exec(`
    INSERT INTO public_cap_events (kind, hits, created_at) VALUES
      ('slot-reopen-wait', 4, '2026-12-02 17:00:39'),
      ('slot-step-full', 3, '2026-12-02 17:08:10'),
      ('slot-step-full', 2, '2026-12-02 17:09:50'),
      ('slot-step-full', 5, '2026-12-02 17:19:05'),
      ('slot-reopen-wait', 14, '2026-12-02 18:01:00'),
      ('stage-slot-full', 1, '2026-12-02 17:57:30'),
      ('slot-full', 6, '2026-12-02 17:58:00')
  `);
  await PublicCapAlertRepository.check(logger, t, now);
  const alert = send.mock.calls[0]?.[0];
  expect(alert?.subject).toBe(
    "[unbottled] Free requests slowed as access resumed · 16%",
  );
  expect(alert?.text).toContain("Delayed attempts: 14");
  expect(alert?.text).toContain(
    "Peak demand at 5:00 PM, with 20 delayed attempts.",
  );
  expect(alert?.text).not.toMatch(/slot|step|reopen/i);
});

it("sends a release-step alert when no hourly allowance was exhausted", async () => {
  await spend(800);
  await pg.exec(`
    INSERT INTO public_cap_events (kind, hits, created_at)
    VALUES ('slot-step-full', 3, '2026-12-02 18:08:10'),
      ('newcomers-first', 2, '2026-12-02 18:08:20')
  `);

  await PublicCapAlertRepository.check(logger, t, now);

  expect(send).toHaveBeenCalledTimes(1);
  const alert = send.mock.calls[0]?.[0];
  expect(alert?.subject).toBe("[unbottled] Free requests briefly waited · 16%");
  expect(alert?.text).toContain("Delayed attempts: 5");
  expect(alert?.text).toContain("Wait offered: Up to 5 min");
  expect(alert?.text).not.toMatch(/slot|step|reopen/i);
});

it("preserves settings on a cap-only update and rejects invalid stage patches atomically", async () => {
  const hourlyWeights = [25, ...Array.from({ length: 23 }, () => 1)];
  const first = await PublicCapRepository.updateCap(undefined, logger, capT, {
    hourlyWeights,
    promptPercent: 15,
    guestDailyLimit: 7,
    taperStartPercent: 60,
  });
  expect(first.success).toBe(true);
  expect(
    (await PublicCapRepository.updateCap(6000, logger, capT)).success,
  ).toBe(true);
  const invalid = await PublicCapRepository.updateCap(7000, logger, capT, {
    slotFullPercent: 30,
  });
  expect(invalid).toMatchObject({
    success: false,
    message: capT("settings.stageError"),
  });
  const result = await pg.query(
    "SELECT cap_amount, pacing FROM public_free_tier_daily_cap",
  );
  expect(result.rows[0]).toMatchObject({
    cap_amount: "6000.000000",
    pacing: {
      hourlyWeights,
      promptPercent: 15,
      guestDailyLimit: 7,
      taperStartPercent: 60,
    },
  });
});

const at = new Date("2026-12-02T18:30:00.000Z");

/** 400 credits an hour since 15:00, and 10 new people answered each hour. */
async function busyDay(): Promise<void> {
  await pg.exec(`
    UPDATE public_free_tier_daily_cap SET pacing = pacing || '{"rule":"plan"}';
    INSERT INTO public_cap_spenders (day, kind, key, spend) VALUES
      ('2026-12-02', 'hour', '15', 400), ('2026-12-02', 'hour', '16', 400),
      ('2026-12-02', 'hour', '17', 400), ('2026-12-02', 'hour', '18', 200);
    INSERT INTO public_cap_events (kind, lead_id, created_at)
      SELECT 'new-person', 'lead-' || n, '2026-12-02 15:31'::timestamp + n * interval '5 minutes'
      FROM generate_series(1, 30) n;
    INSERT INTO credit_transactions (amount, created_at, metadata, model_id) VALUES
      (-400, '2026-12-02 07:00', '{"publicCapUserId":"user-1","freeCreditsUsed":400,"upstreamCostUsd":2}', 'model-a'),
      (-100, '2026-12-01 07:00', '{"publicCapUserId":"user-1","freeCreditsUsed":100}', 'model-a');
  `);
}

const facts = (): Promise<{ rows: { state: string; events: string[] }[] }> =>
  pg.query(`
    SELECT state, (SELECT array_agg(event ORDER BY at) FROM alert_case_events WHERE case_id = c.id) AS events
    FROM alert_cases c ORDER BY opened_at
  `);

it("says when the credits end, for how many people, and with which command they last", async () => {
  await busyDay();
  // 400 an hour with 3,000 left lasts until midnight. With 1,050 left the rule
  // slows use down in time, with 790 left it cannot: the end is at 20:28.
  for (const spent of [2000, 3950]) {
    await spend(spent);
    await PublicCapAlertRepository.check(logger, t, at);
  }
  expect(send).toHaveBeenCalledTimes(0);

  await spend(4210);
  await Promise.all([
    PublicCapAlertRepository.check(logger, t, at),
    PublicCapAlertRepository.check(logger, t, at),
  ]);
  await PublicCapAlertRepository.check(logger, t, at);
  expect(send).toHaveBeenCalledTimes(1);
  const mail = send.mock.calls[0]?.[0];
  expect(mail).toMatchObject({
    to: "hi@unbottled.ai",
    ccEmail: "thea@unbottled.ai",
    subject:
      "[unbottled] Free credits run out about 8:28 PM UTC, about 35 new people would get no answer",
  });
  // 4,210 used and 5.5 hours at 400 make 6,410.
  expect(mail?.text).toContain("credits_public-cap_POST --capAmount=6500");
  expect(mail?.text).toContain("credits_public-cap_POST --capAmount=5000");
  expect(mail?.text).toContain("Each person uses more than yesterday");
});

it("shows buyers' free credits beside the pool, and never raises both above the ceiling", async () => {
  const buyer = "3f0c5b0e-8f5e-4f0a-9a53-6a4a3f6f0b11";
  await busyDay();
  await pg.query(
    "INSERT INTO payment_transactions VALUES ($1, 'enums.paymentStatus.succeeded', 8)",
    [buyer],
  );
  await pg.exec(`
    INSERT INTO public_cap_spenders (day, kind, key, spend) VALUES
      ('2026-12-02', 'buyers', '00', 2000), ('2026-12-02', 'buyers', '09', 1200);
    INSERT INTO credit_transactions (amount, created_at, metadata, model_id) VALUES
      (-3200, '2026-12-02 07:00', '{"publicCapUserId":"${buyer}","freeCreditsUsed":3200}', 'model-b'),
      (-50, '2026-12-01 07:00', '{"publicCapUserId":"${buyer}","freeCreditsUsed":50}', 'model-b');
  `);
  // 3,200 of buyers leave 14,800 of 15,000, and 14,300 are spent.
  await setCap(15000);
  await spend(14300);
  await PublicCapAlertRepository.check(logger, t, at);
  const mail = send.mock.calls[0]?.[0];
  expect(mail?.text).toContain("14,300 of 14,800 free credits");
  expect(mail?.text).toContain("17,500 of at most 18,000");
  expect(mail?.text).toContain("3,200");
  // No higher amount helps: the ceiling is reached with the buyers.
  expect(mail?.text).not.toContain("--capAmount=");
  // What people without a plan used is not blamed on the buyers.
  expect(mail?.text).not.toContain("model-b");
});

it("writes again only when it gets worse, when a raised amount runs out as well, and at the end", async () => {
  await busyDay();
  const later = (minutes: number): Date =>
    new Date(at.getTime() + minutes * 60_000);
  await spend(4210);
  await PublicCapAlertRepository.check(logger, t, at);
  await PublicCapAlertRepository.check(logger, t, later(5));
  expect(send).toHaveBeenCalledTimes(1);

  await PublicCapAlertRepository.check(logger, t, later(10), {
    poolRefusing: true,
  });
  await PublicCapAlertRepository.check(logger, t, later(15), {
    poolRefusing: true,
  });
  expect(send).toHaveBeenCalledTimes(2);
  expect(send.mock.calls[1]?.[0]).toMatchObject({
    subject: expect.stringContaining("Free credits are used up"),
    reply: { messageId: "<first@test>", references: ["<first@test>"] },
  });

  // Enough again: the end is told once it held for an hour.
  await setCap(18000);
  await PublicCapAlertRepository.check(logger, t, later(20));
  expect(send).toHaveBeenCalledTimes(2);
  await PublicCapAlertRepository.check(logger, t, later(80));
  await PublicCapAlertRepository.check(logger, t, later(85));
  expect(send).toHaveBeenCalledTimes(3);
  expect(send.mock.calls[2]?.[0].subject).toContain("Solved:");
  expect((await facts()).rows).toEqual([
    {
      state: "enums.state.solved",
      events: ["enums.event.opened", "enums.event.worse", "enums.event.solved"],
    },
  ]);
});

it("closes the case of the day before when the credits start again", async () => {
  await busyDay();
  await spend(5000);
  await PublicCapAlertRepository.check(logger, t, at);
  await spend(0, "2026-12-03 00:00:01");
  await PublicCapAlertRepository.check(logger, t, nextDay);
  await PublicCapAlertRepository.check(logger, t, nextDay);
  expect(send).toHaveBeenCalledTimes(2);
  expect(send.mock.calls[1]?.[0].subject).toContain("Solved:");
});

it("never sends a mail twice that may have gone out", async () => {
  await busyDay();
  await spend(4210);
  const log = spyOn(logger, "error").mockImplementation(() => undefined);
  try {
    send.mockResolvedValueOnce({ ok: false, detail: "connection lost" });
    await PublicCapAlertRepository.check(logger, t, at);
    await PublicCapAlertRepository.check(logger, t, at);
    expect(send).toHaveBeenCalledTimes(1);
  } finally {
    log.mockRestore();
  }
});

it("writes in the locale of the operator", async () => {
  const priorLocale = cliEnv.VIBE_CLI_LOCALE;
  cliEnv.VIBE_CLI_LOCALE = "de-DE";
  try {
    await busyDay();
    await spend(4210);
    await PublicCapAlertRepository.check(logger, t, at);
    expect(send.mock.calls[0]?.[0].subject).toContain(
      "Gratis-Credits reichen bis etwa 21:28",
    );
  } finally {
    cliEnv.VIBE_CLI_LOCALE = priorLocale;
  }
});
