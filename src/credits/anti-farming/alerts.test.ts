import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { BURST_ALERT_COOLDOWN_HOURS, BURST_ALERT_THRESHOLD } from "./config";
import { antiFarmingEvents } from "./db";

const pg = new PGlite();
const testDb = drizzle(pg);
const logger = createEndpointLogger(false, defaultLocale);
const sendEmail = mock(async () => ({ success: true }));

void mock.module("next-vibe/database", () => ({ db: testDb }));
void mock.module(
  "@/messenger/providers/email/smtp-client/email-sending/repository",
  () => ({
    EmailSendingRepository: { sendEmail },
  }),
);

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE anti_farming_events (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      kind text NOT NULL,
      subnet text,
      email_domain text,
      created_at timestamp NOT NULL DEFAULT (statement_timestamp() AT TIME ZONE 'UTC')
    )
  `);
});
afterAll(async () => {
  await pg.close();
});

it("sends one burst across concurrent checks and opens a new claim after the rolling cooldown", async () => {
  const { BURST_ALERT_RECIPIENTS, maybeSendBurstAlert } =
    await import("./alerts");
  await testDb.insert(antiFarmingEvents).values(
    Array.from(
      { length: BURST_ALERT_THRESHOLD - 1 },
      (): typeof antiFarmingEvents.$inferInsert => ({
        kind: "subnet_signup_limit",
      }),
    ),
  );
  expect(await maybeSendBurstAlert(logger)).toBe(false);
  expect(sendEmail).toHaveBeenCalledTimes(0);

  await testDb.insert(antiFarmingEvents).values({ kind: "related_pool_link" });
  const results = await Promise.all([
    maybeSendBurstAlert(logger),
    maybeSendBurstAlert(logger),
  ]);
  expect(results.filter(Boolean)).toHaveLength(1);
  expect(sendEmail).toHaveBeenCalledTimes(BURST_ALERT_RECIPIENTS.length);
  const markers = testDb
    .select()
    .from(antiFarmingEvents)
    .where(eq(antiFarmingEvents.kind, "burst_alert"));
  expect(await markers).toHaveLength(1);

  await testDb
    .update(antiFarmingEvents)
    .set({
      createdAt: sql`(statement_timestamp() AT TIME ZONE 'UTC') - make_interval(hours => ${BURST_ALERT_COOLDOWN_HOURS})`,
    })
    .where(eq(antiFarmingEvents.kind, "burst_alert"));
  expect(await maybeSendBurstAlert(logger)).toBe(true);
  expect(await markers).toHaveLength(2);
  expect(sendEmail).toHaveBeenCalledTimes(2 * BURST_ALERT_RECIPIENTS.length);
});
