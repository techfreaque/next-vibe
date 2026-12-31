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
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import { cliEnv } from "next-vibe/platforms/cli/env";

import type { PlatformMailInput } from "@/messenger/system-mailbox/platform-send";
import {
  CREDIT_VALUE_USD,
  FREE_TIER_STANDARD_MARKUP_PERCENTAGE,
} from "@/products/constants";

import { CreditTransactionType } from "../../enum";
import { scopedTranslation as capScopedTranslation } from "../i18n";
import * as environment from "./environment";
import { scopedTranslation } from "./i18n";

const pg = new PGlite();
const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const { t: capT } = capScopedTranslation.scopedT(defaultLocale);
const send = mock(async (_mail: PlatformMailInput) => ({
  ok: true,
  detail: "sent",
}));
void mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
void mock.module("@/messenger/system-mailbox/platform-send", () => ({
  PLATFORM_SENDER: "hi@unbottled.ai",
  sendViaPlatformMailer: send,
}));

let PublicCapAlertRepository: (typeof import("./repository"))["PublicCapAlertRepository"];
let PublicCapRepository: (typeof import("../repository"))["PublicCapRepository"];
let tasks: (typeof import("./task"))["tasks"];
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
    TRUNCATE public_free_tier_daily_cap, public_cap_alert_state, public_cap_hourly_alert_state,
      credit_transactions, public_cap_spenders, public_cap_events, leads,
      user_lead_links, chat_threads, chat_messages, credit_wallets;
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

it("claims exact 80% and 100% once each, including overlapping runners", async () => {
  await spend(3999.999999);
  await PublicCapAlertRepository.check(logger, t, now);
  expect(send).toHaveBeenCalledTimes(0);

  await spend(4000);
  await Promise.all([
    PublicCapAlertRepository.check(logger, t, now),
    PublicCapAlertRepository.check(logger, t, now),
  ]);
  expect(send).toHaveBeenCalledTimes(1);
  expect(send.mock.calls[0]?.[0]).toMatchObject({
    to: "hi@unbottled.ai",
    ccEmail: "thea@unbottled.ai",
    subject: expect.stringContaining("[unbottled] Free allowance 80% used"),
  });

  await spend(4994);
  await PublicCapAlertRepository.check(logger, t, now);
  expect(send).toHaveBeenCalledTimes(1);

  await spend(5000);
  await PublicCapAlertRepository.check(logger, t, now);
  await PublicCapAlertRepository.check(logger, t, now);
  expect(send).toHaveBeenCalledTimes(2);
  expect(send.mock.calls[1]?.[0].text).toContain("Alert threshold: 100%");
  expect(send.mock.calls[1]?.[0].text).toContain(
    "5,000 of 5,000 shared daily credits used (100%)",
  );
  expect(
    (
      await pg.query(
        "SELECT threshold, utc_day::text, cap_amount::float8 AS cap_amount FROM public_cap_alert_state ORDER BY threshold, cap_amount",
      )
    ).rows,
  ).toEqual([
    { threshold: 80, utc_day: "2026-12-02", cap_amount: 5000 },
    { threshold: 100, utc_day: "2026-12-02", cap_amount: 5000 },
  ]);
});

it("fires the 100% alert once per UTC day when the leftover can never serve a request", async () => {
  // Prod 2026-12-14: 21,997.62 of 22,000 spent; spend never reached the cap.
  await setCap(22000);
  await spend(21997.62);
  expect(await PublicCapAlertRepository.check(logger, t, now)).toMatchObject({
    success: true,
    data: { alertsSent: 2 },
  });
  await PublicCapAlertRepository.check(logger, t, now);
  expect(send).toHaveBeenCalledTimes(2);
  expect(send.mock.calls[1]?.[0].text).toContain("Alert threshold: 100%");

  // A refused request is also a 100% signal, claimed once per day and cap.
  send.mockClear();
  await pg.exec("TRUNCATE public_cap_alert_state");
  await spend(21900);
  expect(
    await PublicCapAlertRepository.check(logger, t, now, {
      poolRefusing: true,
    }),
  ).toMatchObject({ success: true, data: { alertsSent: 2 } });
  await PublicCapAlertRepository.check(logger, t, now, { poolRefusing: true });
  expect(send).toHaveBeenCalledTimes(2);
});

it("mails again on a second 80% and 100% crossing after raising the cap mid-day, and only once per cap", async () => {
  await setCap(6000);
  await spend(4800);
  expect(await PublicCapAlertRepository.check(logger, t, now)).toMatchObject({
    success: true,
    data: { alertsSent: 1 },
  });
  expect(send).toHaveBeenCalledTimes(1);
  expect(send.mock.calls[0]?.[0].subject).toContain(
    "[unbottled] Free allowance 80% used",
  );
  expect(send.mock.calls[0]?.[0].text).toContain(
    "4,800 of 6,000 shared daily credits used",
  );

  // Same cap: further spend and repeated checks produce no extra mail.
  await spend(5200);
  expect(await PublicCapAlertRepository.check(logger, t, now)).toMatchObject({
    success: true,
    data: { alertsSent: 0 },
  });
  expect(send).toHaveBeenCalledTimes(1);

  // Raise cap mid-day 6000 -> 9500: below 80% does not mail.
  await setCap(9500);
  await spend(7599.999999);
  await PublicCapAlertRepository.check(logger, t, now);
  expect(send).toHaveBeenCalledTimes(1);

  // Second 80% crossing at cap 9500 mails again, exactly once.
  await spend(7600);
  await Promise.all([
    PublicCapAlertRepository.check(logger, t, now),
    PublicCapAlertRepository.check(logger, t, now),
  ]);
  expect(send).toHaveBeenCalledTimes(2);
  expect(send.mock.calls[1]?.[0].subject).toContain(
    "[unbottled] Free allowance 80% used",
  );
  expect(send.mock.calls[1]?.[0].text).toContain(
    "7,600 of 9,500 shared daily credits used",
  );
  await spend(8500);
  await PublicCapAlertRepository.check(logger, t, now);
  expect(send).toHaveBeenCalledTimes(2);

  // Raise cap again 9500 -> 12000: crossing 80% and 100% each mail once.
  await setCap(12000);
  await spend(9600);
  await PublicCapAlertRepository.check(logger, t, now);
  expect(send).toHaveBeenCalledTimes(3);
  expect(send.mock.calls[2]?.[0].subject).toContain(
    "[unbottled] Free allowance 80% used",
  );
  expect(send.mock.calls[2]?.[0].text).toContain(
    "9,600 of 12,000 shared daily credits used",
  );

  await spend(12000);
  await PublicCapAlertRepository.check(logger, t, now);
  await PublicCapAlertRepository.check(logger, t, now);
  expect(send).toHaveBeenCalledTimes(4);
  expect(send.mock.calls[3]?.[0].subject).toContain(
    "[unbottled] Free allowance exhausted",
  );
  expect(send.mock.calls[3]?.[0].text).toContain(
    "12,000 of 12,000 shared daily credits used (100%)",
  );
});

it("triggers mail and keeps the info log on incrementSpend crossings across a mid-day cap raise", async () => {
  const todayReset = new Date().toISOString();
  await setCap(6000);
  await spend(4700, todayReset);
  await PublicCapRepository.updateCap(undefined, logger, capT, {
    hourlyAlertEnabled: false,
  });
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  // Hourly stage entries log at info too: count only the pool thresholds.
  const thresholdLogs = (): unknown[] =>
    info.mock.calls
      .map((call) => call[0])
      .filter(
        (message) =>
          typeof message === "string" &&
          message.startsWith("[PublicCap] threshold-"),
      );
  try {
    // First 80% crossing at cap 6000.
    await PublicCapRepository.incrementSpend(100, logger, {
      leadId: "lead-cross-1",
    });
    expect(thresholdLogs()).toHaveLength(1);
    expect(thresholdLogs()[0]).toBe(
      "[PublicCap] threshold-80: shared free-tier pool spend crossed",
    );
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0]?.[0]).toMatchObject({
      to: "hi@unbottled.ai",
      ccEmail: "thea@unbottled.ai",
      subject: expect.stringContaining("[unbottled] Free allowance 80% used"),
    });

    // Same cap: more spend and a cron check do not send a second mail.
    await PublicCapRepository.incrementSpend(200, logger, {
      leadId: "lead-cross-1",
    });
    await PublicCapAlertRepository.check(logger, t);
    expect(send).toHaveBeenCalledTimes(1);

    // Raise cap mid-day 6000 -> 9500 and cross 80% (7600).
    const updated = await PublicCapRepository.updateCap(9500, logger, capT);
    expect(updated.success).toBe(true);
    await PublicCapRepository.incrementSpend(2600, logger, {
      leadId: "lead-cross-2",
    });
    expect(thresholdLogs()).toHaveLength(2);
    expect(thresholdLogs()[1]).toBe(
      "[PublicCap] threshold-80: shared free-tier pool spend crossed",
    );
    expect(send).toHaveBeenCalledTimes(2);
    expect(send.mock.calls[1]?.[0]).toMatchObject({
      to: "hi@unbottled.ai",
      ccEmail: "thea@unbottled.ai",
      subject: expect.stringContaining("[unbottled] Free allowance 80% used"),
    });

    // Subsequent cron check for cap 9500 does not duplicate.
    await PublicCapAlertRepository.check(logger, t);
    expect(send).toHaveBeenCalledTimes(2);

    const events = await pg.query<{ kind: string; cap_amount: number }>(
      "SELECT kind, cap_amount::float8 AS cap_amount FROM public_cap_events WHERE kind LIKE 'threshold-%' ORDER BY created_at, cap_amount",
    );
    expect(events.rows).toEqual([
      { kind: "threshold-80", cap_amount: 6000 },
      { kind: "threshold-80", cap_amount: 9500 },
    ]);
  } finally {
    info.mockRestore();
  }
});

it("sends both thresholds after a jump, then rearms only after the cap resets UTC", async () => {
  await spend(5000.01);
  expect(await PublicCapAlertRepository.check(logger, t, now)).toMatchObject({
    success: true,
    data: { alertsSent: 2 },
  });
  await PublicCapAlertRepository.check(logger, t, nextDay);
  expect(send).toHaveBeenCalledTimes(2);

  await spend(5000, "2026-12-03 00:00:01");
  await PublicCapAlertRepository.check(logger, t, nextDay);
  expect(
    send.mock.calls.map(
      ([mail]) => mail.text?.match(/Alert threshold: (80|100)%/)?.[1],
    ),
  ).toEqual(["80", "100", "80", "100"]);
});

it("keeps the DB claim after an ambiguous SMTP result", async () => {
  await spend(4000);
  send.mockResolvedValueOnce({ ok: false, detail: "fixture disconnect" });
  const log = spyOn(logger, "error").mockImplementation(() => undefined);
  try {
    expect(await PublicCapAlertRepository.check(logger, t, now)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.EMAIL_ERROR,
    });
    await PublicCapAlertRepository.check(logger, t, now);
    expect(send).toHaveBeenCalledTimes(1);
  } finally {
    log.mockRestore();
  }
});

it("reports provider prices and ranks cap spenders without including IP or paid activity", async () => {
  await spend(4000);
  await pg.exec(`
    INSERT INTO credit_transactions (amount, created_at, metadata) VALUES
      (-400, '2026-12-02 07:00', '{"publicCapPoolKey":"user:pool-1","publicCapUserId":"user-1","freeCreditsUsed":400,"upstreamCostUsd":2.1,"fallbackCostUsd":0.4}'),
      (-50, '2026-12-02 07:30', '{"publicCapPoolKey":"user:pool-1","publicCapUserId":"user-2","freeCreditsUsed":50}'),
      (-100, '2026-12-02 08:00', '{"publicCapPoolKey":"lead:pool-2","freeCreditsUsed":100}'),
      (-100, '2026-12-02 08:15', '{"freeCreditsUsed":100,"upstreamCostUsd":0.5}'),
      (-900, '2026-12-01 22:00', '{"publicCapPoolKey":"prior-pool","freeCreditsUsed":900}'),
      (-500, '2026-12-02 08:30', '{"freeCreditsUsed":500,"signupCarryover":true,"upstreamCostUsd":100}'),
      (-500, '2026-12-02 09:00', '{"packCreditsUsed":500,"upstreamCostUsd":200}');
    INSERT INTO public_cap_spenders (day, kind, key, spend) VALUES
      ('2026-12-02', 'lead', 'lead-1', 400),
      ('2026-12-02', 'lead', 'lead-2', 100),
      ('2026-12-02', 'ip', 'private-ip-hash', 500);
  `);
  await PublicCapAlertRepository.check(logger, t, now);
  const body = send.mock.calls[0]?.[0].text;
  expect(body).toContain("4,000 of 5,000 shared daily credits used (80%).");
  expect(body).toContain("Pool reset: Dec 3, 2026, 12:00 AM");
  const usdPerCredit =
    CREDIT_VALUE_USD / (1 + FREE_TIER_STANDARD_MARKUP_PERCENTAGE);
  const formatUsd = (value: number): string =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value);
  const expectedUsedUsd = formatUsd(3 + 3500 * usdPerCredit);
  expect(body).toContain(
    `Estimated provider cost: ${expectedUsedUsd} (${formatUsd(5000 * usdPerCredit)} at the full daily limit)`,
  );
  expect(body).toMatch(
    /Update cap: https?:\/\/[^\s]+\/tools\/credits\/public-cap\/POST/,
  );
  expect(body).toContain("Signed-in accounts · user-1");
  expect(body).not.toMatch(/prior-pool|user:pool-1|lead-1|private-ip-hash/);

  const mail = send.mock.calls[0]?.[0];
  if (!mail?.jsx) {
    return expect.unreachable("Expected the structured quota mail");
  }
  expect(await render(mail.jsx)).toContain(
    "4,000 of 5,000 shared daily credits used (80%).",
  );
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

it("uses configured daily alerts independently of the hourly switch", async () => {
  const updated = await PublicCapRepository.updateCap(undefined, logger, capT, {
    dailyThresholds: [40],
    hourlyAlertEnabled: false,
    hourlyDigestHours: 2,
  });
  expect(updated.success).toBe(true);
  await spend(2000);
  await pg.exec(`INSERT INTO public_cap_events (kind, created_at)
    VALUES ('stage-slot-full', '2026-12-02 18:07:21')`);
  await PublicCapAlertRepository.check(logger, t, now);
  expect(send).toHaveBeenCalledTimes(1);
  expect(send.mock.calls[0]?.[0].subject).toContain("40%");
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

it("mails the cap crossing in the operator locale with a different caller locale", async () => {
  const priorLocale = cliEnv.VIBE_CLI_LOCALE;
  cliEnv.VIBE_CLI_LOCALE = "de-DE";
  try {
    await spend(4000);
    await PublicCapAlertRepository.check(logger, t, now);
    const mail = send.mock.calls[0]?.[0];
    const threshold = new Intl.NumberFormat("de-DE", {
      style: "percent",
    }).format(0.8);
    expect(mail?.subject).toContain(
      `[unbottled] Gratis-Kontingent um 19:25 zu ${threshold} verbraucht`,
    );
    expect(mail?.text).toContain("4.000 von 5.000 gemeinsamen Tagescredits");
  } finally {
    cliEnv.VIBE_CLI_LOCALE = priorLocale;
  }
});

it("warns once a day before the money ends and sends no hourly digest with the plan rule", async () => {
  await pg.exec(`
    UPDATE public_free_tier_daily_cap SET pacing = pacing || '{"rule":"plan"}';
    INSERT INTO public_cap_spenders (day, kind, key, spend) VALUES
      ('2026-12-02', 'hour', '15', 400), ('2026-12-02', 'hour', '16', 400),
      ('2026-12-02', 'hour', '17', 400), ('2026-12-02', 'hour', '18', 200);
    INSERT INTO public_cap_events (kind, lead_id, created_at)
      VALUES ('stage-slot-full', 'a', '2026-12-02 17:30'), ('slot-full', 'a', '2026-12-02 17:31');
  `);
  const at = new Date("2026-12-02T18:30:00.000Z");
  // 400 an hour with 3,000 left lasts until midnight, with 1,050 left it ends at 21:07.
  await spend(2000);
  await PublicCapAlertRepository.check(logger, t, at);
  expect(send).toHaveBeenCalledTimes(0);
  await spend(3950);
  await PublicCapAlertRepository.check(logger, t, at);
  await PublicCapAlertRepository.check(logger, t, at);
  expect(send).toHaveBeenCalledTimes(1);
  const mail = send.mock.calls[0]?.[0];
  expect(mail?.subject).toContain("it runs out around");
  expect(mail?.text).not.toContain("Alert threshold");
});
