import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeEach, expect, it, mock, spyOn } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { PlatformMailInput } from "@/messenger/system-mailbox/platform-send";

import { CreditTransactionType } from "../../enum";
import * as environment from "./environment";
import { scopedTranslation } from "./i18n";

const pg = new PGlite();
const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const send = mock(async (_mail: PlatformMailInput) => ({
  ok: true,
  detail: "sent",
}));
void mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
void mock.module("@/messenger/system-mailbox/platform-send", () => ({
  PLATFORM_SENDER: "hi@unbottled.ai",
  sendViaPlatformMailer: send,
}));

const { PublicCapAlertRepository } = await import("./repository");
const { tasks } = await import("./task");
const enabled = spyOn(environment, "isTheaQuotaAlertEnabled");
const now = new Date("2026-12-02T18:25:00.000Z");
const nextDay = new Date("2026-12-03T00:05:00.000Z");

await pg.exec(`
  CREATE TABLE public_free_tier_daily_cap (
    cap_amount numeric(10, 6), spend_today numeric(10, 6), last_reset_at timestamp
  );
  CREATE TABLE public_cap_alert_state (threshold integer PRIMARY KEY, utc_day date NOT NULL);
  CREATE TABLE credit_transactions (
    amount numeric, created_at timestamp, metadata jsonb,
    type text DEFAULT '${CreditTransactionType.USAGE}'
  );
  CREATE TABLE public_cap_spenders (day text, kind text, key text, spend numeric);
`);

beforeEach(async () => {
  enabled.mockReturnValue(true);
  send.mockClear();
  await pg.exec(`
    TRUNCATE public_free_tier_daily_cap, public_cap_alert_state,
      credit_transactions, public_cap_spenders;
    INSERT INTO public_free_tier_daily_cap VALUES (5000, 0, '2026-12-02 00:01');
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

it("runs every five minutes and skips sends outside Thea", async () => {
  expect(tasks[0]).toMatchObject({
    type: "cron",
    id: "free-tier-quota-alert",
    name: "quotaAlertTitle",
    schedule: "*/5 * * * *",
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
    subject: "[unbottled] Daily free-tier cap reached 80%",
  });

  await spend(4999.999999);
  await PublicCapAlertRepository.check(logger, t, now);
  expect(send).toHaveBeenCalledTimes(1);

  await spend(5000);
  await PublicCapAlertRepository.check(logger, t, now);
  await PublicCapAlertRepository.check(logger, t, now);
  expect(send).toHaveBeenCalledTimes(2);
  expect(send.mock.calls[1]?.[0].subject).toContain("100%");
  expect(
    (await pg.query("SELECT threshold, utc_day::text FROM public_cap_alert_state ORDER BY threshold")).rows,
  ).toEqual([
    { threshold: 80, utc_day: "2026-12-02" },
    { threshold: 100, utc_day: "2026-12-02" },
  ]);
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
  expect(send.mock.calls.map(([mail]) => mail.subject.match(/(80|100)%/)?.[1])).toEqual([
    "80", "100", "80", "100",
  ]);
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
    INSERT INTO public_cap_spenders VALUES
      ('2026-12-02', 'lead', 'lead-1', 400),
      ('2026-12-02', 'lead', 'lead-2', 100),
      ('2026-12-02', 'ip', 'private-ip-hash', 500);
  `);
  await PublicCapAlertRepository.check(logger, t, now);
  const body = send.mock.calls[0]?.[0].text;
  expect(body).toContain("2026-12-02T18:25:00.000Z");
  expect(body).toContain("4,000 of 5,000 shared daily credits");
  expect(body).toContain("$29.92 used / $38.46 at the cap");
  expect(body).toContain("Pools with recorded spend (2)");
  expect(body).toContain("user:pool-1: 450 credits");
  expect(body).toContain("Signed-in accounts with recorded spend (2)");
  expect(body).toContain("user-1: 400 credits");
  expect(body).toContain("Leads with recorded spend (2)");
  expect(body).toContain("lead-1: 400 credits");
  expect(body).toContain("Free limit for today reached");
  expect(body).not.toMatch(/prior-pool|private-ip-hash/);
});
