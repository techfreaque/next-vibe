import type { PGlite } from "@electric-sql/pglite";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  expect,
  it,
  mock,
  setSystemTime,
} from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { createTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";

import type { PendingSignup } from "./db";
import { scopedTranslation } from "./i18n";

let pg: PGlite;
void mock.module("./disposable-mx", () => ({
  mailNetworkKey: (): Promise<null> => Promise.resolve(null),
  usesForwardingMx: (): Promise<boolean> => Promise.resolve(false),
}));

const HOUR_MS = 60 * 60 * 1000;
const start = new Date("2027-01-10T04:00:00Z").getTime();
const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const sent: string[] = [];
const deliver = (recipient: { email: string }): Promise<string> => {
  sent.push(recipient.email);
  return Promise.resolve(`mail-${String(sent.length)}`);
};
let serial = 0;

async function visitor(facts: Record<string, string> = {}): Promise<string> {
  const lead = `00000000-0000-4000-8000-${String(++serial).padStart(12, "0")}`;
  await pg.query("INSERT INTO leads (id, metadata) VALUES ($1, $2)", [
    lead,
    JSON.stringify(facts),
  ]);
  return lead;
}

async function ask(
  leadId: string,
  {
    ip = `8.${String(serial >> 8)}.${String(serial % 256)}.4`,
    previous = null,
  }: { ip?: string | null; previous?: PendingSignup | null } = {},
): Promise<PendingSignup> {
  const { issueSignupChallenge } = await import("./pending");
  const issued = await issueSignupChallenge(
    previous ?? {
      leadId,
      email: `${leadId}@seed.invalid`,
      passwordHash: "x",
      privateName: "Kept",
      publicName: "Kept",
      subscribeToNewsletter: true,
      locale: defaultLocale,
    },
    previous,
    ip,
    logger,
    t,
    deliver,
  );
  if (!issued.success) {
    expect.unreachable(issued.message);
  }
  return issued.data;
}

async function setRule(rule: "plan" | "hours"): Promise<void> {
  const { forgetPublicCapRule } = await import("@/credits/public-cap/rule");
  await pg.query("DELETE FROM public_free_tier_daily_cap");
  await pg.query(
    "INSERT INTO public_free_tier_daily_cap (pacing) VALUES ($1)",
    [JSON.stringify({ rule })],
  );
  forgetPublicCapRule();
}

const statusOf = async (
  row: PendingSignup,
): Promise<ReturnType<typeof import("./pending").pendingStatus>> => {
  const { pendingStatus } = await import("./pending");
  return pendingStatus(row, t);
};

beforeAll(async () => {
  pg = await createTestDatabase();
  void mock.module("next-vibe/database", () => ({
    db: drizzle(pg),
    isPglite: true,
  }));
  await pg.exec(`
    ALTER TABLE leads ALTER COLUMN business_name SET DEFAULT '';
    ALTER TABLE leads ALTER COLUMN country SET DEFAULT 'US';
    ALTER TABLE leads ALTER COLUMN language SET DEFAULT 'en';
    ALTER TABLE leads ALTER COLUMN source SET DEFAULT 'enums.leadSource.website';
  `);
});

beforeEach(async () => {
  setSystemTime(start);
  sent.length = 0;
  await pg.exec(
    "DELETE FROM pending_signups; DELETE FROM signup_mail_attempts; DELETE FROM anti_farming_events;",
  );
  await setRule("plan");
});

afterEach(() => {
  setSystemTime();
});

afterAll(async () => {
  await pg.close();
});

it("slows the December waves down by itself, whatever their address", async () => {
  // Sign-ups without our app and the minutes they took, as measured.
  const waves = [
    { signups: 32, minutes: 60 },
    { signups: 440, minutes: 300 },
    { signups: 93, minutes: 120 },
    { signups: 606, minutes: 480 },
  ];
  let day = 0;
  for (const { signups, minutes } of waves) {
    const from = start + ++day * 24 * HOUR_MS;
    sent.length = 0;
    let held = 0;
    for (let i = 0; i < signups; i++) {
      setSystemTime(from + (i * minutes * 60_000) / signups);
      held += (await statusOf(await ask(await visitor()))).held ? 1 : 0;
    }
    // Eight at once, and eight for every hour that has passed since.
    expect(sent.length).toBeLessThanOrEqual(8 * Math.ceil(minutes / 60 + 1));
    expect(held).toBe(signups - sent.length);
    expect(held).toBeGreaterThan(signups / 2);
  }
});

it("never holds a person whose app ran, not even on their first request", async () => {
  const { appOpenedSocket } = await import("next-vibe/identity/lead/app-seen");
  for (let i = 0; i < 8; i++) {
    await ask(await visitor());
  }
  const seen = await ask(await visitor({ appSeenAt: "2027-01-10T03:59:00Z" }));
  expect((await statusOf(seen)).held).toBeUndefined();
  const engaged = await visitor();
  await pg.query("UPDATE leads SET last_engagement_at = now() WHERE id = $1", [
    engaged,
  ]);
  expect((await statusOf(await ask(engaged))).held).toBeUndefined();
  // The socket opened a moment ago and its row is not written yet.
  const early = await visitor();
  appOpenedSocket(early, logger);
  expect((await statusOf(await ask(early))).held).toBeUndefined();
  // Our command line and tests send no public address.
  const own = await ask(await visitor(), { ip: null });
  const local = await ask(await visitor(), { ip: "127.0.0.1" });
  expect((await statusOf(own)).held).toBeUndefined();
  expect((await statusOf(local)).held).toBeUndefined();
  expect(sent).toHaveLength(13);
});

it("keeps the details of whoever waits, says when, and sends the code later", async () => {
  const { consumeSignupChallenge, resumeSignupChallenge } =
    await import("./pending");
  for (let i = 0; i < 8; i++) {
    await ask(await visitor());
  }
  setSystemTime(start + 20 * 60_000);
  const lead = await visitor();
  const held = await ask(lead);
  expect(sent).toHaveLength(8);
  const status = await statusOf(held);
  expect(status.held).toBe(true);
  expect(status.resendAt).toBeGreaterThanOrEqual(start + HOUR_MS);
  expect(status.resendAt).toBeLessThan(start + HOUR_MS + 2000);
  expect(status.message).toBe(
    t("confirmation.held", {
      minutes: Math.ceil(((status.resendAt ?? 0) - Date.now()) / 60_000),
    }),
  );
  // No code fits, and sending the form again brings the same answer.
  const guess = await consumeSignupChallenge(
    { pendingId: held.id, code: "123456" },
    lead,
    t,
    logger,
  );
  expect(guess.success).toBe(false);
  const again = await resumeSignupChallenge(held);
  expect(again?.id).toBe(held.id);

  setSystemTime((status.resendAt ?? 0) + 5000);
  expect((await statusOf(held)).message).toBe(
    t("confirmation.heldReady", { email: held.email }),
  );
  const released = await ask(lead, { previous: again ?? held });
  expect(released).toMatchObject({
    id: held.id,
    privateName: "Kept",
    subscribeToNewsletter: true,
    attempts: 0,
  });
  expect((await statusOf(released)).held).toBeUndefined();
  expect(sent.at(-1)).toBe(held.email);
  const { rows } = await pg.query<{ n: number }>(
    "SELECT count(*)::int AS n FROM anti_farming_events WHERE kind = 'signup_code_held'",
  );
  expect(rows[0]?.n).toBe(1);
});

it("holds nobody under the older rule, and still marks who never ran our app", async () => {
  await setRule("hours");
  const leads: string[] = [];
  for (let i = 0; i < 12; i++) {
    const lead = await visitor();
    leads.push(lead);
    await ask(lead);
  }
  const person = await visitor({ appSeenAt: "2027-01-10T03:59:00Z" });
  await ask(person);
  expect(sent).toHaveLength(13);
  const { rows } = await pg.query<{ id: string }>(
    "SELECT id FROM leads WHERE metadata ? 'signupBeforeAppAt' AND id = ANY($1)",
    [[...leads, person]],
  );
  expect(rows.map(({ id }) => id).toSorted()).toEqual(leads.toSorted());
});

it("does not take the calls of a sign-up script for our app", async () => {
  const { appCalledEndpoint } =
    await import("next-vibe/identity/lead/app-seen");
  const ran = async (lead: string): Promise<boolean> => {
    const { rows } = await pg.query<{ ran: boolean }>(
      "SELECT metadata ? 'appSeenAt' AS ran FROM leads WHERE id = $1",
      [lead],
    );
    return rows[0]?.ran === true;
  };
  // What the wave of 2027-01-01 sent after its code, in this order.
  const script = await visitor();
  for (const path of [
    ["user", "public", "signup"],
    ["user", "private", "me"],
    ["newsletter", "credit-bonus"],
    ["credits"],
  ]) {
    appCalledEndpoint(script, path, logger);
  }
  const page = await visitor();
  appCalledEndpoint(page, ["credits", "public-cap", "funnel"], logger);
  for (let i = 0; i < 100 && !(await ran(page)); i++) {
    await Bun.sleep(5);
  }
  expect(await ran(page)).toBe(true);
  expect(await ran(script)).toBe(false);
});
