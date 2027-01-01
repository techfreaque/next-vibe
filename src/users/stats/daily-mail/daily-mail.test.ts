import { createTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { LeadSource } from "next-vibe/identity/lead/enum";
import { ChannelType } from "@/leads/growth/enum";
import type {
  PlatformMailInput,
  PlatformMailResult,
} from "@/messenger/system-mailbox/platform-send";

import { scopedTranslation } from "./i18n";

let pg: PGlite;
const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const id = (n: number): string =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

async function signUp(
  n: number,
  at: string,
  channel: string,
  country: string,
  automated = false,
): Promise<void> {
  await pg.query(
    "INSERT INTO users (id, created_at, email, password, private_name, public_name, locale, email_verified) VALUES ($1, $2, $3, 'x', '', 'Fixture', 'en-GLOBAL', true)",
    [id(n), at, `member-${n}@fixture-mail.com`],
  );
  await pg.query(
    "INSERT INTO leads (id, created_at, business_name, country, language, source, metadata) VALUES ($1, $2, '', 'GLOBAL', 'en', $4, $3)",
    [
      id(n + 5000),
      at,
      JSON.stringify(automated ? { signupBeforeAppAt: at } : {}),
      LeadSource.WEBSITE,
    ],
  );
  await pg.query(
    "INSERT INTO user_lead_links (user_id, lead_id, link_reason, created_at) VALUES ($1, $2, 'signup', $3)",
    [id(n), id(n + 5000), at],
  );
  const type = channel === "direct" ? ChannelType.DIRECT : ChannelType.ORGANIC;
  await pg.query(
    `INSERT INTO growth_journeys (lead_id, user_id, first_channel, first_channel_type, first_geo_country, last_channel, last_channel_type)
     VALUES ($1, $2, $3, $4, $5, $3, $4)`,
    [id(n + 5000), id(n), channel, type, country],
  );
}

beforeAll(async () => {
  pg = await createTestDatabase();
  const module = await import("next-vibe/database");
  const real = { ...module };
  void mock.module("next-vibe/database", () => ({
    ...real,
    db: drizzle(pg),
    isPglite: true,
  }));
  await signUp(1, "2026-11-10 00:00:00", "google.com", "DE");
  await signUp(2, "2026-11-10 23:59:00", "google.com", "US");
  await signUp(3, "2026-11-10 12:00:00", "direct", "ZZ");
  await signUp(4, "2026-11-10 12:00:00", "direct", "ID", true);
  await signUp(5, "2026-11-09 12:00:00", "google.com", "DE");
  await signUp(6, "2026-11-04 12:00:00", "t.co", "DE");
  // Neither the day nor the week before.
  await signUp(7, "2026-11-11 00:00:00", "google.com", "DE");
  await signUp(8, "2026-11-02 23:59:00", "google.com", "DE");
}, 180_000);
afterAll(() => pg.close());

it("sends one mail for the day that is over, compared with the days before", async () => {
  const { SignupDailyMailRepository } = await import("./repository");
  const send = mock(
    async (mail: PlatformMailInput): Promise<PlatformMailResult> => ({
      ok: mail.subject !== "",
      detail: "sent",
    }),
  );
  const run = (
    data: { day?: string; send: boolean },
    mails = true,
  ): ReturnType<typeof SignupDailyMailRepository.run> =>
    SignupDailyMailRepository.run(
      data,
      logger,
      defaultLocale,
      t,
      { mails: () => mails, send },
      new Date("2026-11-11T00:12:00Z"),
    );

  const shown = await run({ send: false });
  expect(shown).toMatchObject({
    success: true,
    data: {
      sent: false,
      accounts: { day: 4, before: 1, average: 2 / 7 },
      automated: { day: 1, before: 0 },
      sources: [
        { name: "google.com", day: 2, before: 1 },
        { name: "Direct", day: 1, before: 0 },
        { name: "t.co", day: 0, before: 0 },
      ],
      countries: [
        { name: "Germany", day: 1, before: 1 },
        { day: 1 },
        { day: 1 },
      ],
    },
  });
  expect(await run({ send: true }, false)).toMatchObject({
    data: { sent: false },
  });
  expect(send).not.toHaveBeenCalled();

  expect(await run({ send: true })).toMatchObject({ data: { sent: true } });
  expect(send).toHaveBeenCalledTimes(1);
  const mail = send.mock.calls[0]?.[0];
  expect(mail?.subject).toBe(
    "[unbottled] 4 new accounts on Nov 10, 2026, 1 of them by programs, 1 the day before",
  );
  expect(mail?.text).toContain("google.com");
  expect(mail?.text).not.toContain("fixture-mail");

  expect(await run({ day: new Date("2026-11-09"), send: false })).toMatchObject({
    data: { accounts: { day: 1, before: 0 } },
  });
});
