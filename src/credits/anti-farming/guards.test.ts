/** Free-credit sharing, network data, observability and newsletter eligibility. */

import { gzipSync } from "node:zlib";

import { and, eq, inArray, like } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  buildAsnTable,
  decodeAsnTable,
  encodeAsnTable,
  lookupHostingAsn,
} from "@/leads/geo/asn/compact";
import { isHostingAsn } from "@/leads/geo/asn/hosting-asns";
import { ASN_SOURCE_ID, hostingAsnForIp } from "@/leads/geo/asn/lookup";
import { geoIpDatabases } from "@/leads/geo/db";
import { storeAsnRelease } from "@/leads/geo/update/repository";
import { NewsletterCreditOffer } from "@/newsletter/credit-bonus/enum";
import { scopedTranslation as creditBonusTranslation } from "@/newsletter/credit-bonus/i18n";
import { NewsletterCreditBonusRepository } from "@/newsletter/credit-bonus/repository";
import { newsletterSubscriptions } from "@/newsletter/db";
import { NewsletterSubscriptionStatus } from "@/newsletter/enum";
import { FREE_CREDIT_ALLOWANCE } from "@/products/constants";

import { creditPacks, creditWallets } from "../db";
import { CreditPackType } from "../enum";
import { scopedTranslation } from "../i18n";
import { CreditRepository } from "../repository";
import { shouldSendBurstAlert } from "./alerts";
import {
  BURST_ALERT_COOLDOWN_HOURS,
  BURST_ALERT_THRESHOLD,
  FREE_POOL_CLAIMS_START,
  NEWSLETTER_BONUS_CLAIMS_START,
} from "./config";
import { antiFarmingEvents, freePoolClaims } from "./db";
import {
  type FreePoolGuards,
  isNewsletterBonusNetworkLimited,
  resolveAccountFreeAccess,
  resolveNewsletterBonus,
} from "./quota";
import { resolveRelatedFreePool } from "./related-pool";
import { hasRandomPlusTag } from "./signup-signals";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const accountBase =
  FREE_CREDIT_ALLOWANCE.guest + FREE_CREDIT_ALLOWANCE.signedIn;
const TIMEOUT_MS = 90_000;
const ALL_GUARDS: FreePoolGuards = {
  asnBudget: true,
  ipLink: "ip",
  newsletterNetwork: true,
};

/** Test hosting ASN (private-use range) and its fixture network */
const TEST_ASN = 4_200_000_123;
const ASN_KEY = `asn:${String(TEST_ASN)}`;
const ASN_FIXTURE_CSV = [
  '1.0.0.0,1.0.0.255,13335,"Cloudflare, Inc."',
  '100.200.0.0,100.201.255.255,64999,"Test Residential ISP"',
  `198.18.0.0,198.19.255.255,${String(TEST_ASN)},"Farm Test Hosting Ltd"`,
  '2001:db8::,2001:db8:ffff:ffff:ffff:ffff:ffff:ffff,64998,"Test Datacenter GmbH"',
].join("\n");

const createdUserIds: string[] = [];
const createdEmails: string[] = [];
const subnets: string[] = [];
let savedAsnRow: typeof geoIpDatabases.$inferSelect | undefined;

function rand(n: number): number {
  return Math.floor(Math.random() * n);
}

/** Fresh residential /24 (fixture: not hosting) */
function homeNet(): string {
  const net = `100.${String(200 + rand(2))}.${String(rand(250))}`;
  subnets.push(`${net}.0/24`);
  return net;
}

/** Fresh /24 inside the test hosting ASN */
function hostingNet(): string {
  const net = `198.${String(18 + rand(2))}.${String(rand(250))}`;
  subnets.push(`${net}.0/24`);
  return net;
}

function postCutoff(): Date {
  return new Date(
    Math.max(Date.now(), FREE_POOL_CLAIMS_START.getTime() + 3_600_000),
  );
}

/** A verified account created under the anti-farming rules, signed up from `ip` with `userAgent` */
async function account(
  tag: string,
  ip: string,
  userAgent: string,
): Promise<JwtPrivatePayloadType> {
  const email = `guards-${tag}-${String(Date.now())}-${String(rand(1e6))}@example-test.invalid`;
  createdEmails.push(email);
  const created = await createTestUser(email);
  expect(created.success, JSON.stringify(created)).toBe(true);
  if (!created.success || created.data.user.isPublic) {
    throw new Error("test user creation failed");
  }
  const user = created.data.user;
  createdUserIds.push(user.id);
  await db
    .update(users)
    .set({ createdAt: postCutoff(), emailVerified: true })
    .where(eq(users.id, user.id));
  const linked = await db
    .select({ leadId: userLeadLinks.leadId })
    .from(userLeadLinks)
    .where(eq(userLeadLinks.userId, user.id));
  await db
    .update(leads)
    .set({ ipAddress: ip, userAgent })
    .where(
      inArray(
        leads.id,
        linked.map((l) => l.leadId),
      ),
    );
  return user;
}

async function freeBalance(user: JwtPrivatePayloadType): Promise<number> {
  const res = await CreditRepository.getBalance(user, logger, t, defaultLocale);
  expect(res.success, JSON.stringify(res)).toBe(true);
  return res.success ? res.data.free : -1;
}

async function buyPack(user: JwtPrivatePayloadType): Promise<void> {
  await freeBalance(user);
  const [wallet] = await db
    .select({ id: creditWallets.id })
    .from(creditWallets)
    .where(eq(creditWallets.userId, user.id))
    .limit(1);
  expect(wallet).toBeDefined();
  await db.insert(creditPacks).values({
    walletId: wallet?.id ?? "",
    originalAmount: 100,
    remaining: 100,
    type: CreditPackType.PERMANENT,
  });
}

async function confirmNewsletter(
  user: JwtPrivatePayloadType,
  confirmedAt: Date,
): Promise<void> {
  const email = `guards-nl-${String(Date.now())}-${String(rand(1e6))}@example-test.invalid`;
  createdEmails.push(email);
  await db.insert(newsletterSubscriptions).values({
    email,
    userId: user.id,
    leadId: user.leadId,
    status: NewsletterSubscriptionStatus.SUBSCRIBED,
    confirmedAt,
  });
}

async function eventCount(
  kind: "related_pool_link" | "newsletter_network_limit",
  subnet: string,
): Promise<number> {
  const rows = await db
    .select({ id: antiFarmingEvents.id })
    .from(antiFarmingEvents)
    .where(
      and(
        eq(antiFarmingEvents.subnet, subnet),
        eq(antiFarmingEvents.kind, kind),
      ),
    );
  return rows.length;
}

async function clearAsnClaims(): Promise<void> {
  await db.delete(freePoolClaims).where(eq(freePoolClaims.subnet, ASN_KEY));
  await db
    .delete(antiFarmingEvents)
    .where(eq(antiFarmingEvents.subnet, ASN_KEY));
}

beforeAll(async () => {
  [savedAsnRow] = await db
    .select()
    .from(geoIpDatabases)
    .where(eq(geoIpDatabases.id, ASN_SOURCE_ID));
  await storeAsnRelease("test-fixture", gzipSync(ASN_FIXTURE_CSV));
  await clearAsnClaims();
}, TIMEOUT_MS);

afterAll(async () => {
  if (createdEmails.length > 0) {
    await db
      .delete(newsletterSubscriptions)
      .where(inArray(newsletterSubscriptions.email, createdEmails));
  }
  for (const id of createdUserIds) {
    await db
      .delete(freePoolClaims)
      .where(eq(freePoolClaims.poolKey, `user:${id}`));
    await deleteTestUser(id);
  }
  for (const subnet of subnets) {
    await db.delete(freePoolClaims).where(eq(freePoolClaims.subnet, subnet));
    await db
      .delete(antiFarmingEvents)
      .where(eq(antiFarmingEvents.subnet, subnet));
  }
  await clearAsnClaims();
  await db
    .delete(freePoolClaims)
    .where(like(freePoolClaims.subnet, "asn:4200000123%"));
  if (savedAsnRow) {
    await db
      .update(geoIpDatabases)
      .set({
        version: savedAsnRow.version,
        data: savedAsnRow.data,
        v4Ranges: savedAsnRow.v4Ranges,
        v6Ranges: savedAsnRow.v6Ranges,
        updatedAt: new Date(),
      })
      .where(eq(geoIpDatabases.id, ASN_SOURCE_ID));
  } else {
    await db.delete(geoIpDatabases).where(eq(geoIpDatabases.id, ASN_SOURCE_ID));
  }
  const { invalidateAsnCache } = await import("@/leads/geo/asn/lookup");
  invalidateAsnCache();
}, TIMEOUT_MS);

describe("hosting ASN table", () => {
  it("keeps only hosting ranges and round-trips", async () => {
    const table = await buildAsnTable(ASN_FIXTURE_CSV);
    const decoded = decodeAsnTable(encodeAsnTable(table));
    expect(decoded).not.toBeNull();
    if (!decoded) {
      return;
    }
    expect(lookupHostingAsn(decoded, "198.18.4.20")).toBe(TEST_ASN);
    expect(lookupHostingAsn(decoded, "198.19.255.255")).toBe(TEST_ASN);
    expect(lookupHostingAsn(decoded, "198.20.0.1")).toBeNull();
    expect(lookupHostingAsn(decoded, "100.200.3.4")).toBeNull();
    // Consumer relay (WARP / Private Relay) is never hosting
    expect(lookupHostingAsn(decoded, "1.0.0.1")).toBeNull();
    expect(lookupHostingAsn(decoded, "2001:db8:1::5")).toBe(64998);
    expect(lookupHostingAsn(decoded, "not-an-ip")).toBeNull();
    expect(decodeAsnTable(new Uint8Array([1, 2, 3]))).toBeNull();
  });

  it("classifies list, curated and keyword networks, never consumer relays", () => {
    // bad-asn-list: OVH, Mullvad (31173 Services AB)
    expect(isHostingAsn(16276, "OVH SAS")).toBe(true);
    expect(isHostingAsn(39351, "31173 Services AB")).toBe(true);
    // curated from the 2026-11-27 farm
    expect(isHostingAsn(203087, "PE Fedinyak Sergey Vyacheslavovich")).toBe(
      true,
    );
    expect(isHostingAsn(64000, "Example VPS House LLC")).toBe(true);
    expect(isHostingAsn(13335, "Cloudflare, Inc.")).toBe(false);
    expect(isHostingAsn(3320, "Deutsche Telekom AG")).toBe(false);
    expect(isHostingAsn(7922, "Comcast Cable Communications, LLC")).toBe(false);
  });

  it("resolves through the stored release", async () => {
    expect(await hostingAsnForIp("198.18.9.9", logger)).toBe(TEST_ASN);
    expect(await hostingAsnForIp("100.200.9.9", logger)).toBeNull();
    expect(await hostingAsnForIp(null, logger)).toBeNull();
  });
});

describe("log-only signals and alert decision", () => {
  it("random plus-tag only on big providers, random shape, 8+ chars", () => {
    expect(hasRandomPlusTag("y.a.va+8vn5azotz6@gmail.com")).toBe(true);
    expect(hasRandomPlusTag("clutter8980+labm8m8pw8@hotmail.com")).toBe(true);
    expect(hasRandomPlusTag("des+gu637k513i@outlook.fr")).toBe(true);
    expect(hasRandomPlusTag("max+shopping@gmail.com")).toBe(false);
    expect(hasRandomPlusTag("max+bxlnkbvmqd@hotmail.com")).toBe(true);
    expect(hasRandomPlusTag("max+oudzqhb3ca@hotmail.com")).toBe(true);
    expect(hasRandomPlusTag("max+newsletter2026@gmail.com")).toBe(false);
    expect(hasRandomPlusTag("max+giveupalready@gmail.com")).toBe(false);
    expect(hasRandomPlusTag("max+20261109@proton.me")).toBe(false);
    expect(hasRandomPlusTag("max+ab12@gmail.com")).toBe(false);
    expect(hasRandomPlusTag("max+8vn5azotz6@company.example")).toBe(false);
    expect(hasRandomPlusTag("max@gmail.com")).toBe(false);
  });

  it("alerts at the threshold, then waits for the cooldown", () => {
    const now = new Date("2026-11-27T21:12:00Z");
    expect(
      shouldSendBurstAlert({
        eventsInWindow: BURST_ALERT_THRESHOLD - 1,
        lastAlertAt: null,
        now,
      }),
    ).toBe(false);
    expect(
      shouldSendBurstAlert({
        eventsInWindow: BURST_ALERT_THRESHOLD,
        lastAlertAt: null,
        now,
      }),
    ).toBe(true);
    expect(
      shouldSendBurstAlert({
        eventsInWindow: 50,
        lastAlertAt: new Date(now.getTime() - 3_600_000),
        now,
      }),
    ).toBe(false);
    expect(
      shouldSendBurstAlert({
        eventsInWindow: 50,
        lastAlertAt: new Date(
          now.getTime() - BURST_ALERT_COOLDOWN_HOURS * 3_600_000,
        ),
        now,
      }),
    ).toBe(true);
  });
});

describe("related accounts", () => {
  it(
    "shares the remaining free allowance and keeps purchased credits private",
    async () => {
      const net = homeNet();
      const first = await account("link-first", `${net}.20`, "firefox-ua");
      expect(await freeBalance(first)).toBe(accountBase);
      const second = await account("link-second", `${net}.20`, "chrome-ua");
      expect(await resolveAccountFreeAccess(second.id)).toBe("active");
      expect(await freeBalance(second)).toBe(accountBase);
      const firstDebit = await CreditRepository.deductCreditsForFeature(
        first,
        7,
        "related-free-test",
        logger,
        t,
        defaultLocale,
      );
      expect(firstDebit.success).toBe(true);
      expect(await freeBalance(second)).toBe(accountBase - 7);
      const secondDebit = await CreditRepository.deductCreditsForFeature(
        second,
        4,
        "related-free-test",
        logger,
        t,
        defaultLocale,
      );
      expect(secondDebit.success).toBe(true);
      expect(await freeBalance(first)).toBe(accountBase - 11);
      expect(await eventCount("related_pool_link", `${net}.0/24`)).toBe(1);
      await buyPack(second);
      const buyer = await CreditRepository.getBalance(
        second,
        logger,
        t,
        defaultLocale,
      );
      const peer = await CreditRepository.getBalance(
        first,
        logger,
        t,
        defaultLocale,
      );
      expect(buyer.success && buyer.data.permanent).toBe(100);
      expect(peer.success && peer.data.permanent).toBe(0);
    },
    TIMEOUT_MS,
  );

  it(
    "shares related signups across hosting subnets and leaves unrelated residential signups independent",
    async () => {
      const first = await account(
        "asn-first",
        `${hostingNet()}.10`,
        "same-vpn-browser",
      );
      const second = await account(
        "asn-second",
        `${hostingNet()}.20`,
        "same-vpn-browser",
      );
      const unrelated = await account(
        "residential",
        `${homeNet()}.40`,
        "different-browser",
      );
      const a = await resolveRelatedFreePool(`user:${first.id}`, logger);
      const b = await resolveRelatedFreePool(`user:${second.id}`, logger);
      const c = await resolveRelatedFreePool(`user:${unrelated.id}`, logger);
      expect(a?.anchor).toBe(`user:${first.id}`);
      expect(b?.anchor).toBe(a?.anchor);
      expect(c?.anchor).toBe(`user:${unrelated.id}`);
    },
    TIMEOUT_MS,
  );

  it(
    "does not inherit old refusals or rollover membership at the next monthly refill",
    async () => {
      const user = await account(
        "old-refusal",
        `${homeNet()}.41`,
        "legacy-browser",
      );
      await db.insert(freePoolClaims).values({
        kind: "account_revoked",
        subnet: "test",
        period: "2026-11",
        poolKey: `user:${user.id}`,
        granted: false,
      });
      expect(await resolveAccountFreeAccess(user.id)).toBe("active");
      expect(await freeBalance(user)).toBe(accountBase);
      const now = new Date();
      expect(
        await resolveRelatedFreePool(
          `user:${user.id}`,
          logger,
          new Date(now.getFullYear(), now.getMonth() + 1, 15),
        ),
      ).toBeNull();
    },
    TIMEOUT_MS,
  );
});

describe("newsletter bonus per network", () => {
  it(
    "one new bonus per network per month; earlier confirmations keep theirs",
    async () => {
      const net = homeNet();
      const afterStart = new Date(
        Math.max(Date.now(), NEWSLETTER_BONUS_CLAIMS_START.getTime() + 60_000),
      );
      const first = await account("nl-a", `${net}.70`, "nl-browser-a");
      await confirmNewsletter(first, afterStart);
      expect(await freeBalance(first)).toBe(
        accountBase + FREE_CREDIT_ALLOWANCE.newsletterBonus,
      );

      const second = await account("nl-b", `${net}.71`, "nl-browser-b");
      await confirmNewsletter(second, afterStart);
      expect(await freeBalance(second)).toBe(accountBase);
      expect(await eventCount("newsletter_network_limit", `${net}.0/24`)).toBe(
        1,
      );
      // The bonus UI can tell the refused account why (not "active")
      expect(await isNewsletterBonusNetworkLimited(second.id)).toBe(true);
      expect(await isNewsletterBonusNetworkLimited(first.id)).toBe(false);
      const bonusT = creditBonusTranslation.scopedT(defaultLocale).t;
      const offerOf = async (
        user: JwtPrivatePayloadType,
      ): Promise<string | undefined> => {
        const res = await NewsletterCreditBonusRepository.getOffer(
          user,
          logger,
          bonusT,
        );
        return res.success ? res.data.offer : undefined;
      };
      expect(await offerOf(second)).toBe(NewsletterCreditOffer.NETWORK_LIMIT);
      expect(await offerOf(first)).toBe(NewsletterCreditOffer.ACTIVE);
      // FREE_NEWSLETTER_NETWORK_MODE=off: any confirmed account gets it
      const off: FreePoolGuards = { ...ALL_GUARDS, newsletterNetwork: false };
      expect(
        await resolveNewsletterBonus(
          { userId: second.id, leadIds: [second.leadId] },
          logger,
          off,
        ),
      ).toBe(true);
      expect(
        await isNewsletterBonusNetworkLimited(second.id, new Date(), off),
      ).toBe(false);

      // Confirmed before the rule started: grandfathered
      const legacy = await account("nl-c", `${net}.72`, "nl-browser-c");
      await confirmNewsletter(
        legacy,
        new Date(NEWSLETTER_BONUS_CLAIMS_START.getTime() - 3_600_000),
      );
      expect(await freeBalance(legacy)).toBe(
        accountBase + FREE_CREDIT_ALLOWANCE.newsletterBonus,
      );
    },
    TIMEOUT_MS,
  );
});
