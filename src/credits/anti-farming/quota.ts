/** Email verification, newsletter eligibility and signup guest-spend carryover. */

import "server-only";

import {
  and,
  eq,
  gt,
  gte,
  inArray,
  isNotNull,
  lte,
  notInArray,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import { isPrivateAddress } from "next-vibe/core/utils/ssrf-guard";
import { db } from "next-vibe/database";
import { Environment } from "next-vibe/env/env-util";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { ipPoolKey, ipSubnetKey } from "next-vibe/identity/lead/ip-key";
import { isRefusedVisitor } from "next-vibe/identity/lead/ip-link-eligibility";
import { users } from "next-vibe/identity/user/db";
import { canUseAccountWithEmail } from "next-vibe/identity/user/email-access";
import type { EndpointLogger } from "next-vibe/logger/types";

import { hostingAsnForIp } from "@/leads/geo/asn/lookup";
import { paymentTransactions } from "@/payment/db";
import { PaymentStatus } from "@/payment/enum";

import { creditPacks, creditTransactions, creditWallets } from "../db";
import { CreditPackType, CreditTransactionType } from "../enum";
import { readPublicCapRule } from "../public-cap/rule";
import {
  FREE_POOL_CLAIMS_START,
  NEWSLETTER_BONUS_CLAIMS_START,
  NEWSLETTER_BONUSES_PER_NETWORK_PER_MONTH,
  SIGNUP_GUEST_SPEND_LOOKBACK_HOURS,
} from "./config";
import { type FreePoolClaimKind, freePoolClaims } from "./db";
import { protectionEnv } from "./env";
import { recordAntiFarmingEvent } from "./events";

/** Why an account pool gets (or does not get) its free tiers */
export type AccountFreeAccess = "active" | "verifyEmail" | "sharedPool";

/** Which free-pool guards run (env toggles in ./env.ts) */
export interface FreePoolGuards {
  /** daily account pools per hosting/VPN ASN */
  asnBudget: boolean;
  /** exact-IP link to a recently granted account: off, IP alone, or IP + user agent */
  ipLink: "off" | "ip" | "ip_ua";
  /** one new newsletter bonus per network per month */
  newsletterNetwork: boolean;
}

export function freePoolGuardsFromEnv(): FreePoolGuards {
  return {
    asnBudget: protectionEnv.FREE_ASN_BUDGET_MODE === "enforce",
    ipLink:
      protectionEnv.FREE_IP_LINK_MODE === "enforce"
        ? protectionEnv.FREE_IP_LINK_RULES
        : "off",
    newsletterNetwork: protectionEnv.FREE_NEWSLETTER_NETWORK_MODE === "enforce",
  };
}

const leadIp = sql<
  string | null
>`COALESCE(${leads.ipAddress}, ${leads.metadata}->>'ipAddress')`;

function monthPeriod(now: Date): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

/** The IP the account signed up from (its signup lead, else its first lead) */
async function accountSignupIp(userId: string): Promise<string | null> {
  const [row] = await db
    .select({ ip: leadIp })
    .from(userLeadLinks)
    .innerJoin(leads, eq(leads.id, userLeadLinks.leadId))
    .where(and(eq(userLeadLinks.userId, userId), isNotNull(leadIp)))
    .orderBy(
      sql`CASE WHEN ${userLeadLinks.linkReason} = 'signup' THEN 0 ELSE 1 END`,
      userLeadLinks.createdAt,
    )
    .limit(1);
  return row?.ip ?? null;
}

/**
 * Claim a slot in the subnet's budget for this pool and period.
 * Idempotent per pool + period; returns whether the pool may have free credits.
 */
async function claimSlot(
  {
    kind,
    subnet,
    period,
    poolKey,
    limit,
  }: {
    kind: "newsletter";
    subnet: string;
    period: string;
    poolKey: string;
    limit: number;
  },
  logger: EndpointLogger,
): Promise<boolean> {
  const [existing] = await db
    .select({ granted: freePoolClaims.granted })
    .from(freePoolClaims)
    .where(
      and(
        eq(freePoolClaims.kind, kind),
        eq(freePoolClaims.period, period),
        eq(freePoolClaims.poolKey, poolKey),
      ),
    )
    .limit(1);
  if (existing) {
    return existing.granted;
  }
  const [{ used }] = await db
    .select({ used: sql<number>`count(*)::int` })
    .from(freePoolClaims)
    .where(
      and(
        eq(freePoolClaims.kind, kind),
        eq(freePoolClaims.subnet, subnet),
        eq(freePoolClaims.period, period),
        eq(freePoolClaims.granted, true),
      ),
    );
  const granted = used < limit;
  const [inserted] = await db
    .insert(freePoolClaims)
    .values({ kind, subnet, period, poolKey, granted })
    .onConflictDoNothing()
    .returning({ granted: freePoolClaims.granted });
  if (!inserted) {
    // A concurrent request claimed first: its decision wins
    const [winner] = await db
      .select({ granted: freePoolClaims.granted })
      .from(freePoolClaims)
      .where(
        and(
          eq(freePoolClaims.kind, kind),
          eq(freePoolClaims.period, period),
          eq(freePoolClaims.poolKey, poolKey),
        ),
      )
      .limit(1);
    return winner?.granted ?? granted;
  }
  if (!granted) {
    await recordAntiFarmingEvent(
      { kind: "newsletter_network_limit", subnet },
      logger,
    );
  }
  return granted;
}

/** Budget key of a hosting/VPN network, or null for any other network */
async function hostingNetworkKey(
  ip: string | null,
  logger: EndpointLogger,
): Promise<string | null> {
  if (!ip || isPrivateAddress(ip)) {
    return null;
  }
  const asn = await hostingAsnForIp(ip, logger);
  return asn ? `asn:${String(asn)}` : null;
}

/** The pool's claim of this kind for this period, if any */
async function existingClaim(
  kind: FreePoolClaimKind,
  period: string,
  poolKey: string,
): Promise<{ granted: boolean } | undefined> {
  const [row] = await db
    .select({ granted: freePoolClaims.granted })
    .from(freePoolClaims)
    .where(
      and(
        eq(freePoolClaims.kind, kind),
        eq(freePoolClaims.period, period),
        eq(freePoolClaims.poolKey, poolKey),
      ),
    )
    .limit(1);
  return row;
}

/** Did the account ever get a granted claim of this kind? */
async function everGrantedClaim(
  kind: FreePoolClaimKind,
  poolKey: string,
): Promise<boolean> {
  const [row] = await db
    .select({ id: freePoolClaims.id })
    .from(freePoolClaims)
    .where(
      and(
        eq(freePoolClaims.kind, kind),
        eq(freePoolClaims.poolKey, poolKey),
        eq(freePoolClaims.granted, true),
      ),
    )
    .limit(1);
  return row !== undefined;
}

/**
 * Did the account ever buy credits (one-off pack or subscription)? The ledger
 * deletes a pack with its last credit, so the payment counts as well.
 */
export function isBuyer(userId: SQL): SQL<boolean> {
  // Aliases, because a select from one table prints columns without their table.
  return sql<boolean>`(EXISTS (
    SELECT 1 FROM ${creditPacks} pack
    JOIN ${creditWallets} wallet ON wallet.id = pack.wallet_id
    WHERE wallet.user_id = ${userId}
      AND pack.type IN (${CreditPackType.PERMANENT}, ${CreditPackType.SUBSCRIPTION})
  ) OR EXISTS (
    SELECT 1 FROM ${paymentTransactions} payment
    WHERE payment.user_id = ${userId}
      AND payment.status = ${PaymentStatus.SUCCEEDED} AND payment.amount > 0
  ))`;
}

export async function hasPurchased(
  userId: string,
  reader: Pick<typeof db, "select"> = db,
): Promise<boolean> {
  const [account] = await reader
    .select({ buyer: isBuyer(sql`${userId}::uuid`) })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return account?.buyer;
}

/** Eligible accounts draw from their own or a related free pool. */
export async function resolveAccountFreeAccess(
  userId: string,
): Promise<AccountFreeAccess> {
  const [user] = await db
    .select({ allowed: canUseAccountWithEmail() })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return user?.allowed ? "active" : "verifyEmail";
}

/**
 * Does the account get its newsletter bonus? Needs a confirmed subscription
 * (newsletter/confirm: own confirmed address, else the link in its mail). A subscription confirmed since
 * NEWSLETTER_BONUS_CLAIMS_START on an account created under the anti-farming
 * rules, while the free pool's older rule counts, also needs a slot in its network's monthly newsletter budget
 * (NEWSLETTER_BONUSES_PER_NETWORK_PER_MONTH; network = hosting ASN, else the
 * signup subnet). A granted bonus stays; a purchase skips the budget.
 * Loopback/private signup IPs are exempt.
 */
export async function resolveNewsletterBonus(
  { userId, confirmedAt }: { userId: string; confirmedAt: Date | null },
  logger: EndpointLogger,
  guards: FreePoolGuards = freePoolGuardsFromEnv(),
): Promise<boolean> {
  if (!confirmedAt) {
    return false;
  }
  if (!guards.newsletterNetwork) {
    return true;
  }
  if ((await readPublicCapRule()) === "plan") {
    // Accounts of one person share one allowance, so a second bonus adds
    // nothing. Refused once this month stays refused until the next.
    const claim = await existingClaim(
      "newsletter",
      monthPeriod(new Date()),
      `user:${userId}`,
    );
    return claim?.granted !== false || (await hasPurchased(userId));
  }
  if (confirmedAt < NEWSLETTER_BONUS_CLAIMS_START) {
    return true;
  }
  if (!(await isBudgetedAccount(userId))) {
    return true;
  }
  const poolKey = `user:${userId}`;
  if (await everGrantedClaim("newsletter", poolKey)) {
    return true;
  }
  if (await hasPurchased(userId)) {
    return true;
  }
  const signupIp = await accountSignupIp(userId);
  if (!signupIp || isPrivateAddress(signupIp)) {
    return true;
  }
  const network =
    (await hostingNetworkKey(signupIp, logger)) ?? ipSubnetKey(signupIp);
  if (!network) {
    return true;
  }
  return await claimSlot(
    {
      kind: "newsletter",
      subnet: network,
      period: monthPeriod(new Date()),
      poolKey,
      limit: NEWSLETTER_BONUSES_PER_NETWORK_PER_MONTH,
    },
    logger,
  );
}

/**
 * True when the account's confirmed newsletter bonus was refused this month
 * because its network already got one (read-only: the balance read made the
 * claim). Lets the bonus UI say so instead of showing "active".
 */
export async function isNewsletterBonusNetworkLimited(
  userId: string,
  now: Date = new Date(),
  guards: FreePoolGuards = freePoolGuardsFromEnv(),
): Promise<boolean> {
  if (!guards.newsletterNetwork) {
    return false;
  }
  const poolKey = `user:${userId}`;
  const claim = await existingClaim("newsletter", monthPeriod(now), poolKey);
  if (!claim || claim.granted) {
    return false;
  }
  // Same exits as resolveNewsletterBonus: a buyer or an earlier grant keeps it
  return !(
    (await everGrantedClaim("newsletter", poolKey)) ||
    (await hasPurchased(userId))
  );
}

/**
 * True when the account was created under the anti-farming rules
 * (FREE_POOL_CLAIMS_START or later). Such accounts get no free credits at all
 * until their email is verified. Unknown users count as budgeted.
 */
export async function isBudgetedAccount(userId: string): Promise<boolean> {
  const [user] = await db
    .select({ createdAt: users.createdAt })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return !user || user.createdAt >= FREE_POOL_CLAIMS_START;
}

/**
 * Account tier an unverified account created before FREE_POOL_CLAIMS_START
 * already received in the current monthly period: it keeps that cap until the
 * next refill, then needs a verified email like every new account.
 * Counts grants made under the current tiers (tier stamped on the row);
 * pre-2026-11 grants are kept by computeGrandfatheredFreeCap.
 * Returns 0 when the account is newer or got no account tier this period.
 */
export async function grandfatheredUnverifiedCap({
  userId,
  leadWalletIds,
  now = new Date(),
}: {
  userId: string;
  leadWalletIds: string[];
  now?: Date;
}): Promise<number> {
  if (leadWalletIds.length === 0) {
    return 0;
  }
  const [user] = await db
    .select({ createdAt: users.createdAt })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!user || user.createdAt >= FREE_POOL_CLAIMS_START) {
    return 0;
  }
  const meta = creditTransactions.metadata;
  const [row] = await db
    .select({
      cap: sql<
        string | null
      >`max(COALESCE((${meta}->>'totalPoolFreeCredits')::numeric, ${creditTransactions.amount}))`,
    })
    .from(creditTransactions)
    .where(
      and(
        inArray(creditTransactions.walletId, leadWalletIds),
        eq(creditTransactions.freePeriodId, monthPeriod(now)),
        eq(creditTransactions.type, CreditTransactionType.FREE_GRANT),
        isNotNull(sql`${meta}->>'tierVersion'`),
        inArray(sql`${meta}->>'tier'`, ["account", "accountNewsletter"]),
      ),
    );
  return Math.max(0, Number(row?.cap ?? 0));
}

/** Production guests need a real client identity to receive free credits. */
export async function claimGuestPool(
  leadId: string,
  logger: EndpointLogger | undefined,
  production: boolean = coreEnv.NODE_ENV === Environment.PRODUCTION &&
    !coreEnv.IS_PREVIEW_MODE,
): Promise<boolean> {
  const [lead] = await db
    .select({
      ip: leadIp,
      isBot: leads.isBot,
      hadAccount: sql<boolean>`coalesce(${leads.metadata} @> '{"hadAccount":true}'::jsonb, false)`,
      refusedId: isRefusedVisitor(sql`${leads.metadata}`),
    })
    .from(leads)
    .where(eq(leads.id, leadId))
    .limit(1);
  if (lead?.isBot || lead?.refusedId) {
    return false;
  }
  if (production && !ipSubnetKey(lead?.ip)) {
    // Account deletion scrubs the linked leads (IP included) and keeps only
    // `hadAccount`. A browser that keeps that lead cookie is the deleted
    // account's own history, not a guest whose IP went missing: no fresh
    // pool, by design (prod 2026-12-14 1lyRzkd2p6DAn5v0).
    if (lead?.hadAccount) {
      logger?.info(
        "Guest pool of a deleted account's scrubbed lead gets no free credits",
        {
          leadId,
        },
      );
      return false;
    }
    logger?.warn("Guest pool without a client IP gets no free credits", {
      leadId,
    });
    if (logger) {
      await recordAntiFarmingEvent({ kind: "subnet_guest_limit" }, logger);
    }
    return false;
  }
  return true;
}

/**
 * Free credits guests spent from the account's signup IP in the 24 h before
 * the account was created, on leads outside the account's pool. Counted once
 * against the new account (a signed-in user cannot start fresh after burning
 * an incognito guest pool).
 *
 * Only real guest spend counts, and each guest row only once per IP:
 * - carryover rows are bookkeeping, never spend (counting them doubled the
 *   charge with every signup from one browser, 2026-11-16)
 * - leads linked to an account are that account's spend, not guest spend
 * - rows up to the last carryover's `carriedUntil` at this IP were already
 *   counted against an earlier account
 */
export async function signupGuestCarryover({
  userId,
  poolLeadIds,
}: {
  userId: string;
  poolLeadIds: string[];
}): Promise<{ amount: number; carriedUntil: Date } | null> {
  const [[user], ip] = await Promise.all([
    db
      .select({ createdAt: users.createdAt })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1),
    accountSignupIp(userId),
  ]);
  if (!user) {
    return null;
  }
  const key = ipPoolKey(ip);
  if (!ip || !key) {
    return null;
  }
  const sameIp = and(
    or(sql`${leads.metadata}->>'ipKey' = ${key}`, eq(leadIp, ip)),
    // An address alone can be a school or a mobile network.
    (await readPublicCapRule()) === "plan"
      ? sql`coalesce(${leads.userAgent}, ${leads.metadata}->>'userAgent') = (
          SELECT coalesce(own.user_agent, own.metadata->>'userAgent') FROM ${userLeadLinks} link
          JOIN ${leads} own ON own.id = link.lead_id
          WHERE link.user_id = ${userId}::uuid
          ORDER BY (link.link_reason = 'signup') DESC, link.created_at LIMIT 1
        )`
      : undefined,
  );
  const isCarryover = sql`(${creditTransactions.metadata}->>'signupCarryover') = 'true'`;
  const lookbackFrom = new Date(
    user.createdAt.getTime() - SIGNUP_GUEST_SPEND_LOOKBACK_HOURS * 3_600_000,
  );
  const [watermark] = await db
    .select({
      until: sql<
        string | null
      >`max(COALESCE((${creditTransactions.metadata}->>'carriedUntil')::timestamptz, ${creditTransactions.createdAt}))`,
    })
    .from(creditTransactions)
    .innerJoin(creditWallets, eq(creditWallets.id, creditTransactions.walletId))
    .innerJoin(leads, eq(leads.id, creditWallets.leadId))
    .where(
      and(
        sameIp,
        isCarryover,
        eq(creditTransactions.type, CreditTransactionType.USAGE),
        gte(creditTransactions.createdAt, lookbackFrom),
        sql`${creditTransactions.metadata}->>'grantKey' <> ${signupCarryoverGrantKey(userId)}`,
      ),
    );
  const carriedBefore = watermark?.until ? new Date(watermark.until) : null;
  const from =
    carriedBefore && carriedBefore > lookbackFrom
      ? carriedBefore
      : lookbackFrom;
  // One query: the guest leads of that IP are a join, not a materialised id
  // list. A shared IP (CGNAT, VPN exit, localhost in dev) has thousands of
  // guest leads; loading them and binding each as an IN parameter cost
  // ~30 ms of sync drizzle query building per credit check.
  const [row] = await db
    .select({
      spent: sql<string>`COALESCE(sum((${creditTransactions.metadata}->>'freeCreditsUsed')::numeric), 0)`,
    })
    .from(creditTransactions)
    .innerJoin(creditWallets, eq(creditWallets.id, creditTransactions.walletId))
    .innerJoin(leads, eq(leads.id, creditWallets.leadId))
    .where(
      and(
        sameIp,
        poolLeadIds.length > 0
          ? notInArray(creditWallets.leadId, poolLeadIds)
          : undefined,
        sql`NOT EXISTS (SELECT 1 FROM ${userLeadLinks} WHERE ${userLeadLinks.leadId} = ${leads.id})`,
        sql`COALESCE((${creditTransactions.metadata}->>'signupCarryover') = 'true', false) = false`,
        eq(creditTransactions.type, CreditTransactionType.USAGE),
        carriedBefore && carriedBefore > lookbackFrom
          ? gt(creditTransactions.createdAt, from)
          : gte(creditTransactions.createdAt, from),
        lte(creditTransactions.createdAt, user.createdAt),
      ),
    );
  return {
    amount: Math.round(Number(row?.spent ?? 0) * 1_000_000) / 1_000_000,
    carriedUntil: user.createdAt,
  };
}

/** Idempotency key of the account's one carryover row */
export function signupCarryoverGrantKey(userId: string): string {
  return `free:user:${userId}:signup-carryover`;
}
