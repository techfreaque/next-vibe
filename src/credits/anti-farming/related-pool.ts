import "server-only";

import {
  and,
  desc,
  eq,
  gt,
  inArray,
  like,
  ne,
  notInArray,
  type SQL,
  sql,
} from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { isPrivateAddress } from "next-vibe/core/utils/ssrf-guard";
import { db } from "next-vibe/database";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { ipPoolKey, parseIp } from "next-vibe/identity/lead/ip-key";
import { users } from "next-vibe/identity/user/db";
import { canUseAccountWithEmail } from "next-vibe/identity/user/email-access";
import type { EndpointLogger } from "next-vibe/logger/types";

import { SIGNUP_WAVE_PREFIX } from "@/leads/analytics/automated-signups-sql";
import { uaFingerprintSql } from "@/leads/analytics/bot-sql";
import { FREE_CREDIT_SIGNED_IN_TOTAL } from "@/products/constants";
import { findAliasAccounts } from "@/user/public/signup/email-guard";
import {
  emailDomain,
  GMAIL_DOMAINS,
} from "@/user/public/signup/email-identity";

import { creditHolds, creditTransactions, creditWallets } from "../db";
import { CreditTransactionType } from "../enum";
import { monthlyFreeUsageCredits } from "../monthly-free-usage";
import {
  peerGuestPoolWalletLeadIdsSql,
  userPoolLeadIdsSql,
} from "../pool-members";
import { freeCreditCost } from "../spendable";
import { notSignupCarryover } from "../usage-filter";
import { PAYER_ALLOWANCE_MONTHLY_CREDIT_BUDGET } from "./config";
import { freePoolClaims } from "./db";
import { recordAntiFarmingEvent } from "./events";
import {
  carryPersonalGroup,
  findPersonalGroup,
  hasCleanSettledPayment,
  isPersonalAnchor,
  isSharedNetworkAnchor,
  linkPersonally,
  lockRelatedMembership,
  mergePersonalGroups,
  monthPeriod,
  PERSONAL_POOL_LIMIT,
  personalGroupSize,
} from "./personal-links";

export interface PoolIdentity {
  id: string;
  createdAt: Date;
  ip: string | null;
  fingerprint: string | null;
  name: string | null;
}

export interface RelatedFreePool {
  anchor: string;
  member: string;
  period: string;
}

export type Reader = Pick<typeof db, "select" | "selectDistinctOn" | "execute">;
export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export const signupIp = sql<
  string | null
>`COALESCE(${leads.metadata}->>'signupIp', ${leads.ipAddress}, ${leads.metadata}->>'ipAddress')`;
export const fingerprint = uaFingerprintSql(
  sql`COALESCE(${leads.userAgent}, ${leads.metadata}->>'userAgent')`,
);

export function publicIp(ip: string | null): ip is string {
  return Boolean(ip && ipPoolKey(ip) && !isPrivateAddress(ip));
}

export function sameSignupIp(ip: string): SQL | undefined {
  const key = ipPoolKey(ip);
  if (!key) {
    return undefined;
  }
  const normalized = sql`lower(btrim(${signupIp}))`;
  if (parseIp(ip)?.v === 4) {
    const address = key.slice(0, -3);
    return inArray(normalized, [address, `::ffff:${address}`]);
  }
  const unzoned = sql`split_part(${normalized}, '%', 1)`;
  return sql`CASE WHEN pg_input_is_valid(${unzoned}, 'inet')
    THEN ${unzoned}::inet <<= ${key}::inet ELSE false END`;
}

export function sameNameAndBrowser(a: PoolIdentity, b: PoolIdentity): boolean {
  return (
    a.name !== null &&
    a.name === b.name &&
    a.fingerprint !== null &&
    a.fingerprint === b.fingerprint
  );
}

export async function accounts(
  reader: Reader,
  filter: SQL,
): Promise<PoolIdentity[]> {
  return await reader
    .selectDistinctOn([users.id], {
      id: users.id,
      createdAt: users.createdAt,
      ip: signupIp,
      fingerprint,
      name: sql<string | null>`nullif(lower(btrim(${users.privateName})), '')`,
    })
    .from(users)
    .innerJoin(userLeadLinks, eq(userLeadLinks.userId, users.id))
    .innerJoin(leads, eq(leads.id, userLeadLinks.leadId))
    .where(and(filter, canUseAccountWithEmail(), eq(users.isBanned, false)))
    .orderBy(
      users.id,
      sql`CASE WHEN ${userLeadLinks.linkReason} = 'signup' THEN 0 ELSE 1 END`,
      userLeadLinks.createdAt,
    );
}

export async function findLink(
  reader: Reader,
  period: string,
  member: string,
): Promise<string | undefined> {
  const [link] = await reader
    .select({ anchor: freePoolClaims.subnet })
    .from(freePoolClaims)
    .where(
      and(
        eq(freePoolClaims.kind, "related"),
        eq(freePoolClaims.period, period),
        eq(freePoolClaims.poolKey, member),
      ),
    );
  return link?.anchor;
}

/** Same lock on both reservations and debits, independent from paid wallets. */
export async function lockRelatedFreePool(
  tx: Pick<typeof db, "execute">,
  anchor: string,
  period: string,
): Promise<void> {
  await tx.execute(
    sql`SELECT pg_advisory_xact_lock(hashtextextended(${`related-free:${period}:${anchor}`}, 0))`,
  );
}

/** Follow membership changes that committed after the caller read its pool. */
export async function lockCurrentRelatedFreePool(
  tx: Reader,
  pool: RelatedFreePool,
): Promise<RelatedFreePool> {
  let anchor = pool.anchor;
  for (;;) {
    await lockRelatedFreePool(tx, anchor, pool.period);
    const assigned = await findLink(tx, pool.period, pool.member);
    if (!assigned || assigned === anchor) {
      return { ...pool, anchor };
    }
    anchor = assigned;
  }
}

export function isHostingFreePool(anchor: string | undefined): boolean {
  return anchor?.startsWith("asn:") === true;
}

/** Accounts of one automated signup wave (signup-waves/repository.ts). */
export function isSignupWavePool(anchor: string | undefined): boolean {
  return anchor?.startsWith(SIGNUP_WAVE_PREFIX) === true;
}

/** Accounts on throwaway mail, one pool per day of sign-up. */
export const THROWAWAY_PREFIX = "mx-disposable:";

/** Shared by accounts nobody can tell apart: none of them counts as a new person. */
export function isAutomatedPool(anchor: string | undefined): boolean {
  return (
    isSignupWavePool(anchor) || anchor?.startsWith(THROWAWAY_PREFIX) === true
  );
}

/** Adopt accounts that address the same inbox. Gmail aliases can already
 * have independent network assignments; move only the verified inbox group. */
export async function joinEmailAliasPool(
  user: { id: string; createdAt: Date; email: string },
  now: Date,
  logger: EndpointLogger,
): Promise<RelatedFreePool | null> {
  const period = monthPeriod(now);
  const member = `user:${user.id}`;
  const peers = await findAliasAccounts(user.email, user.id);
  if (peers.length === 0) {
    return null;
  }
  const group = [{ id: user.id, createdAt: user.createdAt }, ...peers]
    .toSorted(
      (a, b) =>
        a.createdAt.getTime() - b.createdAt.getTime() ||
        a.id.localeCompare(b.id),
    )
    .map(({ id }) => `user:${id}`);
  const { resolvedAnchor, joined: isNew } = await db.transaction(async (tx) => {
    await lockRelatedMembership(tx, period);
    const joinedNow =
      (await findPersonalGroup(tx, period, member)) === undefined;
    // Peers that have not been read this month still belong to their group.
    for (const key of group) {
      await carryPersonalGroup(tx, key, now);
    }
    const gmail = GMAIL_DOMAINS.includes(emailDomain(user.email) ?? "");
    const memberships = await tx
      .select({ anchor: freePoolClaims.subnet, kind: freePoolClaims.kind })
      .from(freePoolClaims)
      .where(
        and(
          inArray(freePoolClaims.kind, ["related", "personal"]),
          eq(freePoolClaims.period, period),
          inArray(freePoolClaims.poolKey, group),
        ),
      )
      // The pool in use before the remembered group.
      .orderBy(desc(freePoolClaims.kind));
    const anchor = gmail
      ? (memberships.find((membership) =>
          membership.anchor.startsWith("inbox:"),
        )?.anchor ?? `inbox:${group[0] ?? member}`)
      : (memberships.find(
          // Only its own rule puts an account into a signup wave.
          (membership) => !isSignupWavePool(membership.anchor),
        )?.anchor ??
        group[0] ??
        member);
    // Reservations follow old -> new under row-independent advisory locks.
    // Inbox migration only takes existing network locks before the inbox lock.
    const networkAnchors = gmail
      ? [
          ...new Set(
            memberships
              .map((membership) => membership.anchor)
              .filter((key) => key !== anchor),
          ),
        ].toSorted()
      : [];
    for (const key of [...networkAnchors, anchor]) {
      await lockRelatedFreePool(tx, key, period);
    }
    // Keep an alias's direct account peers with it when its pool moves.
    // Hosting and mail network pools can also contain unrelated accounts.
    const directAnchors = networkAnchors.filter(
      (key) =>
        key.startsWith("user:") &&
        memberships.some(
          (entry) => entry.kind === "related" && entry.anchor === key,
        ),
    );
    const moved = directAnchors.length
      ? await tx
          .update(freePoolClaims)
          .set({ subnet: anchor })
          .where(
            and(
              eq(freePoolClaims.kind, "related"),
              eq(freePoolClaims.period, period),
              inArray(freePoolClaims.subnet, directAnchors),
            ),
          )
          .returning({ member: freePoolClaims.poolKey })
      : [];
    for (const key of directAnchors) {
      await mergePersonalGroups(tx, period, key, anchor);
    }
    await tx
      .insert(freePoolClaims)
      .values(
        group.map<typeof freePoolClaims.$inferInsert>((poolKey) => ({
          kind: "related",
          subnet: anchor,
          period,
          poolKey,
          granted: true,
        })),
      )
      .onConflictDoUpdate({
        target: [
          freePoolClaims.kind,
          freePoolClaims.period,
          freePoolClaims.poolKey,
        ],
        set: { subnet: anchor },
        setWhere: sql`${gmail} AND ${freePoolClaims.subnet} NOT LIKE 'inbox:%'`,
      });
    const joined = await tx
      .select({ member: freePoolClaims.poolKey })
      .from(freePoolClaims)
      .where(
        and(
          eq(freePoolClaims.kind, "related"),
          eq(freePoolClaims.period, period),
          eq(freePoolClaims.subnet, anchor),
          inArray(freePoolClaims.poolKey, group),
        ),
      );
    if (joined.length > 1) {
      await linkPersonally(
        tx,
        period,
        isPersonalAnchor(anchor) ? anchor : (group[0] ?? member),
        [...joined, ...moved].map((row) => row.member),
      );
    }
    return {
      resolvedAnchor: (await findLink(tx, period, member)) ?? anchor,
      joined: joinedNow,
    };
  });
  if (isNew) {
    await recordAntiFarmingEvent(
      { kind: "duplicate_email", emailDomain: emailDomain(user.email) },
      logger,
    );
  }
  logger.debug("Free pool shared with accounts on the same inbox", {
    member,
    relatedAccounts: peers.length,
  });
  return { anchor: resolvedAnchor, member, period };
}

/** Draw from the personal group's pool this month. */
export async function joinPersonalPool(
  tx: Tx,
  period: string,
  member: string,
  carried: string,
): Promise<string> {
  await lockRelatedMembership(tx, period);
  // The group can have merged with another one since it was carried over.
  const anchor = (await findPersonalGroup(tx, period, member)) ?? carried;
  await lockRelatedFreePool(tx, anchor, period);
  await tx
    .insert(freePoolClaims)
    .values({
      kind: "related",
      subnet: anchor,
      period,
      poolKey: member,
      granted: true,
    })
    .onConflictDoNothing();
  return (await findLink(tx, period, member)) ?? anchor;
}

/**
 * Whether a direct link may put two accounts into one pool. Past the limit only
 * the same name and browser may; anyone else shares the next pool on that link.
 */
export async function hasRoomFor(
  tx: Tx,
  period: string,
  current: PoolIdentity,
  candidate: PoolIdentity,
): Promise<boolean> {
  if (sameNameAndBrowser(current, candidate)) {
    return true;
  }
  const own = await personalGroupSize(tx, period, `user:${current.id}`);
  const other = await personalGroupSize(tx, period, `user:${candidate.id}`);
  return (
    (own.anchor !== undefined && own.anchor === other.anchor) ||
    own.size + other.size <= PERSONAL_POOL_LIMIT
  );
}

/** Only shared free use and live holds cross the boundary. Paid packs, wallet
 * ownership, and individual transaction history remain local to each account. */
export async function readRelatedFreeUsage(
  pool: RelatedFreePool,
  walletIds: string[],
  reader: Reader = db,
  includeHolds = false,
  since?: Date,
): Promise<{
  spent: number;
  held: number;
  carryover: number;
  shared: boolean;
}> {
  const hosting = isHostingFreePool(pool.anchor);
  const memberFilter = and(
    eq(freePoolClaims.kind, "related"),
    eq(freePoolClaims.period, pool.period),
    eq(freePoolClaims.subnet, pool.anchor),
    ne(freePoolClaims.poolKey, pool.member),
  );
  const [peer] = await reader
    .select({ key: freePoolClaims.poolKey })
    .from(freePoolClaims)
    .where(memberFilter)
    .limit(1);
  if (!hosting && !peer) {
    return { spent: 0, held: 0, carryover: 0, shared: false };
  }
  // The local balance routines still subtract old carryover rows. Return their
  // amount so callers can offset those rows against this network's real usage.
  const carryover =
    hosting && !since && walletIds.length > 0
      ? sql`(SELECT coalesce(sum((${creditTransactions.metadata}->>'freeCreditsUsed')::numeric), 0)
        FROM ${creditTransactions}
        WHERE ${creditTransactions.freePeriodId} = ${pool.period}
          AND ${creditTransactions.type} = ${CreditTransactionType.USAGE}
          AND ${inArray(creditTransactions.walletId, walletIds)}
          AND NOT (${notSignupCarryover}))::float8`
      : sql`0::float8`;
  const query = await reader.execute<{ spent: number; carryover: number }>(sql`
    WITH members AS MATERIALIZED (
      SELECT left(pool_key, 4) AS prefix, substring(pool_key FROM 6)::uuid AS id
      FROM ${freePoolClaims}
      WHERE ${memberFilter}
    ), peer_leads AS MATERIALIZED (
      SELECT related.lead_id FROM members
      CROSS JOIN LATERAL (${userPoolLeadIdsSql(sql`members.id`)}) related
      WHERE members.prefix = 'user'
      UNION
      (${peerGuestPoolWalletLeadIdsSql(sql`SELECT id FROM members WHERE prefix = 'lead'`)})
    ), peer_wallets AS MATERIALIZED (
      -- Settle the pool's own wallets first. The planner cannot estimate the
      -- member walk; joined directly, it totalled every wallet on the platform
      -- and only then kept the pool's.
      SELECT wallet.id
      FROM peer_leads
      CROSS JOIN LATERAL (
        SELECT ${creditWallets.id} FROM ${creditWallets}
        WHERE ${creditWallets.leadId} = peer_leads.lead_id
        OFFSET 0
      ) wallet
      WHERE ${walletIds.length ? notInArray(sql`wallet.id`, walletIds) : sql`true`}
    )
    SELECT coalesce(sum(used.credits), 0)::float8 AS spent,
      ${carryover} AS carryover
    FROM peer_wallets
    CROSS JOIN LATERAL (
      SELECT sum(${
        since
          ? sql`(${creditTransactions.metadata}->>'freeCreditsUsed')::numeric`
          : monthlyFreeUsageCredits
      }) AS credits
      FROM ${creditTransactions}
      WHERE ${creditTransactions.walletId} = peer_wallets.id
        AND ${since ? sql`${creditTransactions.createdAt} >= ${since}` : eq(creditTransactions.freePeriodId, pool.period)}
        AND ${creditTransactions.type} = ${CreditTransactionType.USAGE}
        AND ${hosting || since ? notSignupCarryover : sql`true`}
      OFFSET 0
    ) used
  `);
  const holds =
    includeHolds && peer
      ? await reader
          .select({
            total: sql<number>`coalesce(sum(${creditHolds.amount}), 0)::float8`,
            apiProvider: creditHolds.apiProvider,
          })
          .from(creditHolds)
          .where(
            and(
              inArray(
                creditHolds.poolKey,
                reader
                  .select({
                    key: sql<string>`CASE WHEN left(pool_key, 4) = 'user' THEN 'USER_POOL:' ELSE 'LEAD_POOL:' END || substring(pool_key FROM 6)`,
                  })
                  .from(freePoolClaims)
                  .where(memberFilter),
              ),
              gt(creditHolds.expiresAt, new Date()),
            ),
          )
          .groupBy(creditHolds.apiProvider)
      : [];
  return {
    spent: query.rows[0]?.spent ?? 0,
    // The shared cap counts free credits, and holds are listed credits.
    held: holds.reduce(
      (sum, { total, apiProvider }) =>
        sum + freeCreditCost(total, apiProvider ?? undefined),
      0,
    ),
    carryover: query.rows[0]?.carryover ?? 0,
    shared: Boolean(peer),
  };
}

/** Keep the budget reservation until refill, including after a reversal:
 * the payer may already have spent from it. */
async function reservePayerAllowance(
  pool: RelatedFreePool,
  tx?: Tx,
): Promise<boolean> {
  const budgetClaims = and(
    eq(freePoolClaims.kind, "payer_allowance"),
    eq(freePoolClaims.subnet, "payer_allowance"),
    eq(freePoolClaims.period, pool.period),
  );
  const [existing] = await (tx ?? db)
    .select({ id: freePoolClaims.id })
    .from(freePoolClaims)
    .where(and(budgetClaims, eq(freePoolClaims.poolKey, pool.member)))
    .limit(1);
  if (existing) {
    return true;
  }
  const reserve = async (writer: Tx): Promise<boolean> => {
    await writer.execute(
      sql`SELECT pg_advisory_xact_lock(hashtextextended(${`payer-allowance:${pool.period}`}, 0))`,
    );
    const [claims] = await writer
      .select({
        used: sql<number>`count(*)::int`,
        alreadyReserved: sql<boolean>`coalesce(bool_or(${freePoolClaims.poolKey} = ${pool.member}), false)`,
      })
      .from(freePoolClaims)
      .where(budgetClaims);
    if (claims?.alreadyReserved) {
      return true;
    }
    if (
      ((claims?.used ?? 0) + 1) * FREE_CREDIT_SIGNED_IN_TOTAL >
      PAYER_ALLOWANCE_MONTHLY_CREDIT_BUDGET
    ) {
      return false;
    }
    await writer.insert(freePoolClaims).values({
      kind: "payer_allowance",
      subnet: "payer_allowance",
      period: pool.period,
      poolKey: pool.member,
      granted: true,
    });
    return true;
  };
  return tx ? await reserve(tx) : await db.transaction(reserve);
}

/** The network can reduce the newsletter tier, while a clean payer can keep
 * the signed-in allowance within the monthly budget. */
export async function readRelatedMonthlyFreeCap(
  pool: RelatedFreePool,
  walletIds: string[],
  allowance: number,
  tx?: Tx,
  includeHolds = false,
): Promise<{ cap: number; showShared: boolean }> {
  const { spent, held, carryover, shared } = await readRelatedFreeUsage(
    pool,
    walletIds,
    tx,
    includeHolds,
  );
  const networkCap = Math.max(0, allowance - spent - held);
  const signedInCap = Math.min(allowance, FREE_CREDIT_SIGNED_IN_TOTAL);
  if (
    shared &&
    (networkCap < signedInCap || signedInCap === allowance) &&
    isSharedNetworkAnchor(pool.anchor) &&
    pool.member.startsWith("user:") &&
    (await hasCleanSettledPayment(
      tx ?? db,
      pool.member.slice("user:".length),
    )) &&
    (networkCap >= signedInCap || (await reservePayerAllowance(pool, tx)))
  ) {
    return {
      cap: Math.max(networkCap, signedInCap) + carryover,
      showShared: signedInCap < allowance,
    };
  }
  return {
    cap: networkCap + carryover,
    showShared: shared && !isSignupWavePool(pool.anchor),
  };
}

/** Pool keys of other members in the same related free pool (matches public_cap_reservations.pool_key). */
export async function readRelatedFreePoolKeys(
  pool: RelatedFreePool,
  reader: Reader = db,
): Promise<string[]> {
  const rows = await reader
    .select({
      key: sql<string>`CASE WHEN left(${freePoolClaims.poolKey}, 4) = 'user' THEN 'USER_POOL:' ELSE 'LEAD_POOL:' END || substring(${freePoolClaims.poolKey} FROM 6)`,
    })
    .from(freePoolClaims)
    .where(
      and(
        eq(freePoolClaims.kind, "related"),
        eq(freePoolClaims.period, pool.period),
        eq(freePoolClaims.subnet, pool.anchor),
        ne(freePoolClaims.poolKey, pool.member),
      ),
    );
  return rows.map((row) => row.key);
}

/** Read confirmed account links without creating or changing any credit pools. */
export async function readLinkedPoolAccountIds(
  userId: string,
  reader: Reader = db,
): Promise<string[]> {
  const member = `user:${userId}`;
  const period = monthPeriod(new Date());
  const anchor = await findLink(reader, period, member);
  // Hosting providers and shared mail infrastructure group unrelated people.
  if (!anchor?.startsWith("user:")) {
    return [];
  }
  const peers = await readRelatedFreePoolKeys(
    { anchor, member, period },
    reader,
  );
  return peers.flatMap((key) =>
    key.startsWith("USER_POOL:") ? [key.slice("USER_POOL:".length)] : [],
  );
}

/**
 * Which of `candidateIds` shared a confirmed account pool with this user in
 * any month since `since`. Pool links are recorded per month, so a later
 * account can miss the current month's row of an account that went quiet.
 */
export async function readPoolLinkedAccountIds(
  userId: string,
  candidateIds: string[],
  since: Date,
  reader: Reader = db,
): Promise<string[]> {
  if (candidateIds.length === 0) {
    return [];
  }
  const periods: string[] = [];
  const now = new Date();
  for (
    let month = new Date(since.getFullYear(), since.getMonth(), 1);
    month <= now;
    month = new Date(month.getFullYear(), month.getMonth() + 1, 1)
  ) {
    periods.push(monthPeriod(month));
  }
  const own = alias(freePoolClaims, "own_claims");
  const peer = alias(freePoolClaims, "peer_claims");
  const rows = await reader
    .selectDistinctOn([peer.poolKey], { key: peer.poolKey })
    .from(own)
    .innerJoin(
      peer,
      and(
        eq(peer.kind, "related"),
        eq(peer.period, own.period),
        eq(peer.subnet, own.subnet),
      ),
    )
    .where(
      and(
        eq(own.kind, "related"),
        inArray(own.period, periods),
        eq(own.poolKey, `user:${userId}`),
        // Hosting providers and shared mail infrastructure group unrelated
        // people (same rule as readLinkedPoolAccountIds).
        like(own.subnet, "user:%"),
        inArray(
          peer.poolKey,
          candidateIds.map((id) => `user:${id}`),
        ),
      ),
    );
  return rows.map(({ key }) => key.slice("user:".length));
}
