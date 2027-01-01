/**
 * Anti-farming for free credits (thresholds in ./config.ts):
 * - guests behind one IP share one guest pool (rolling 24 h)
 * - related accounts share only the free allowance
 * - guest spend from the signup IP counts once against the new account
 * - new accounts get no free credits until their email is verified
 * - rapid guest creation shares a free allowance without refusing leads
 * Requires the dev DB, like the other credits repository tests.
 */

import { and, eq, gte, inArray, isNull, sql } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import {
  leadLeadLinks,
  leads,
  userLeadLinks,
} from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { createAnonymousLead } from "next-vibe/identity/lead/middleware-ops";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { FREE_CREDIT_ALLOWANCE } from "@/products/constants";
import * as models from "@/vibe/agent/models/models";

import { creditTransactions, creditWallets } from "../db";
import { FreeCreditsStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import { scopedTranslation as publicCapTranslation } from "../public-cap/i18n";
import { PublicCapRepository } from "../public-cap/repository";
import { CreditRepository } from "../repository";
import { FREE_POOL_CLAIMS_START } from "./config";
import { antiFarmingEvents, freePoolClaims } from "./db";
import { ipPoolKey, ipSubnetKey } from "./ip";
import { claimGuestPool, signupCarryoverGrantKey } from "./quota";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const { guest } = FREE_CREDIT_ALLOWANCE;
const accountBase =
  FREE_CREDIT_ALLOWANCE.guest + FREE_CREDIT_ALLOWANCE.signedIn;
// These cases count whole credits; free credits keeping the price from before
// the paid price ramp has its own test (free-tier-ramp.test.ts).
const listedPrice = vi.spyOn(models, "getFreeTierCreditRatio").mockReturnValue(1);
afterAll(() => listedPrice.mockRestore());
// Some scenarios create several accounts in a single test.
const TIMEOUT_MS = 60_000;

const createdLeadIds: string[] = [];
const createdUserIds: string[] = [];
const subnets: string[] = [];

/** A fresh, unused /24 per call so reruns never share budgets */
function freshNet(): string {
  const a = 20 + Math.floor(Math.random() * 200);
  const b = Math.floor(Math.random() * 250);
  const c = Math.floor(Math.random() * 250);
  const net = `10.${String(a)}.${String(b)}`;
  subnets.push(`${net}.${String(c - c)}/24`);
  return net;
}

function postCutoff(): Date {
  return new Date(
    Math.max(Date.now(), FREE_POOL_CLAIMS_START.getTime() + 3_600_000),
  );
}

function guestUser(leadId: string): JwtPayloadType {
  return { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] };
}

const RUN = String(Math.random());
/** What this browser sends as its user agent in this run. */
const agent = (browser: string): string => `${browser}-${RUN}`;

/** A new browser session from `ip`, cookies cleared. */
async function visit(ip: string, browser: string): Promise<string> {
  const leadId = await createAnonymousLead(
    { ipAddress: ip, userAgent: agent(browser), browserSession: true },
    defaultLocale,
    logger,
  );
  createdLeadIds.push(leadId);
  return leadId;
}

async function balance(
  user: JwtPayloadType,
): Promise<{ free: number; status: string | undefined }> {
  const res = await CreditRepository.getBalance(user, logger, t, defaultLocale);
  expect(res.success, JSON.stringify(res)).toBe(true);
  return res.success
    ? { free: res.data.free, status: res.data.freeStatus }
    : { free: -1, status: undefined };
}

async function spend(user: JwtPayloadType, amount: number): Promise<void> {
  const res = await CreditRepository.deductCreditsForFeature(
    user,
    amount,
    "anti-farming-test",
    logger,
    t,
    defaultLocale,
  );
  expect(res.success, JSON.stringify(res)).toBe(true);
}

function uniqueEmail(tag: string): string {
  return `anti-farming-${tag}-${String(Date.now())}-${String(Math.floor(Math.random() * 1e6))}@example-test.invalid`;
}

/**
 * Sign up an account whose signup lead came from `ip` (verified unless told
 * otherwise). Returns the session payload.
 */
async function account(
  tag: string,
  ip: string | null,
  verified = true,
  browser = tag,
): Promise<JwtPayloadType | null> {
  const created = await createTestUser(uniqueEmail(tag));
  expect(created.success, JSON.stringify(created)).toBe(true);
  if (!created.success || created.data.user.isPublic) {
    return null;
  }
  const user = created.data.user;
  createdUserIds.push(user.id);
  // These cases test the rules for NEW accounts: place them after the cutoff
  // (older accounts are grandfathered, see the cutoff case below)
  await db
    .update(users)
    .set({ createdAt: postCutoff(), emailVerified: verified })
    .where(eq(users.id, user.id));
  if (ip) {
    const linked = await db
      .select({ leadId: userLeadLinks.leadId })
      .from(userLeadLinks)
      .where(eq(userLeadLinks.userId, user.id));
    await db
      .update(leads)
      .set({ ipAddress: ip, userAgent: agent(browser) })
      .where(
        inArray(
          leads.id,
          linked.map((l) => l.leadId),
        ),
      );
  }
  return user;
}

async function carryRow(
  userId: string,
): Promise<{ amount: number; balanceAfter: number } | undefined> {
  const [row] = await db
    .select({
      amount: creditTransactions.amount,
      balanceAfter: creditTransactions.balanceAfter,
    })
    .from(creditTransactions)
    .where(
      sql`${creditTransactions.metadata}->>'grantKey' = ${signupCarryoverGrantKey(userId)}`,
    );
  return row;
}

/** Move the account to before the cutoff (no subnet budget for it) */
async function preCutoff(userId: string): Promise<void> {
  await db
    .update(users)
    .set({
      createdAt: new Date(FREE_POOL_CLAIMS_START.getTime() - 86_400_000),
    })
    .where(eq(users.id, userId));
}

async function poolLeadWalletIds(userId: string): Promise<string[]> {
  const linked = await db
    .select({ leadId: userLeadLinks.leadId })
    .from(userLeadLinks)
    .where(eq(userLeadLinks.userId, userId));
  const wallets = await db
    .select({ id: creditWallets.id })
    .from(creditWallets)
    .where(
      inArray(
        creditWallets.leadId,
        linked.map((l) => l.leadId),
      ),
    );
  return wallets.map((w) => w.id);
}

// These cases test the free pool shared by related visitors. The public
// service-wide cap has separate coverage and must stay read-only here.
const { t: capT } = publicCapTranslation.scopedT(defaultLocale);
const capGate = vi.spyOn(PublicCapRepository, "gate");
const incrementCapSpend = vi.spyOn(PublicCapRepository, "incrementSpend");
beforeAll(() => {
  capGate.mockImplementation(async ({ expectedCost }) =>
    success({
      remaining: expectedCost,
      limitMessage: capT("repository.capUnavailable"),
    }),
  );
  incrementCapSpend.mockResolvedValue(undefined);
});

afterAll(async () => {
  capGate.mockRestore();
  incrementCapSpend.mockRestore();
  for (const userId of createdUserIds) {
    await deleteTestUser(userId);
  }
  if (createdLeadIds.length > 0) {
    await db
      .delete(leadLeadLinks)
      .where(inArray(leadLeadLinks.leadId1, createdLeadIds));
    await db
      .delete(leadLeadLinks)
      .where(inArray(leadLeadLinks.leadId2, createdLeadIds));
    await db.delete(leads).where(inArray(leads.id, createdLeadIds));
  }
  for (const subnet of subnets) {
    await db.delete(freePoolClaims).where(eq(freePoolClaims.subnet, subnet));
    await db
      .delete(antiFarmingEvents)
      .where(eq(antiFarmingEvents.subnet, subnet));
  }
  // Deleting every account and lead takes longer than the 5 s hook default.
  // A cut-off cleanup leaves guests behind that the next run's same-subnet
  // pools would join.
}, TIMEOUT_MS);

describe("ip keys", () => {
  it("IPv4 /32 and /24, IPv6 /64, mapped IPv4", () => {
    expect(ipPoolKey("203.0.113.7")).toBe("203.0.113.7/32");
    expect(ipSubnetKey("203.0.113.7")).toBe("203.0.113.0/24");
    expect(ipPoolKey("::ffff:203.0.113.7")).toBe("203.0.113.7/32");
    expect(ipPoolKey("2001:db8:1:2:aaaa::1")).toBe("2001:db8:1:2:0:0:0:0/64");
    expect(ipPoolKey("2001:db8:1:2:bbbb::9")).toBe(
      ipPoolKey("2001:db8:1:2:aaaa::1"),
    );
    expect(ipSubnetKey("2001:db8:1:2::1")).toBe("2001:db8:1:2:0:0:0:0/64");
    expect(ipPoolKey("not-an-ip")).toBeNull();
  });
});

describe("guest pools by IP", () => {
  it(
    "fresh incognito session from the same IP: same 20",
    async () => {
      const ip = `${freshNet()}.10`;
      const first = await visit(ip, "firefox");
      expect((await balance(guestUser(first))).free).toBe(guest);
      await spend(guestUser(first), 12);

      const incognito = await visit(ip, "firefox");
      expect((await balance(guestUser(incognito))).free).toBe(guest - 12);
    },
    TIMEOUT_MS,
  );

  it(
    "another browser on the same IP: its own 20; IPv6 hosts in one /64 with one browser share",
    async () => {
      const ip = `${freshNet()}.11`;
      const chrome = await visit(ip, "chrome");
      expect((await balance(guestUser(chrome))).free).toBe(guest);
      await spend(guestUser(chrome), 7);
      const safari = await visit(ip, "safari");
      expect((await balance(guestUser(safari))).free).toBe(guest);

      const hextet = Math.floor(Math.random() * 0xffff).toString(16);
      const v6Ip = `2001:db8:${hextet}:7::1`;
      const v6Subnet = ipSubnetKey(v6Ip);
      if (v6Subnet) {
        subnets.push(v6Subnet);
      }
      const v6a = await visit(v6Ip, "v6");
      expect((await balance(guestUser(v6a))).free).toBe(guest);
      await spend(guestUser(v6a), 4);
      const v6b = await visit(`2001:db8:${hextet}:7:ffff::2`, "v6");
      expect((await balance(guestUser(v6b))).free).toBe(guest - 4);
    },
    TIMEOUT_MS,
  );

  it(
    "a different IP: its own 20",
    async () => {
      const a = await visit(`${freshNet()}.12`, "edge");
      await spend(guestUser(a), 9);
      const b = await visit(`${freshNet()}.12`, "edge");
      expect((await balance(guestUser(b))).free).toBe(guest);
    },
    TIMEOUT_MS,
  );
});

describe("accounts", () => {
  it(
    "signup after guest use: incognito 20 + account = 40 total, not 60",
    async () => {
      const ip = `${freshNet()}.20`;
      const incognito = await visit(ip, "incognito");
      expect((await balance(guestUser(incognito))).free).toBe(guest);
      await spend(guestUser(incognito), guest);

      const user = await account("carryover", ip, true, "incognito");
      if (!user) {
        return;
      }
      // The guest's 20 counts against the account once
      expect((await balance(user)).free).toBe(accountBase - guest);
      expect((await balance(user)).free).toBe(accountBase - guest);

      const history = await CreditRepository.getTransactionHistory(
        { paginationInfo: { page: 1, limit: 50 } },
        user,
        logger,
        t,
        defaultLocale,
      );
      expect(
        history.success &&
          history.data.transactions.some(
            (r) =>
              r.type === t("historyLabels.signupCarryover") &&
              r.amount === -guest,
          ),
      ).toBe(true);
    },
    TIMEOUT_MS,
  );

  it(
    "chained signups from one browser: each guest spend counts once, carryovers never compound",
    async () => {
      const ip = `${freshNet()}.21`;
      const guestA = await visit(ip, "sweep");
      await spend(guestUser(guestA), 7);
      const first = await account("chain-1", ip, true, "sweep");
      if (!first || first.isPublic) {
        return;
      }
      expect((await balance(first)).free).toBe(accountBase - 7);
      expect(await carryRow(first.id)).toEqual({
        amount: -7,
        balanceAfter: accountBase - 7,
      });

      // Next guest on the same IP spends 5, then signs up: only those 5 carry
      // (the 7 were carried already; the first carry row is no guest spend)
      const guestB = await visit(ip, "sweep");
      await spend(guestUser(guestB), 5);
      const second = await account("chain-2", ip, true, "sweep");
      if (!second || second.isPublic) {
        return;
      }
      expect((await balance(second)).free).toBe(accountBase - 5);
      expect(await carryRow(second.id)).toEqual({
        amount: -5,
        balanceAfter: accountBase - 5,
      });

      // A signed-in account's own spend is never another signup's guest spend
      await spend(second, 3);

      // No new guest spend: no carryover at all (used to double every time).
      // Third account = the subnet's monthly account budget, so stop here.
      const third = await account("chain-3", ip, true, "sweep");
      if (!third || third.isPublic) {
        return;
      }
      expect((await balance(third)).free).toBe(accountBase);
      expect(await carryRow(third.id)).toBeUndefined();
    },
    TIMEOUT_MS,
  );

  it(
    "strangers with accounts on the same IP never share",
    async () => {
      const ip = `${freshNet()}.30`;
      const deviceX = await visit(ip, "x");
      const userX = await account("stranger-x", null);
      const userY = await account("stranger-y", null);
      if (!userX || !userY || userX.isPublic || userY.isPublic) {
        return;
      }
      await db
        .insert(userLeadLinks)
        .values({ userId: userX.id, leadId: deviceX, linkReason: "login" });
      // Y signs in from the same IP later: its new lead is not IP-linked to X
      const deviceY = await visit(ip, "y");
      await db
        .insert(userLeadLinks)
        .values({ userId: userY.id, leadId: deviceY, linkReason: "login" });
      // Even an explicit ip_match link never merges the accounts
      await db
        .insert(leadLeadLinks)
        .values({ leadId1: deviceX, leadId2: deviceY, linkReason: "ip_match" })
        .onConflictDoNothing();

      await spend(userX, 15);
      expect((await balance(userX)).free).toBe(accountBase - 15);
      expect((await balance(userY)).free).toBe(accountBase);
      expect((await balance(guestUser(deviceY))).free).toBe(accountBase);
    },
    TIMEOUT_MS,
  );

  it(
    "unverified account gets no free credits until verified, and says why",
    async () => {
      const user = await account("unverified", null, false);
      if (!user || user.isPublic) {
        return;
      }
      const now = await balance(user);
      expect(now.free).toBe(0);
      expect(now.status).toBe(FreeCreditsStatus.VERIFY_EMAIL);
      // Nothing to spend on any surface (chat, tools, API all deduct here)
      const res = await CreditRepository.deductCreditsForFeature(
        user,
        1,
        "anti-farming-test",
        logger,
        t,
        defaultLocale,
      );
      expect(res.success).toBe(false);

      await db
        .update(users)
        .set({ emailVerified: true })
        .where(eq(users.id, user.id));
      const verified = await balance(user);
      expect(verified.free).toBe(accountBase);
      expect(verified.status).toBe(FreeCreditsStatus.ACTIVE);
    },
    TIMEOUT_MS,
  );

  it(
    "scripted unverified signups from one IP: none of them holds free credits",
    async () => {
      const ip = `${freshNet()}.40`;
      for (let i = 0; i < 4; i++) {
        const user = await account(`sweep-${String(i)}`, ip, false);
        if (!user) {
          return;
        }
        expect((await balance(user)).free).toBe(0);
      }
    },
    TIMEOUT_MS,
  );
});

describe("grandfathered accounts", () => {
  it(
    "created before the cutoff, unverified, no account tier this period: guest share + verify prompt",
    async () => {
      const user = await account("pre-cutoff-new", `${freshNet()}.50`, false);
      if (!user || user.isPublic) {
        return;
      }
      await preCutoff(user.id);
      const now = await balance(user);
      expect(now.free).toBe(guest);
      expect(now.status).toBe(FreeCreditsStatus.VERIFY_EMAIL);
    },
    TIMEOUT_MS,
  );

  it(
    "created before the cutoff, already granted the 40 this period: keeps it until the next refill, then needs verification",
    async () => {
      const user = await account("pre-cutoff-grace", `${freshNet()}.51`);
      if (!user || user.isPublic) {
        return;
      }
      await preCutoff(user.id);
      // Granted the account tier this period while the old rule applied
      expect((await balance(user)).free).toBe(accountBase);
      await db
        .update(users)
        .set({ emailVerified: false })
        .where(eq(users.id, user.id));

      const grace = await balance(user);
      expect(grace.free).toBe(accountBase);
      expect(grace.status).toBe(FreeCreditsStatus.VERIFY_EMAIL);

      // Next refill: push this period's wallets and grants back one month
      const walletIds = await poolLeadWalletIds(user.id);
      const lastMonth = new Date();
      lastMonth.setDate(1);
      lastMonth.setMonth(lastMonth.getMonth() - 1);
      const lastPeriod = `${String(lastMonth.getFullYear())}-${String(lastMonth.getMonth() + 1).padStart(2, "0")}`;
      await db
        .update(creditWallets)
        .set({ freePeriodStart: lastMonth, freePeriodId: lastPeriod })
        .where(inArray(creditWallets.id, walletIds));
      await db
        .update(creditTransactions)
        // Grant keys name their month: drop them so this month's keys are free
        .set({
          freePeriodId: lastPeriod,
          metadata: sql`${creditTransactions.metadata} - 'grantKey'`,
        })
        .where(inArray(creditTransactions.walletId, walletIds));

      const refilled = await balance(user);
      expect(refilled.free).toBe(guest);
      expect(refilled.status).toBe(FreeCreditsStatus.VERIFY_EMAIL);

      // Verifying lifts it to the account tier again
      await db
        .update(users)
        .set({ emailVerified: true })
        .where(eq(users.id, user.id));
      const verified = await balance(user);
      expect(verified.free).toBe(accountBase);
      expect(verified.status).toBe(FreeCreditsStatus.ACTIVE);
    },
    TIMEOUT_MS,
  );
});

describe("guest leads without a client IP", () => {
  it(
    "production: no free guest pool (forged lead cookie farming, 2026-11-29)",
    async () => {
      const startedAt = new Date();
      // What the route handler mints for an unknown lead cookie: no IP, no UA
      const [lead] = await db
        .insert(leads)
        .values({
          email: null,
          businessName: "",
          status: LeadStatus.NEW,
          source: LeadSource.WEBSITE,
          country: "GLOBAL",
          language: "en",
        })
        .returning({ id: leads.id });
      const leadId = lead.id;
      createdLeadIds.push(leadId);

      expect(await claimGuestPool(leadId, logger, true)).toBe(false);
      const claims = await db
        .select({ id: freePoolClaims.id })
        .from(freePoolClaims)
        .where(eq(freePoolClaims.poolKey, `lead:${leadId}`));
      expect(claims).toHaveLength(0);
      const events = await db
        .delete(antiFarmingEvents)
        .where(
          and(
            eq(antiFarmingEvents.kind, "subnet_guest_limit"),
            isNull(antiFarmingEvents.subnet),
            gte(antiFarmingEvents.createdAt, startedAt),
          ),
        )
        .returning({ id: antiFarmingEvents.id });
      expect(events.length).toBeGreaterThan(0);

      // Local runs have no proxy: dev guests keep their free pool
      expect(await claimGuestPool(leadId, logger, false)).toBe(true);
    },
    TIMEOUT_MS,
  );

  it(
    "production: a deleted account's scrubbed lead gets no pool and no missing-IP warning",
    async () => {
      // What account deletion leaves behind: IP and UA cleared, hadAccount kept
      const [lead] = await db
        .insert(leads)
        .values({
          email: null,
          businessName: "",
          status: LeadStatus.NEW,
          source: LeadSource.WEBSITE,
          country: "GLOBAL",
          language: "en",
          metadata: { hadAccount: true },
        })
        .returning({ id: leads.id });
      const leadId = lead.id;
      createdLeadIds.push(leadId);
      const warnings: string[] = [];
      const infos: string[] = [];
      const recordingLogger = {
        ...logger,
        warn: (message: string): void => {
          warnings.push(message);
        },
        info: (message: string): void => {
          infos.push(message);
        },
      };

      expect(await claimGuestPool(leadId, recordingLogger, true)).toBe(false);
      expect(warnings).toHaveLength(0);
      expect(infos).toContain(
        "Guest pool of a deleted account's scrubbed lead gets no free credits",
      );
      const claims = await db
        .select({ id: freePoolClaims.id })
        .from(freePoolClaims)
        .where(eq(freePoolClaims.poolKey, `lead:${leadId}`));
      expect(claims).toHaveLength(0);
    },
    TIMEOUT_MS,
  );
});

describe("related signup and guest pools", () => {
  it(
    "leaves private networks outside the related pool rules",
    async () => {
      const net = freshNet();
      const accounts = await Promise.all(
        Array.from({ length: 5 }, (_, i) =>
          account(`private-${String(i)}`, `${net}.${String(40 + i)}`),
        ),
      );
      for (const user of accounts) {
        expect(user).not.toBeNull();
        if (user) {
          expect(await balance(user)).toEqual({
            free: accountBase,
            status: FreeCreditsStatus.ACTIVE,
          });
        }
      }
    },
    TIMEOUT_MS,
  );

  it(
    "keeps visitors on neighbouring public addresses apart",
    async () => {
      const net = `203.0.${String(1 + Math.floor(Math.random() * 200))}`;
      subnets.push(`${net}.0/24`);
      const first = guestUser(await visit(`${net}.100`, "shared-a"));
      const second = guestUser(await visit(`${net}.101`, "shared-b"));
      expect(first.leadId).not.toBe(second.leadId);
      expect((await balance(first)).free).toBe(guest);
      await spend(first, 3);
      expect(await balance(second)).toEqual({
        free: guest,
        status: FreeCreditsStatus.ACTIVE,
      });
    },
    TIMEOUT_MS,
  );
});
