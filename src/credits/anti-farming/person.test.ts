import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { createTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";

import { CreditPackType, CreditTransactionType } from "../enum";

const HOSTING_IP = "198.51.77.10";
let pg: PGlite;
void mock.module("@/leads/geo/asn/lookup", () => ({
  hostingAsnForIp: (ip: string | null): Promise<number | null> =>
    Promise.resolve(ip === HOSTING_IP ? 64_500 : null),
  hostingIdentityLookup: (): Promise<(ip: string | null) => number | null> =>
    Promise.resolve((ip) => (ip === HOSTING_IP ? 64_500 : null)),
}));
void mock.module("@/user/public/signup/disposable-mx", () => ({
  mailNetworkKey: (domain: string): Promise<string | null> =>
    Promise.resolve(
      domain === "throwaway.example"
        ? "mx-disposable:203.0.113.9"
        : domain === "own-server.example"
          ? "mx:203.0.113.8"
          : null,
    ),
  forwardingMailNetworkKey: (): Promise<null> => Promise.resolve(null),
}));

const logger = createEndpointLogger(false, defaultLocale);
const now = new Date("2027-01-10T18:00:00Z");
const at = (day: number, hour = 12, minute = 0): string =>
  new Date(Date.UTC(2027, 0, day, hour, minute)).toISOString();
const chrome = (major: number): string =>
  `Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/${String(major)}.0.0.0 Safari/537.36`;

let serial = 0;
const id = (n: number): string =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

interface SignUp {
  time?: string;
  ip?: string;
  ua?: string;
  email?: string;
  /** Asked for the code before our app ran. */
  unopened?: boolean;
  /** The visitor this browser was before it signed out. */
  continues?: string;
}

async function visitor({
  time = at(10),
  ip,
  ua = chrome(143),
  unopened,
  continues,
}: SignUp): Promise<string> {
  const lead = id(++serial);
  await pg.query(
    `INSERT INTO leads (id, created_at, updated_at, user_agent, ip_address, metadata)
     VALUES ($1, $2, $2, $3, $4, $5)`,
    [
      lead,
      time,
      ua,
      ip ?? `8.8.${String(serial % 250)}.${String(1 + (serial >> 8))}`,
      JSON.stringify({
        ipKey: `${ip ?? `8.8.${String(serial % 250)}.${String(1 + (serial >> 8))}`}/32`,
        ...(unopened ? { signupBeforeAppAt: time } : {}),
      }),
    ],
  );
  if (continues) {
    // What is left after the sign-up: attachUser() clears continues_lead_id.
    await pg.query(
      "INSERT INTO lead_lead_links (lead_id_1, lead_id_2, link_reason, linked_at) VALUES ($1, $2, 'track_page', $3)",
      [continues, lead, time],
    );
  }
  return lead;
}

async function signUp(
  options: SignUp = {},
): Promise<{ id: string; member: string; lead: string }> {
  const lead = await visitor(options);
  const user = id(++serial);
  const time = options.time ?? at(10);
  await pg.query(
    `INSERT INTO users (id, created_at, email, password, private_name, public_name, locale, email_verified)
     VALUES ($1, $2, $3, 'x', '', 'Fixture', 'en-GLOBAL', true)`,
    [user, time, options.email ?? `person-${String(serial)}@seed.invalid`],
  );
  await pg.query(
    "INSERT INTO user_lead_links (user_id, lead_id, link_reason, created_at, linked_at) VALUES ($1, $2, 'signup', $3, $3)",
    [user, lead, time],
  );
  await pg.query(
    "INSERT INTO credit_wallets (id, user_id, lead_id) VALUES ($1, $2, NULL), ($3, NULL, $4)",
    [id(++serial), user, id(++serial), lead],
  );
  return { id: user, member: `user:${user}`, lead };
}

async function buy(userId: string): Promise<void> {
  await pg.query(
    `INSERT INTO credit_packs (wallet_id, type, original_amount, remaining)
     SELECT id, $2, 100, 100 FROM credit_wallets WHERE user_id = $1`,
    [userId, CreditPackType.PERMANENT],
  );
}

async function claim(
  member: string,
  anchor: string,
  { kind = "related", period = "2027-01", granted = true } = {},
): Promise<void> {
  await pg.query(
    `INSERT INTO free_pool_claims (kind, period, pool_key, subnet, granted) VALUES ($1, $2, $3, $4, $5)`,
    [kind, period, member, anchor, granted],
  );
}

async function setRule(rule: "plan" | "hours"): Promise<void> {
  const { forgetPublicCapRule } = await import("../public-cap/rule");
  await pg.query("DELETE FROM public_free_tier_daily_cap");
  await pg.query(
    "INSERT INTO public_free_tier_daily_cap (pacing) VALUES ($1)",
    [JSON.stringify({ rule })],
  );
  forgetPublicCapRule();
}

const anchorOf = async (
  member: string,
  time = now,
): Promise<string | undefined> => {
  const { personOf } = await import("./person");
  return (await personOf(member, logger, time))?.anchor;
};
const usedByOthers = async (member: string): Promise<number> => {
  const { personOf } = await import("./person");
  const { readRelatedFreeUsage } = await import("./related-pool");
  const pool = await personOf(member, logger, now);
  return pool ? (await readRelatedFreeUsage(pool, [])).spent : 0;
};
const appRuns = async (lead: string): Promise<void> => {
  await pg.query(
    `UPDATE leads SET metadata = metadata || '{"appSeenAt":"2027-01-10T12:01:00Z"}' WHERE id = $1`,
    [lead],
  );
};

beforeAll(async () => {
  pg = await createTestDatabase();
  void mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
  await pg.exec(`
    ALTER TABLE leads ALTER COLUMN business_name SET DEFAULT '';
    ALTER TABLE leads ALTER COLUMN country SET DEFAULT 'US';
    ALTER TABLE leads ALTER COLUMN language SET DEFAULT 'en';
    ALTER TABLE leads ALTER COLUMN source SET DEFAULT 'enums.leadSource.website';
  `);
  await setRule("plan");
});

afterAll(async () => {
  await pg.close();
});

it("counts the same IP and browser within a week as one person", async () => {
  const ip = "8.8.4.4";
  const first = await signUp({ ip, time: at(2) });
  const second = await signUp({ ip, time: at(8) });
  const otherBrowser = await signUp({ ip, time: at(8), ua: chrome(140) });
  const later = await signUp({ ip: "8.8.4.5", time: at(1) });
  const muchLater = await signUp({ ip: "8.8.4.5", time: at(9) });
  expect(await anchorOf(second.member)).toBe(first.member);
  expect(await anchorOf(first.member)).toBe(first.member);
  expect(await anchorOf(otherBrowser.member)).toBe(otherBrowser.member);
  expect(await anchorOf(later.member)).toBe(later.member);
  expect(await anchorOf(muchLater.member)).toBe(muchLater.member);
  // They stay one person after the refill.
  const february = new Date("2027-02-03T12:00:00Z");
  expect(await anchorOf(second.member, february)).toBe(first.member);
});

it("follows a visitor who signs out, and leaves buyers alone", async () => {
  const first = await signUp({ time: at(1) });
  const again = await signUp({ time: at(10), continues: first.lead });
  expect(await anchorOf(again.member)).toBe(first.member);

  const ip = "8.8.4.6";
  const buyer = await signUp({ ip });
  await buy(buyer.id);
  const neighbour = await signUp({ ip, time: at(10, 13) });
  expect(await anchorOf(neighbour.member)).toBe(neighbour.member);
  const buys = await signUp({ ip, time: at(10, 14) });
  await buy(buys.id);
  expect(await anchorOf(buys.member)).toBe(buys.member);
});

it("lets a school, a VPN and a mail server full of strangers through", async () => {
  // One VPN address, many browsers.
  const strangers = await Promise.all(
    Array.from({ length: 12 }, (_, i) =>
      signUp({ ip: HOSTING_IP, ua: chrome(120 + i), time: at(10, 9, i) }),
    ),
  );
  for (const { member } of strangers) {
    expect(await anchorOf(member)).toBe(member);
  }
  const mail = [
    await signUp({ email: "a@own-server.example" }),
    await signUp({ email: "b@own-server.example" }),
  ];
  for (const { member } of mail) {
    expect(await anchorOf(member)).toBe(member);
  }
  // Twenty identical school computers: never more than one pool's worth together.
  const pools = new Map<string | undefined, number>();
  for (let i = 0; i < 20; i++) {
    const { member } = await signUp({ ip: "8.8.4.7", time: at(10, 8, i) });
    const anchor = await anchorOf(member);
    pools.set(anchor, (pools.get(anchor) ?? 0) + 1);
  }
  expect(Math.max(...pools.values())).toBeLessThanOrEqual(8);
  expect(pools.size).toBeGreaterThanOrEqual(3);
});

it("gives accounts linked only by a network their own allowance back, no second bonus", async () => {
  const { resolveNewsletterBonus } = await import("./quota");
  const members = [await signUp({ ip: HOSTING_IP }), await signUp({})];
  const [vpn, server] = members;
  if (!vpn || !server) {
    return;
  }
  const heavy = await signUp({ ua: chrome(99) });
  await claim(vpn.member, "asn:64500");
  await claim(server.member, "mx-fwd:203.0.113.1");
  await claim(heavy.member, "asn:64500");
  await pg.query(
    `INSERT INTO credit_transactions (wallet_id, type, amount, balance_after, free_period_id, metadata)
     SELECT id, $2, -40, 0, '2027-01', '{"freeCreditsUsed":40}' FROM credit_wallets WHERE lead_id = $1`,
    [heavy.lead, CreditTransactionType.USAGE],
  );
  expect(await usedByOthers(vpn.member)).toBe(0);
  expect(await anchorOf(vpn.member)).toBe(vpn.member);
  expect(await anchorOf(server.member)).toBe(server.member);

  // The month the bonus is looked up in: the product's, not the UTC one.
  const { monthPeriod } = await import("./personal-links");
  const period = monthPeriod(new Date());
  await claim(vpn.member, "asn:64500", {
    kind: "newsletter",
    period,
    granted: false,
  });
  const bonus = async (userId: string): Promise<boolean> =>
    await resolveNewsletterBonus({ userId, confirmedAt: now }, logger);
  expect(await bonus(vpn.id)).toBe(false);
  expect(await bonus(server.id)).toBe(true);
});

it("keeps accounts together that a person or an inbox linked", async () => {
  const wave = "wave:2026-12-20:windows-chrome-141-2204ee";
  const byHand = [await signUp({}), await signUp({})];
  for (const { member } of byHand) {
    await claim(member, wave, { kind: "personal", period: "2026-12" });
    await claim(member, wave, { period: "2026-12" });
  }
  for (const { member } of byHand) {
    expect(await anchorOf(member)).toBe(wave);
  }
  const inbox = await signUp({ email: "one.person@gmail.com", time: at(3) });
  const alias = await signUp({ email: "oneperson+2@gmail.com" });
  expect(await anchorOf(alias.member)).toBe(`inbox:${inbox.member}`);
  expect(await anchorOf(inbox.member)).toBe(`inbox:${inbox.member}`);
});

it("shares one allowance between accounts our app never ran for", async () => {
  const { isAutomatedPool } = await import("./related-pool");
  const wave = "wave:2027-01-10:unopened";
  const bots = await Promise.all(
    Array.from({ length: 5 }, () => signUp({ unopened: true })),
  );
  const [first, second, third] = bots;
  if (!first || !second || !third) {
    return;
  }
  for (const { member } of bots) {
    expect(await anchorOf(member)).toBe(wave);
  }
  expect(isAutomatedPool(wave)).toBe(true);
  // A person whose socket was late or blocked: own allowance from then on.
  await appRuns(first.lead);
  expect(await anchorOf(first.member)).toBe(first.member);
  expect(await anchorOf(first.member)).toBe(first.member);
  // Used on two days: somebody lives there.
  for (const day of [at(10), at(11)]) {
    await pg.query(
      `INSERT INTO credit_transactions (wallet_id, type, amount, balance_after, created_at)
       SELECT id, $2, -1, 0, $3 FROM credit_wallets WHERE lead_id = $1`,
      [second.lead, CreditTransactionType.USAGE, day],
    );
  }
  expect(await anchorOf(second.member)).toBe(second.member);
  // A person said that this wave is none.
  await pg.query(
    "INSERT INTO anti_farming_events (kind, subnet) VALUES ('signup_wave_undone', $1)",
    [wave],
  );
  expect(await anchorOf(third.member)).toBe(third.member);
});

it("shares one allowance a day between accounts on throwaway mail", async () => {
  const today = [
    await signUp({ email: "a@throwaway.example" }),
    await signUp({ email: "b@throwaway.example" }),
  ];
  const yesterday = await signUp({
    email: "c@throwaway.example",
    time: at(9),
  });
  for (const { member } of today) {
    expect(await anchorOf(member)).toBe("mx-disposable:2027-01-10");
  }
  expect(await anchorOf(yesterday.member)).toBe("mx-disposable:2027-01-09");
});

it("knows a guest again by IP and browser", async () => {
  const ip = "8.8.4.9";
  const first = await visitor({ ip, time: at(5) });
  const cleared = await visitor({ ip, time: at(9) });
  const other = await visitor({ ip, time: at(9), ua: chrome(130) });
  expect(await anchorOf(`lead:${cleared}`)).toBe(`lead:${first}`);
  expect(await anchorOf(`lead:${first}`)).toBe(`lead:${first}`);
  expect(await anchorOf(`lead:${other}`)).toBe(`lead:${other}`);
  const vpn = await visitor({ ip: HOSTING_IP, ua: chrome(150) });
  await claim(`lead:${vpn}`, "asn:64500");
  expect(await anchorOf(`lead:${vpn}`)).toBe(`lead:${vpn}`);
});

it("goes back to the network pools with one value", async () => {
  const strangers = [
    await signUp({ ip: HOSTING_IP, ua: chrome(111) }),
    await signUp({ ip: HOSTING_IP, ua: chrome(112) }),
  ];
  await setRule("hours");
  for (const { member } of strangers) {
    expect(await anchorOf(member)).toBe("asn:64500");
  }
  await setRule("plan");
  for (const { member } of strangers) {
    expect(await anchorOf(member)).toBe(member);
  }
});
