/** Free-credit sharing, network data, observability and newsletter eligibility. */

import { setSystemTime } from "bun:test";

import { and, eq, inArray, like, or } from "drizzle-orm";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
} from "next-vibe/identity/auth/types";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { createAnonymousLead } from "next-vibe/identity/lead/middleware-ops";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  buildAsnTable,
  decodeAsnTable,
  encodeAsnTable,
  lookupHostingAsn,
  lookupHostingSubnetAsn,
} from "@/leads/geo/asn/compact";
import { isHostingAsn } from "@/leads/geo/asn/hosting-asns";
import { hostingAsnForIp, hostingIdentityLookup } from "@/leads/geo/asn/lookup";
import { NewsletterCreditOffer } from "@/newsletter/credit-bonus/enum";
import { scopedTranslation as creditBonusTranslation } from "@/newsletter/credit-bonus/i18n";
import { NewsletterCreditBonusRepository } from "@/newsletter/credit-bonus/repository";
import { newsletterSubscriptions } from "@/newsletter/db";
import { NewsletterSubscriptionStatus } from "@/newsletter/enum";
import { paymentRefunds, paymentTransactions } from "@/payment/db";
import { PaymentProvider, PaymentStatus, RefundStatus } from "@/payment/enum";
import { FREE_CREDIT_ALLOWANCE } from "@/products/constants";
import { setMxResolverForTests } from "@/user/public/signup/disposable-mx";
import * as models from "@/vibe/agent/models/models";

import { creditPacks, creditTransactions, creditWallets } from "../db";
import { CreditPackType, CreditTransactionType } from "../enum";
import { scopedTranslation } from "../i18n";
import { scopedTranslation as publicCapTranslation } from "../public-cap/i18n";
import { PublicCapRepository } from "../public-cap/repository";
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
import { hasRandomPlusTag, recordSignupSignals } from "./signup-signals";

// These cases count whole credits; free credits keeping the price from before
// the paid price ramp has its own test (free-tier-ramp.test.ts).
const listedPrice = vi
  .spyOn(models, "getFreeTierCreditRatio")
  .mockReturnValue(1);
afterAll(() => listedPrice.mockRestore());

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
  `100.202.0.0,100.203.255.255,${String(TEST_ASN)},"Farm Test Hosting Ltd"`,
  '2001:db8::,2001:db8:ffff:ffff:ffff:ffff:ffff:ffff,64998,"Test Datacenter GmbH"',
].join("\n");

const createdUserIds: string[] = [];
const createdLeadIds: string[] = [];
const createdEmails: string[] = [];
const subnets: string[] = [];

function rand(n: number): number {
  return Math.floor(Math.random() * n);
}

/** Suffix for test user agents: accounts left behind by an earlier run on
 * this DB (same name + browser within 30 min) must never join this run's pools. */
const RUN_UA = `run-${String(Date.now())}-${String(rand(1e6))}`;

/**
 * Fresh /24 networks, never the same one twice in a run. Drawn at random they
 * collided: with about 30 accounts over 500 networks, one run in three put two
 * unrelated accounts on one network, and the pool they shared made the
 * counts and anchors of a later case wrong. The run starts at a random
 * network and takes the next one each time, and it passes over networks that
 * still hold events or claims of a run that was killed before its cleanup: the
 * newsletter case counted such an event as its own (2026-12-28).
 */
const NETWORKS_PER_KIND = 500;
const leftoverNetworks = new Set<string>();
const nextNetwork = (() => {
  const used = { home: 0, hosting: 0 };
  const start = {
    home: rand(NETWORKS_PER_KIND),
    hosting: rand(NETWORKS_PER_KIND),
  };
  const firstOctets = { home: 200, hosting: 202 };
  return (kind: keyof typeof used): string => {
    while (used[kind] < NETWORKS_PER_KIND) {
      const index = (start[kind] + used[kind]) % NETWORKS_PER_KIND;
      used[kind] += 1;
      const net = `100.${String(firstOctets[kind] + (index % 2))}.${String(Math.floor(index / 2))}`;
      if (!leftoverNetworks.has(`${net}.0/24`)) {
        subnets.push(`${net}.0/24`);
        return net;
      }
    }
    throw new Error(
      `more than ${String(NETWORKS_PER_KIND)} ${kind} networks in one run`,
    );
  };
})();

/** Fresh residential /24 (fixture: not hosting) */
function homeNet(): string {
  return nextNetwork("home");
}

/** Fresh /24 inside the test hosting ASN. A public range: the SSRF guard
 * counts 198.18.0.0/15 (benchmarking) as private, and free-pool linking
 * ignores private addresses. */
function hostingNet(): string {
  return nextNetwork("hosting");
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
  domain = "example-test.invalid",
  address?: string,
): Promise<JwtPrivatePayloadType> {
  const email =
    address ??
    `guards-${tag}-${String(Date.now())}-${String(rand(1e6))}@${domain}`;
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
    .set({ ipAddress: ip, userAgent: `${userAgent} ${RUN_UA}` })
    .where(
      inArray(
        leads.id,
        linked.map((l) => l.leadId),
      ),
    );
  return user;
}

async function freeBalance(user: JwtPayloadType): Promise<number> {
  const res = await CreditRepository.getBalance(user, logger, t, defaultLocale);
  expect(res.success, JSON.stringify(res)).toBe(true);
  return res.success ? res.data.free : -1;
}

async function visit(ip: string): Promise<JwtPayloadType> {
  const leadId = await createAnonymousLead(
    { ipAddress: ip, userAgent: crypto.randomUUID() },
    defaultLocale,
    logger,
  );
  createdLeadIds.push(leadId);
  return { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] };
}

async function debit(user: JwtPayloadType, amount: number): Promise<boolean> {
  const result = await CreditRepository.deductCreditsForFeature(
    user,
    amount,
    "related-hosting-test",
    logger,
    t,
    defaultLocale,
  );
  return result.success;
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
  kind: "related_pool_link" | "newsletter_network_limit" | "duplicate_email",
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
  // In this process only: the dev database holds the real network table, which
  // the dev server reads and which takes precedence over any stored fixture.
  // Reading a stored release is covered by card-identity/network.test.ts.
  globalThis.__vibeIpNetworkCache = {
    table: decodeAsnTable(encodeAsnTable(await buildAsnTable(ASN_FIXTURE_CSV))),
    feeds: new Map(),
    orderedFeeds: [],
    versions: new Map(),
    checkedAt: Number.POSITIVE_INFINITY,
    loading: null,
  };
  const [events, claims] = await Promise.all([
    db
      .selectDistinct({ subnet: antiFarmingEvents.subnet })
      .from(antiFarmingEvents)
      .where(like(antiFarmingEvents.subnet, "100.20_.%")),
    db
      .selectDistinct({ subnet: freePoolClaims.subnet })
      .from(freePoolClaims)
      .where(like(freePoolClaims.subnet, "100.20_.%")),
  ]);
  for (const { subnet } of [...events, ...claims]) {
    if (subnet) {
      leftoverNetworks.add(subnet);
    }
  }
  // A killed run leaves its hosting visitors behind; their free usage would
  // count into this run's pool.
  await db
    .delete(leads)
    .where(
      or(
        like(leads.ipAddress, "100.202.%"),
        like(leads.ipAddress, "100.203.%"),
      ),
    );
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
  if (createdLeadIds.length > 0) {
    await db.delete(leads).where(inArray(leads.id, createdLeadIds));
    await db.delete(freePoolClaims).where(
      inArray(
        freePoolClaims.poolKey,
        createdLeadIds.map((id) => `lead:${id}`),
      ),
    );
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
  globalThis.__vibeIpNetworkCache = undefined;
}, TIMEOUT_MS);

describe("hosting ASN table", () => {
  it("maps both probe subnets to one ASN with the offline fallback", async () => {
    const lookup = await hostingIdentityLookup(logger, false);
    expect(lookup("92.223.71.118")).toBe(199524);
    expect(lookup("95.85.94.31")).toBe(199524);
    expect(lookup("92.223.71.200")).toBe(199524);
  });

  it("resolves a /24 gap to the one hosting ASN in the prefix", async () => {
    const table = await buildAsnTable(
      '198.18.25.32,198.18.25.63,4200000123,"Test Hosting"',
    );
    expect(lookupHostingAsn(table, "198.18.25.80")).toBeNull();
    expect(lookupHostingSubnetAsn(table, "198.18.25.80")).toBe(TEST_ASN);
    expect(lookupHostingSubnetAsn(table, "198.18.26.80")).toBeNull();
  });

  it("keeps only hosting ranges and round-trips", async () => {
    const table = await buildAsnTable(ASN_FIXTURE_CSV);
    const decoded = decodeAsnTable(encodeAsnTable(table));
    expect(decoded).not.toBeNull();
    if (!decoded) {
      return;
    }
    expect(lookupHostingAsn(decoded, "100.202.4.20")).toBe(TEST_ASN);
    expect(lookupHostingAsn(decoded, "100.203.255.255")).toBe(TEST_ASN);
    expect(lookupHostingAsn(decoded, "100.204.0.1")).toBeNull();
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

  it("resolves through the loaded table", async () => {
    expect(await hostingAsnForIp("100.202.9.9", logger)).toBe(TEST_ASN);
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
  // These tests are about pool membership, not the platform-wide daily free
  // cap: the shared test database's cap pool is whatever other tests and dev
  // traffic left today, and its end-of-day taper refused the debits here.
  const { t: capT } = publicCapTranslation.scopedT(defaultLocale);
  beforeAll(() => {
    vi.spyOn(PublicCapRepository, "gate").mockImplementation((params) =>
      Promise.resolve(
        success({
          remaining: params.expectedCost,
          limitMessage: capT("repository.capUnavailable"),
        }),
      ),
    );
    vi.spyOn(PublicCapRepository, "incrementSpend").mockResolvedValue(
      undefined,
    );
  });
  afterAll(() => {
    vi.restoreAllMocks();
  });

  it(
    "shows and spends a clean payer's own free balance on an exhausted mail pool",
    async () => {
      const peer = await account(
        "mail-peer",
        `${homeNet()}.61`,
        "peer-browser",
      );
      const payer = await account(
        "mail-payer",
        `${homeNet()}.62`,
        "payer-browser",
      );
      const anchor = `mx-fwd:${crypto.randomUUID()}`;
      const now = new Date();
      const period = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
      await db.insert(freePoolClaims).values(
        [peer, payer].map<typeof freePoolClaims.$inferInsert>(({ id }) => ({
          kind: "related",
          subnet: anchor,
          period,
          poolKey: `user:${id}`,
          granted: true,
        })),
      );
      expect(await debit(peer, accountBase)).toBe(true);
      expect(await freeBalance(payer)).toBe(0);

      const paymentId = crypto.randomUUID();
      try {
        await db.insert(paymentTransactions).values({
          id: paymentId,
          userId: payer.id,
          provider: PaymentProvider.STRIPE,
          status: PaymentStatus.SUCCEEDED,
          amount: "5",
          currency: "USD",
        });
        expect(await freeBalance(payer)).toBe(accountBase);
        expect(await debit(payer, 1)).toBe(true);
        expect(await freeBalance(payer)).toBe(accountBase - 1);
        expect(await freeBalance(peer)).toBe(0);
        await db.insert(paymentRefunds).values({
          transactionId: paymentId,
          userId: payer.id,
          providerRefundId: crypto.randomUUID(),
          status: RefundStatus.SUCCEEDED,
          amount: "1",
          currency: "USD",
        });
        expect(await freeBalance(payer)).toBe(0);
        expect(await debit(payer, 1)).toBe(false);
      } finally {
        await db
          .delete(paymentTransactions)
          .where(eq(paymentTransactions.id, paymentId));
      }
    },
    TIMEOUT_MS,
  );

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
    "shares unrelated browsers and older signups across hosting subnets after refill",
    async () => {
      const first = await account(
        "asn-first",
        `${hostingNet()}.10`,
        "first-vpn-browser",
      );
      await db
        .update(users)
        .set({ createdAt: new Date(Date.now() - 24 * 3_600_000) })
        .where(eq(users.id, first.id));
      const second = await account(
        "asn-second",
        `${hostingNet()}.20`,
        "second-vpn-browser",
      );
      const unrelated = await account(
        "residential",
        `${homeNet()}.40`,
        "different-browser",
      );
      const a = await resolveRelatedFreePool(`user:${first.id}`, logger);
      const b = await resolveRelatedFreePool(`user:${second.id}`, logger);
      const c = await resolveRelatedFreePool(`user:${unrelated.id}`, logger);
      expect(a?.anchor).toBe(ASN_KEY);
      expect(b?.anchor).toBe(a?.anchor);
      expect(c?.anchor).toBe(`user:${unrelated.id}`);
      const now = new Date();
      const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 15);
      for (const user of [first, second]) {
        expect(
          (await resolveRelatedFreePool(`user:${user.id}`, logger, nextMonth))
            ?.anchor,
        ).toBe(ASN_KEY);
      }
    },
    TIMEOUT_MS,
  );

  it(
    "shares one pool across rotating own-MX domains signed up from unrelated networks",
    async () => {
      const mxIp = `203.0.113.${String(1 + rand(250))}`;
      const tag = String(rand(1e6));
      const farmA = `farm-a-${tag}.example`;
      const farmB = `farm-b-${tag}.example`;
      const mainstream = `mainstream-${tag}.example`;
      setMxResolverForTests(
        async (domain) =>
          domain === mainstream
            ? ["alt1.aspmx.l.google.com"]
            : domain === farmA || domain === farmB
              ? [`mail.${domain}`]
              : [],
        async (host) =>
          host === `mail.${farmA}` ||
          host === `mail.${farmB}` ||
          host === "alt1.aspmx.l.google.com"
            ? [mxIp]
            : [],
      );
      try {
        const firstNet = homeNet();
        const first = await account(
          "mx-first",
          `${firstNet}.11`,
          "ua-1",
          farmA,
        );
        const second = await account(
          "mx-second",
          `${homeNet()}.12`,
          "ua-2",
          farmB,
        );
        const other = await account(
          "mx-mainstream",
          `${homeNet()}.13`,
          "ua-3",
          mainstream,
        );
        const a = await resolveRelatedFreePool(`user:${first.id}`, logger);
        const b = await resolveRelatedFreePool(`user:${second.id}`, logger);
        const c = await resolveRelatedFreePool(`user:${other.id}`, logger);
        expect(a?.anchor).toBe(`mx:${mxIp}`);
        expect(b?.anchor).toBe(`mx:${mxIp}`);
        expect(c?.anchor).toBe(`user:${other.id}`);
        expect(await debit(first, 6)).toBe(true);
        expect(await freeBalance(second)).toBe(accountBase - 6);
        expect(await freeBalance(other)).toBe(accountBase);
      } finally {
        setMxResolverForTests(null);
        await db
          .delete(freePoolClaims)
          .where(eq(freePoolClaims.subnet, `mx:${mxIp}`));
      }
    },
    TIMEOUT_MS,
  );

  it(
    "pools provisioned visitors and verified signups, including prior debits, without affecting paid credits",
    async () => {
      await clearAsnClaims();
      const net = hostingNet();
      const oldGuest = await visit(`${homeNet()}.50`);
      expect(await debit(oldGuest, 4)).toBe(true);
      // Simulate wallet usage from before its network was classified.
      await db
        .update(leads)
        .set({ ipAddress: `${net}.50` })
        .where(eq(leads.id, oldGuest.leadId));

      const visitors = await Promise.all(
        Array.from({ length: 5 }, (_, i) => visit(`${net}.${String(i + 60)}`)),
      );
      // The provisioning path records a signal before any of these visitors
      // opens the credit balance. Poll only the asynchronous DB side effect.
      let signals = 0;
      for (let i = 0; i < 80 && signals < visitors.length; i++) {
        signals = await eventCount("related_pool_link", `${net}.0/24`);
        if (signals < visitors.length) {
          await Bun.sleep(25);
        }
      }
      expect(signals).toBe(visitors.length);
      const [first, second] = visitors;
      expect(first).toBeDefined();
      expect(second).toBeDefined();
      if (!first || !second) {
        return;
      }
      expect(await freeBalance(first)).toBe(16);
      expect(await freeBalance(second)).toBe(16);

      const signup = await account(
        "mixed-hosting",
        `${hostingNet()}.80`,
        "signup-browser",
      );
      expect(await freeBalance(signup)).toBe(accountBase - 4);
      const [leadWallet] = await db
        .select()
        .from(creditWallets)
        .where(eq(creditWallets.leadId, signup.leadId))
        .limit(1);
      expect(leadWallet).toBeDefined();
      if (!leadWallet) {
        return;
      }
      await db.insert(creditTransactions).values({
        walletId: leadWallet.id,
        amount: -4,
        type: CreditTransactionType.USAGE,
        balanceAfter: accountBase - 4,
        freePeriodId: leadWallet.freePeriodId,
        metadata: {
          cost: 4,
          freeCreditsUsed: 4,
          packCreditsUsed: 0,
          signupCarryover: true,
        },
      });
      expect(await freeBalance(signup)).toBe(accountBase - 4);
      expect(
        (await Promise.all([debit(first, 10), debit(second, 10)])).filter(
          Boolean,
        ),
      ).toHaveLength(1);
      expect(await freeBalance(signup)).toBe(accountBase - 14);
      expect(await freeBalance(first)).toBe(6);

      const hold = await CreditRepository.reserveModelRequest(
        {
          user: signup,
          apiProvider: undefined,
          model: ChatModelId.GLM_5_3_FLASH,
          desired: 6,
          minimum: 6,
        },
        logger,
        t,
        defaultLocale,
      );
      expect(hold.success && hold.data.granted).toBe(6);
      try {
        expect(await debit(second, 1)).toBe(false);
      } finally {
        if (hold.success && hold.data.holdId) {
          await CreditRepository.releaseCreditHolds([hold.data.holdId], logger);
        }
      }
      expect(await debit(signup, accountBase - 14)).toBe(true);
      expect(await freeBalance(second)).toBe(0);
      expect(await freeBalance(signup)).toBe(0);
      await buyPack(signup);
      expect(await debit(signup, 3)).toBe(true);
      const paid = await CreditRepository.getBalance(
        signup,
        logger,
        t,
        defaultLocale,
      );
      const peer = await CreditRepository.getBalance(
        second,
        logger,
        t,
        defaultLocale,
      );
      expect(paid.success && paid.data.permanent).toBe(97);
      expect(peer.success && peer.data.total).toBe(0);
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
      // The next month starts a pool of its own, not last month's membership.
      const nextPool = await resolveRelatedFreePool(
        `user:${user.id}`,
        logger,
        new Date(now.getFullYear(), now.getMonth() + 1, 15),
      );
      expect(nextPool?.anchor).toBe(`user:${user.id}`);
    },
    TIMEOUT_MS,
  );
  it(
    "shares one allowance after every refill, with fresh credits and one newsletter bonus",
    async () => {
      const net = homeNet();
      const first = await account("refill-a", `${net}.81`, "refill-browser");
      const second = await account("refill-b", `${net}.82`, "refill-browser");
      await confirmNewsletter(first, new Date());
      await confirmNewsletter(second, new Date());
      const bonus = accountBase + FREE_CREDIT_ALLOWANCE.newsletterBonus;
      const today = new Date();
      try {
        for (const now of [
          undefined,
          new Date(today.getFullYear(), today.getMonth() + 1, 1),
          new Date(today.getFullYear(), today.getMonth() + 2, 1),
        ]) {
          setSystemTime(now);
          // Full again: nothing spent before the refill counts.
          expect(await freeBalance(first)).toBe(bonus);
          // The second one can get its own bonus in a later month; together
          // they still spend no more than one allowance with one bonus.
          const allowance = await freeBalance(second);
          expect(allowance).toBeLessThanOrEqual(bonus);
          expect(await debit(first, 30)).toBe(true);
          expect(await freeBalance(first)).toBe(bonus - 30);
          expect(await freeBalance(second)).toBe(allowance - 30);
          expect(await debit(first, bonus - 30)).toBe(true);
          expect(await freeBalance(first)).toBe(0);
          expect(await freeBalance(second)).toBe(0);
        }
      } finally {
        setSystemTime();
      }
    },
    TIMEOUT_MS,
  );

  it(
    "reconciles free spend when Gmail aliases already have separate account pools",
    async () => {
      const local = `guardsalias${String(Date.now())}${String(rand(1e6))}`;
      const net = homeNet();
      const first = await account("gmail-first", `${net}.24`, "gmail-ua-1");
      const second = await account(
        "gmail-second",
        `${homeNet()}.25`,
        "gmail-ua-2",
      );
      for (const user of [first, second]) {
        expect(
          (await resolveRelatedFreePool(`user:${user.id}`, logger))?.anchor,
        ).toBe(`user:${user.id}`);
        expect(await debit(user, 12)).toBe(true);
      }

      const peer = await account("gmail-peer", `${net}.26`, "gmail-ua-1");
      expect(await freeBalance(peer)).toBe(accountBase - 12);
      expect(await debit(peer, 4)).toBe(true);

      await db
        .update(users)
        .set({ email: `${local}@gmail.com` })
        .where(eq(users.id, first.id));
      await db
        .update(users)
        .set({ email: `${local}+promo@googlemail.com` })
        .where(eq(users.id, second.id));

      const linked = await resolveRelatedFreePool(`user:${first.id}`, logger);
      expect(linked?.anchor).toMatch(/^inbox:/u);
      expect(
        (await resolveRelatedFreePool(`user:${second.id}`, logger))?.anchor,
      ).toBe(linked?.anchor);
      expect(await freeBalance(first)).toBe(accountBase - 28);
      expect(await freeBalance(second)).toBe(accountBase - 28);
      expect(await freeBalance(peer)).toBe(accountBase - 28);
      expect(await debit(second, accountBase - 28)).toBe(true);
      expect(await freeBalance(first)).toBe(0);
      expect(await freeBalance(peer)).toBe(0);
    },
    TIMEOUT_MS,
  );

  it(
    "shares one free pool across aliases of one inbox, keeps paid credits private",
    async () => {
      const local = `guardsalias${String(Date.now())}${String(rand(1e6))}`;
      const firstNet = homeNet();
      const first = await account(
        "alias-first",
        `${firstNet}.21`,
        "alias-ua-1",
        undefined,
        `${local}@example-test.invalid`,
      );
      const aliasEmail = `${local}+promo@example-test.invalid`;
      const secondNet = homeNet();
      // Created on its own address, then moved to the alias: the signup
      // challenge cooldown per inbox would otherwise delay the test.
      const second = await account(
        "alias-second",
        `${secondNet}.22`,
        "alias-ua-2",
      );
      await db
        .update(users)
        .set({ email: aliasEmail })
        .where(eq(users.id, second.id));
      const other = await account(
        "alias-other",
        `${homeNet()}.23`,
        "alias-ua-3",
      );
      const a = await resolveRelatedFreePool(`user:${first.id}`, logger);
      const b = await resolveRelatedFreePool(`user:${second.id}`, logger);
      const c = await resolveRelatedFreePool(`user:${other.id}`, logger);
      expect(a?.anchor).toBe(`user:${first.id}`);
      expect(b?.anchor).toBe(`user:${first.id}`);
      expect(c?.anchor ?? null).not.toBe(`user:${first.id}`);

      expect(await freeBalance(first)).toBe(accountBase);
      expect(await freeBalance(second)).toBe(accountBase);
      expect(await debit(first, 5)).toBe(true);
      expect(await freeBalance(second)).toBe(accountBase - 5);
      expect(await debit(second, 3)).toBe(true);
      expect(await freeBalance(first)).toBe(accountBase - 8);
      expect(await freeBalance(other)).toBe(accountBase);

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
      expect(peer.success && peer.data.free).toBe(accountBase - 8);

      // The evidence row is written at account creation, not a block.
      await recordSignupSignals(
        { userId: second.id, email: aliasEmail },
        logger,
      );
      expect(await eventCount("duplicate_email", `${secondNet}.0/24`)).toBe(1);

      // Re-linked every period, whoever reads first.
      const now = new Date();
      const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 15);
      const nextB = await resolveRelatedFreePool(
        `user:${second.id}`,
        logger,
        nextMonth,
      );
      const nextA = await resolveRelatedFreePool(
        `user:${first.id}`,
        logger,
        nextMonth,
      );
      expect(nextB?.anchor).toBe(`user:${first.id}`);
      expect(nextA?.anchor).toBe(`user:${first.id}`);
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
          { userId: second.id, confirmedAt: afterStart },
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
