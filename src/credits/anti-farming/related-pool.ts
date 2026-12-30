import "server-only";

import {
  and,
  between,
  desc,
  eq,
  exists,
  gt,
  gte,
  inArray,
  like,
  lte,
  ne,
  notInArray,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { parseError } from "next-vibe/core/utils/parse-error";
import { isPrivateAddress } from "next-vibe/core/utils/ssrf-guard";
import { db } from "next-vibe/database";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import {
  ipPoolKey,
  ipSubnetKey,
  parseIp,
} from "next-vibe/identity/lead/ip-key";
import { users } from "next-vibe/identity/user/db";
import { canUseAccountWithEmail } from "next-vibe/identity/user/email-access";
import type { EndpointLogger } from "next-vibe/logger/types";

import { SIGNUP_WAVE_PREFIX } from "@/leads/analytics/automated-signups-sql";
import { uaFingerprintSql } from "@/leads/analytics/bot-sql";
import { hostingIdentityLookup } from "@/leads/geo/asn/lookup";
import { FREE_CREDIT_SIGNED_IN_TOTAL } from "@/products/constants";
import {
  forwardingMailNetworkKey,
  mailNetworkKey,
} from "@/user/public/signup/disposable-mx";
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
import { crawlerUserAgent } from "./crawler";
import { freePoolClaims } from "./db";
import { protectionEnv } from "./env";
import { recordAntiFarmingEvent } from "./events";
import {
  carryPersonalGroup,
  findPersonalGroup,
  hasCleanSettledPayment,
  hasPersonalGroup,
  isPersonalAnchor,
  isSharedNetworkAnchor,
  leaveWaveWhenUsed,
  linkPersonally,
  lockRelatedMembership,
  mergePersonalGroups,
  monthPeriod,
  PERSONAL_POOL_LIMIT,
  personalGroupSize,
  type PoolAnchor,
  waveClaimsOf,
} from "./personal-links";
import { hasPurchased } from "./quota";

const MINUTE_MS = 60_000;
const RAPID_WINDOW_MS = 2 * MINUTE_MS;
const DEVICE_WINDOW_MS = 30 * MINUTE_MS;
// Existing exact-IP behavior for buyers is grandfathered during expansion.
const PREVIOUS_EXACT_WINDOW_MS = 7 * 24 * 60 * MINUTE_MS;

interface PoolIdentity {
  id: string;
  createdAt: Date;
  ip: string | null;
  fingerprint: string | null;
  name: string | null;
}

interface AccountLeadIdentity extends PoolIdentity {
  observedAt: Date;
  linkedLead: boolean;
}

export interface RelatedFreePool {
  anchor: string;
  member: string;
  period: string;
}

/** A pool about to be joined: its anchor says what kind of link it is. */
type JoinedPool = RelatedFreePool & { anchor: PoolAnchor };

type Reader = Pick<typeof db, "select" | "selectDistinctOn" | "execute">;
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

const signupIp = sql<
  string | null
>`COALESCE(${leads.metadata}->>'signupIp', ${leads.ipAddress}, ${leads.metadata}->>'ipAddress')`;
const fingerprint = uaFingerprintSql(
  sql`COALESCE(${leads.userAgent}, ${leads.metadata}->>'userAgent')`,
);

function publicIp(ip: string | null): ip is string {
  return Boolean(ip && ipPoolKey(ip) && !isPrivateAddress(ip));
}

function sameNameAndBrowser(a: PoolIdentity, b: PoolIdentity): boolean {
  return (
    a.name !== null &&
    a.name === b.name &&
    a.fingerprint !== null &&
    a.fingerprint === b.fingerprint
  );
}

/** Exact signup IPs have no age limit. Weaker device signals need recent signups. */
export function relatedPoolMatch(
  current: PoolIdentity,
  prior: PoolIdentity,
  options: { exact: "off" | "ip" | "ip_ua"; short: boolean },
): boolean {
  if (!publicIp(current.ip) || !publicIp(prior.ip) || current.id === prior.id) {
    return false;
  }
  const age = current.createdAt.getTime() - prior.createdAt.getTime();
  if (age < 0 || (age === 0 && current.id <= prior.id)) {
    return false;
  }
  const sameBrowser =
    current.fingerprint !== null && current.fingerprint === prior.fingerprint;
  if (
    options.exact !== "off" &&
    ipPoolKey(current.ip) === ipPoolKey(prior.ip) &&
    (options.exact === "ip" || sameBrowser)
  ) {
    return true;
  }
  if (age > DEVICE_WINDOW_MS) {
    return false;
  }
  const sameSubnet = ipSubnetKey(current.ip) === ipSubnetKey(prior.ip);
  if (options.short && sameSubnet) {
    return sameBrowser || age <= RAPID_WINDOW_MS;
  }
  return (
    options.short &&
    sameBrowser &&
    Boolean(current.name && current.name === prior.name)
  );
}

/** Limit historical candidates to the same IP family and pool prefix in SQL. */
function sameSignupIp(ip: string): SQL | undefined {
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

async function accounts(reader: Reader, filter: SQL): Promise<PoolIdentity[]> {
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

async function linkedAccountIdentities(
  reader: Reader,
  accountIds: string[],
  from: Date,
  now: Date,
): Promise<Map<string, AccountLeadIdentity[]>> {
  // The ownership index supplies the account's leads. Owned leads leave the
  // materialized guest pools, whose members may include strangers on one IP.
  const rows = await reader
    .select({
      id: users.id,
      createdAt: users.createdAt,
      ip: sql<
        string | null
      >`COALESCE(${leads.ipAddress}, ${leads.metadata}->>'ipAddress')`,
      fingerprint,
      name: sql<string | null>`nullif(lower(btrim(${users.privateName})), '')`,
      observedAt: leads.createdAt,
      linkedLead: sql<boolean>`${userLeadLinks.linkReason} <> 'signup'
        OR (
          ${leads.metadata}->>'signupIp' IS NOT NULL AND
          ${leads.metadata}->>'signupIp' IS DISTINCT FROM
            COALESCE(${leads.ipAddress}, ${leads.metadata}->>'ipAddress')
        )`,
    })
    .from(userLeadLinks)
    .innerJoin(users, eq(users.id, userLeadLinks.userId))
    .innerJoin(leads, eq(leads.id, userLeadLinks.leadId))
    .where(
      and(
        inArray(userLeadLinks.userId, accountIds),
        between(leads.createdAt, from, now),
        eq(leads.isBot, false),
      ),
    );
  const identities = new Map<string, AccountLeadIdentity[]>();
  for (const row of rows) {
    if (publicIp(row.ip)) {
      const existing = identities.get(row.id);
      if (existing) {
        existing.push(row);
      } else {
        identities.set(row.id, [row]);
      }
    }
  }
  return identities;
}

function linkedAccountMatch(
  current: AccountLeadIdentity,
  prior: AccountLeadIdentity,
): boolean {
  return (
    (current.linkedLead || prior.linkedLead) &&
    Math.abs(current.observedAt.getTime() - prior.observedAt.getTime()) <=
      DEVICE_WINDOW_MS &&
    relatedPoolMatch(current, prior, { exact: "off", short: true })
  );
}

function accountObservations(
  identity: PoolIdentity,
  linked: Map<string, AccountLeadIdentity[]>,
): AccountLeadIdentity[] {
  return [
    { ...identity, observedAt: identity.createdAt, linkedLead: false },
    ...(linked.get(identity.id) ?? []),
  ];
}

async function guests(reader: Reader, filter: SQL): Promise<PoolIdentity[]> {
  return await reader
    .select({
      id: leads.id,
      createdAt: leads.createdAt,
      ip: signupIp,
      fingerprint,
      name: sql<null>`NULL`,
    })
    .from(leads)
    .where(
      and(
        filter,
        eq(leads.isBot, false),
        sql`${leads.convertedUserId} IS NULL AND NOT EXISTS (
        SELECT 1 FROM ${userLeadLinks} WHERE ${userLeadLinks.leadId} = ${leads.id}
      )`,
      ),
    );
}

async function findLink(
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

/**
 * A hosting pool uses the ASN as its anchor for both leads and accounts.
 * A crawler user agent links the same way but records `crawler_pool_link`,
 * so crawler cohorts stay visible without feeding the burst alert.
 */
async function joinHostingPool(
  pool: JoinedPool,
  ip: string,
  lookup: Awaited<ReturnType<typeof hostingIdentityLookup>>,
  logger: EndpointLogger,
  userAgent: string | null = null,
): Promise<RelatedFreePool> {
  const { anchor, member, period } = pool;
  const result = await db.transaction(async (tx) => {
    await lockRelatedFreePool(tx, anchor, period);
    const assigned = await findLink(tx, period, member);
    if (
      assigned &&
      (isHostingFreePool(assigned) ||
        assigned.startsWith("inbox:") ||
        assigned.startsWith("mx-fwd:") ||
        assigned.startsWith("mx-disposable:"))
    ) {
      return { anchor: assigned, joined: false };
    }
    const [existing] = await tx
      .select({ key: freePoolClaims.poolKey })
      .from(freePoolClaims)
      .where(
        and(
          eq(freePoolClaims.kind, "related"),
          eq(freePoolClaims.period, period),
          eq(freePoolClaims.subnet, anchor),
        ),
      )
      .limit(1);
    const members = new Set([member]);
    // Adopt earlier free debits on first use this period. A new wallet with
    // no usage joins on its own and records its own burst signal.
    if (!existing) {
      const activeWallet = (
        leadId: typeof leads.id | typeof userLeadLinks.leadId,
      ): SQL =>
        exists(
          tx
            .select({ id: creditWallets.id })
            .from(creditWallets)
            .where(
              and(
                eq(creditWallets.leadId, leadId),
                exists(
                  tx
                    .select({ id: creditTransactions.id })
                    .from(creditTransactions)
                    .where(
                      and(
                        eq(creditTransactions.walletId, creditWallets.id),
                        eq(creditTransactions.freePeriodId, period),
                        eq(
                          creditTransactions.type,
                          CreditTransactionType.USAGE,
                        ),
                        notSignupCarryover,
                        sql`(${creditTransactions.metadata}->>'freeCreditsUsed')::numeric > 0`,
                      ),
                    ),
                ),
              ),
            ),
        );
      const activeAccount = exists(
        tx
          .select({ leadId: userLeadLinks.leadId })
          .from(userLeadLinks)
          .where(
            and(
              eq(userLeadLinks.userId, users.id),
              activeWallet(userLeadLinks.leadId),
            ),
          ),
      );
      const active = [
        ...(await accounts(tx, activeAccount)).map((identity) => ({
          ...identity,
          prefix: "user",
        })),
        ...(await guests(tx, activeWallet(leads.id))).map((identity) => ({
          ...identity,
          prefix: "lead",
        })),
      ];
      for (const identity of active) {
        if (
          publicIp(identity.ip) &&
          `asn:${String(lookup(identity.ip))}` === anchor
        ) {
          members.add(`${identity.prefix}:${identity.id}`);
        }
      }
    }
    await tx
      .insert(freePoolClaims)
      .values(
        [...members].map<typeof freePoolClaims.$inferInsert>((poolKey) => ({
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
        setWhere: sql`${freePoolClaims.subnet} NOT LIKE 'asn:%'
          AND ${freePoolClaims.subnet} NOT LIKE 'mx-fwd:%'
          AND ${freePoolClaims.subnet} NOT LIKE 'mx-disposable:%'
          AND ${freePoolClaims.subnet} NOT LIKE 'inbox:%'`,
      });
    return {
      anchor: (await findLink(tx, period, member)) ?? anchor,
      joined: Boolean(existing) || members.size > 1,
    };
  });
  if (result.joined && result.anchor === anchor) {
    await recordAntiFarmingEvent(
      {
        kind: crawlerUserAgent(userAgent)
          ? "crawler_pool_link"
          : "related_pool_link",
        subnet: ipSubnetKey(ip),
      },
      logger,
    );
  }
  return { ...pool, anchor: result.anchor };
}

/**
 * Accounts whose email domains share a self-run mail server (same MX IP, no
 * major provider) share one pool: a temp-mail farm rotating its own domains
 * from rotating residential proxies is one network even when IP signals miss
 * it. Membership lives in the claims, so the first account anchors the pool.
 */
async function joinMailNetworkPool(
  pool: JoinedPool,
  ip: string | null,
  domain: string,
  logger: EndpointLogger,
  forwarding = false,
): Promise<RelatedFreePool> {
  const { anchor, member, period } = pool;
  const result = await db.transaction(async (tx) => {
    if (forwarding) {
      await lockRelatedMembership(tx, period);
    }
    const assigned = await findLink(tx, period, member);
    if (assigned && (!forwarding || assigned === anchor)) {
      return { anchor: assigned, joined: false };
    }
    if (assigned) {
      await lockCurrentRelatedFreePool(tx, { ...pool, anchor: assigned });
    }
    await lockRelatedFreePool(tx, anchor, period);
    const [existing] = await tx
      .select({ key: freePoolClaims.poolKey })
      .from(freePoolClaims)
      .where(
        and(
          eq(freePoolClaims.kind, "related"),
          eq(freePoolClaims.period, period),
          eq(freePoolClaims.subnet, anchor),
        ),
      )
      .limit(1);
    await tx
      .insert(freePoolClaims)
      .values({
        kind: "related",
        subnet: anchor,
        period,
        poolKey: member,
        granted: true,
      })
      .onConflictDoUpdate({
        target: [
          freePoolClaims.kind,
          freePoolClaims.period,
          freePoolClaims.poolKey,
        ],
        set: { subnet: anchor },
        setWhere: sql`${forwarding} AND ${freePoolClaims.subnet} = ${assigned ?? anchor}`,
      });
    return {
      anchor: (await findLink(tx, period, member)) ?? anchor,
      joined: Boolean(existing),
    };
  });
  if (result.joined && result.anchor === anchor) {
    await recordAntiFarmingEvent(
      {
        kind: "related_pool_link",
        subnet: ipSubnetKey(ip),
        emailDomain: domain,
      },
      logger,
    );
  }
  return { ...pool, anchor: result.anchor };
}

/** Adopt accounts that address the same inbox. Gmail aliases can already
 * have independent network assignments; move only the verified inbox group. */
async function joinEmailAliasPool(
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
  const resolvedAnchor = await db.transaction(async (tx) => {
    await lockRelatedMembership(tx, period);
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
    return (await findLink(tx, period, member)) ?? anchor;
  });
  logger.debug("Free pool shared with accounts on the same inbox", {
    member,
    relatedAccounts: peers.length,
  });
  return { anchor: resolvedAnchor, member, period };
}

/** Draw from the personal group's pool this month. */
async function joinPersonalPool(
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
async function hasRoomFor(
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

/** Record hosting visitors even when they only load a document. Credit reads
 * independently resolve the same membership before using the free allowance. */
export async function linkHostingGuestPool(
  leadId: string,
  ip: string | null | undefined,
  userAgent: string | null | undefined,
  logger: EndpointLogger,
): Promise<void> {
  if (
    protectionEnv.FREE_ASN_BUDGET_MODE !== "enforce" ||
    !ip ||
    !publicIp(ip)
  ) {
    return;
  }
  try {
    const lookup = await hostingIdentityLookup(logger, false);
    const asn = lookup(ip);
    if (asn !== null) {
      await joinHostingPool(
        {
          anchor: `asn:${String(asn)}`,
          member: `lead:${leadId}`,
          period: monthPeriod(new Date()),
        },
        ip,
        lookup,
        logger,
        userAgent ?? null,
      );
    }
  } catch (error) {
    logger.warn("Could not link hosting guest free credits", parseError(error));
  }
}

/** Resolve the network for this period or join a recent related identity. */
export async function resolveRelatedFreePool(
  member: string,
  logger: EndpointLogger,
  now: Date = new Date(),
): Promise<RelatedFreePool | null> {
  const account = member.startsWith("user:");
  const id = member.slice(5);
  const exact =
    account && protectionEnv.FREE_IP_LINK_MODE === "enforce"
      ? protectionEnv.FREE_IP_LINK_RULES
      : "off";
  const short = protectionEnv.FREE_RELATED_POOL_MODE === "enforce";
  const asnEnabled = protectionEnv.FREE_ASN_BUDGET_MODE === "enforce";
  // Accounts always resolve: the inbox-alias link has no env switch.
  if (!account && exact === "off" && !short && !asnEnabled) {
    return null;
  }
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const period = monthPeriod(now);
  const identityQuery = account
    ? db
        .select({
          id: users.id,
          createdAt: users.createdAt,
          ip: signupIp,
          fingerprint,
          name: sql<
            string | null
          >`nullif(lower(btrim(${users.privateName})), '')`,
          email: users.email,
        })
        .from(users)
        .leftJoin(userLeadLinks, eq(userLeadLinks.userId, users.id))
        .leftJoin(leads, eq(leads.id, userLeadLinks.leadId))
        .where(
          and(
            eq(users.id, id),
            canUseAccountWithEmail(),
            eq(users.isBanned, false),
          ),
        )
        .orderBy(
          sql`CASE WHEN ${userLeadLinks.linkReason} = 'signup' THEN 0 ELSE 1 END`,
          userLeadLinks.createdAt,
        )
        .limit(1)
    : db
        .select({
          id: leads.id,
          createdAt: leads.createdAt,
          ip: signupIp,
          fingerprint,
          name: sql<null>`NULL`,
          email: sql<null>`NULL`,
        })
        .from(leads)
        .where(and(eq(leads.id, id), eq(leads.isBot, false)))
        .limit(1);
  const [storedAnchor, [identity], grouped] = await Promise.all([
    findLink(db, period, member),
    identityQuery,
    account && short ? hasPersonalGroup(db, member, now) : false,
  ]);
  let known = storedAnchor;
  if (known && isSignupWavePool(known)) {
    if (!account || !(await leaveWaveWhenUsed(db, id, now))) {
      return { anchor: known, member, period };
    }
    known = undefined;
  }
  // The month's first read: the group from before the refill comes along.
  const personal =
    grouped && !known
      ? await db.transaction(
          async (tx) => await carryPersonalGroup(tx, member, now),
        )
      : undefined;
  const canRecheckAccount =
    account && short && (!known || known.startsWith("user:"));
  if (
    known &&
    (known.startsWith("inbox:") ||
      /^mx-fwd:[^:]+$/.test(known) ||
      (!account &&
        !canRecheckAccount &&
        (!asnEnabled || isHostingFreePool(known))))
  ) {
    return { anchor: known, member, period };
  }
  if (!identity) {
    return null;
  }
  const aliasPool = async (): Promise<RelatedFreePool | null> =>
    identity.email
      ? await joinEmailAliasPool(
          {
            id: identity.id,
            createdAt: identity.createdAt,
            email: identity.email,
          },
          now,
          logger,
        )
      : null;
  const primaryIp = publicIp(identity.ip) ? identity.ip : null;
  const domain = identity.email ? emailDomain(identity.email) : null;
  if (domain && short) {
    // Verified mail routing identifies the same cohort even if each signup
    // uses a different IP, a VPN, or already opened a standalone free pool.
    const forwarding = await forwardingMailNetworkKey(domain);
    if (forwarding) {
      return await joinMailNetworkPool(
        { anchor: forwarding, member, period },
        primaryIp,
        domain,
        logger,
        true,
      );
    }
    if (known?.startsWith("mx-fwd:")) {
      return { anchor: known, member, period };
    }
  }
  const recentAccount =
    canRecheckAccount &&
    now.getTime() >= identity.createdAt.getTime() &&
    now.getTime() - identity.createdAt.getTime() <= DEVICE_WINDOW_MS;
  const gmail = GMAIL_DOMAINS.includes(domain ?? "");
  // An account can open its ordinary pool before the inbox alias exists.
  // Recheck it before returning that pool, even after the device window.
  const inbox =
    gmail && (!known || known.startsWith("user:") || isHostingFreePool(known))
      ? await aliasPool()
      : null;
  if (inbox) {
    return inbox;
  }
  const network =
    !known && account && short && domain ? await mailNetworkKey(domain) : null;
  if (domain && network?.startsWith("mx-disposable:")) {
    return await joinMailNetworkPool(
      { anchor: network, member, period },
      primaryIp,
      domain,
      logger,
    );
  }
  const lookup = asnEnabled
    ? await hostingIdentityLookup(logger, false)
    : undefined;
  const asn = lookup?.(primaryIp) ?? null;
  if (lookup && asn !== null && primaryIp) {
    return await joinHostingPool(
      { anchor: `asn:${String(asn)}`, member, period },
      primaryIp,
      lookup,
      logger,
    );
  }
  if (!known && personal) {
    // A shared network forms its pool again first, as in every month.
    if (domain && network) {
      return await joinMailNetworkPool(
        { anchor: network, member, period },
        primaryIp,
        domain,
        logger,
      );
    }
    known = await db.transaction(
      async (tx) => await joinPersonalPool(tx, period, member, personal),
    );
  }
  if (known && !recentAccount) {
    return { anchor: known, member, period };
  }
  if (!known && !gmail) {
    const otherAlias = await aliasPool();
    if (otherAlias) {
      return otherAlias;
    }
  }
  if (domain && network) {
    return await joinMailNetworkPool(
      { anchor: network, member, period },
      primaryIp,
      domain,
      logger,
    );
  }
  if (!primaryIp && !recentAccount) {
    return known ? { anchor: known, member, period } : null;
  }
  if (
    (identity.createdAt < monthStart && exact === "off") ||
    (exact === "off" && !short)
  ) {
    return known ? { anchor: known, member, period } : null;
  }
  const from = new Date(
    Math.max(
      monthStart.getTime(),
      identity.createdAt.getTime() - DEVICE_WINDOW_MS,
    ),
  );
  // Guest pools only ever match prior guests in the same subnet (exact is
  // always "off" and guest name is always null in relatedPoolMatch), so lock
  // per guest subnet instead of serializing every new guest worldwide behind
  // one global lock, and pre-filter IPv4 candidates to the same /24 before
  // running the user_lead_links anti-join.
  const guestSubnet = !account ? ipSubnetKey(identity.ip) : null;
  const membershipLockKey =
    guestSubnet !== null
      ? `related-free-membership:${period}:guest:${guestSubnet}`
      : `related-free-membership:${period}`;
  const parsedGuestIp = !account ? parseIp(identity.ip) : null;
  let guestSubnetSqlFilter: SQL | undefined;
  if (parsedGuestIp?.v === 4) {
    const v4Prefix = `${String(parsedGuestIp.octets[0])}.${String(parsedGuestIp.octets[1])}.${String(parsedGuestIp.octets[2])}.`;
    guestSubnetSqlFilter = or(
      sql`btrim(${signupIp}) LIKE ${`${v4Prefix}%`}`,
      sql`lower(btrim(${signupIp})) LIKE ${`::ffff:${v4Prefix}%`}`,
    );
  }
  const result = await db.transaction(async (tx) => {
    await tx.execute(
      sql`SELECT pg_advisory_xact_lock(hashtextextended(${membershipLockKey}, 0))`,
    );
    const assigned = await findLink(tx, period, member);
    if (assigned && (!recentAccount || !assigned.startsWith("user:"))) {
      return { anchor: assigned, linkedIp: null };
    }
    const candidates = account
      ? await accounts(
          tx,
          or(
            between(
              users.createdAt,
              from,
              recentAccount ? now : identity.createdAt,
            ),
            !assigned && exact !== "off" && primaryIp
              ? and(
                  lte(users.createdAt, identity.createdAt),
                  eq(userLeadLinks.linkReason, "signup"),
                  sameSignupIp(primaryIp),
                )
              : undefined,
          ) ?? gte(users.createdAt, from),
        )
      : await guests(
          tx,
          guestSubnetSqlFilter
            ? (and(
                between(leads.createdAt, from, identity.createdAt),
                guestSubnetSqlFilter,
              ) ?? between(leads.createdAt, from, identity.createdAt))
            : between(leads.createdAt, from, identity.createdAt),
        );
    const recentCandidates = recentAccount
      ? candidates.filter(
          (candidate) =>
            candidate.id !== identity.id &&
            Math.abs(
              identity.createdAt.getTime() - candidate.createdAt.getTime(),
            ) <= DEVICE_WINDOW_MS,
        )
      : [];
    const linked =
      recentCandidates.length > 0
        ? await linkedAccountIdentities(
            tx,
            [identity.id, ...recentCandidates.map((candidate) => candidate.id)],
            new Date(
              Math.max(monthStart.getTime(), now.getTime() - DEVICE_WINDOW_MS),
            ),
            now,
          )
        : new Map<string, AccountLeadIdentity[]>();
    const currentObservations = accountObservations(identity, linked);
    // Only its own rule puts an account into a signup wave: a stranger on the
    // same network must not inherit the wave's used-up allowance.
    const waveMembers = new Set(
      account && candidates.length > 0
        ? (
            await tx
              .select({ key: freePoolClaims.poolKey })
              .from(freePoolClaims)
              .where(
                waveClaimsOf(
                  candidates.map(({ id: candidate }) => `user:${candidate}`),
                  now,
                ),
              )
          ).map(({ key }) => key)
        : [],
    );
    let linkedIp: string | null = null;
    let match: PoolIdentity | undefined;
    // Someone with the same name and browser first: their pool takes the
    // account in even when it is full.
    for (const candidate of candidates.toSorted(
      (a, b) =>
        Number(sameNameAndBrowser(identity, b)) -
          Number(sameNameAndBrowser(identity, a)) ||
        a.createdAt.getTime() - b.createdAt.getTime() ||
        a.id.localeCompare(b.id),
    )) {
      if (
        candidate.id === identity.id ||
        waveMembers.has(`user:${candidate.id}`) ||
        (lookup?.(candidate.ip) ?? null) !== null
      ) {
        continue;
      }
      if (
        !assigned &&
        relatedPoolMatch(identity, candidate, {
          exact,
          short: short && candidate.createdAt >= from,
        })
      ) {
        // A known pair keeps sharing on later refills. A newly discovered
        // match across distant signups also needs corroboration because IPs
        // can be reassigned to unrelated households.
        const oldSignupPair =
          identity.createdAt.getTime() - candidate.createdAt.getTime() >
          PREVIOUS_EXACT_WINDOW_MS;
        if (
          oldSignupPair &&
          (!identity.name ||
            identity.name !== candidate.name ||
            !identity.fingerprint ||
            identity.fingerprint !== candidate.fingerprint)
        ) {
          continue;
        }
        if (
          account &&
          (oldSignupPair || candidate.createdAt < monthStart) &&
          ((await hasPurchased(identity.id, tx)) ||
            (await hasPurchased(candidate.id, tx)))
        ) {
          continue;
        }
        if (account) {
          await carryPersonalGroup(tx, `user:${candidate.id}`, now);
          if (!(await hasRoomFor(tx, period, identity, candidate))) {
            continue;
          }
        }
        match = candidate;
        linkedIp = primaryIp;
        break;
      }
      if (!linked.has(identity.id) && !linked.has(candidate.id)) {
        continue;
      }
      const candidateObservations = accountObservations(candidate, linked);
      const observation = currentObservations.find(
        (current) =>
          (lookup?.(current.ip) ?? null) === null &&
          candidateObservations.some(
            (prior) =>
              (lookup?.(prior.ip) ?? null) === null &&
              (linkedAccountMatch(current, prior) ||
                linkedAccountMatch(prior, current)),
          ),
      );
      if (observation?.ip) {
        const peer = `user:${candidate.id}`;
        await carryPersonalGroup(tx, peer, now);
        const peerAnchor =
          (await findLink(tx, period, peer)) ??
          (await findPersonalGroup(tx, period, peer));
        if (
          assigned &&
          peerAnchor &&
          (!peerAnchor.startsWith("user:") || peerAnchor === assigned)
        ) {
          continue;
        }
        if (!(await hasRoomFor(tx, period, identity, candidate))) {
          continue;
        }
        match = candidate;
        linkedIp = observation.ip;
        break;
      }
    }
    if (assigned && !match) {
      return { anchor: assigned, linkedIp: null };
    }
    if (!primaryIp && !match) {
      return { anchor: null, linkedIp: null };
    }
    const priorMember = match
      ? `${account ? "user" : "lead"}:${match.id}`
      : member;
    const priorAnchor =
      (await findLink(tx, period, priorMember)) ??
      (await findPersonalGroup(tx, period, priorMember));
    // Merge toward the greater anchor so spending can follow a moved claim
    // while holding its previous lock, in the same order as the merge.
    const anchors = [
      ...new Set(
        [assigned, priorAnchor].filter(
          (key): key is string => key !== undefined,
        ),
      ),
    ].toSorted();
    const anchor = anchors.at(-1) ?? priorMember;
    for (const key of anchors.length ? anchors : [anchor]) {
      await lockRelatedFreePool(tx, key, period);
    }
    const [previousAnchor] = anchors;
    if (previousAnchor && previousAnchor !== anchor) {
      await tx
        .update(freePoolClaims)
        .set({ subnet: anchor })
        .where(
          and(
            eq(freePoolClaims.kind, "related"),
            eq(freePoolClaims.period, period),
            eq(freePoolClaims.subnet, previousAnchor),
          ),
        );
      if (isPersonalAnchor(anchor)) {
        await mergePersonalGroups(tx, period, previousAnchor, anchor);
      }
    }
    await tx
      .insert(freePoolClaims)
      .values(
        [...new Set([member, priorMember])].map<
          typeof freePoolClaims.$inferInsert
        >((poolKey) => ({
          kind: "related",
          subnet: anchor,
          period,
          poolKey,
          granted: true,
        })),
      )
      .onConflictDoNothing();
    if (account && match) {
      // In a network's pool the two still belong together next month.
      const group = isPersonalAnchor(anchor)
        ? anchor
        : ((await findPersonalGroup(tx, period, priorMember)) ??
          (await findPersonalGroup(tx, period, member)) ??
          priorMember);
      await linkPersonally(tx, period, group, [member, priorMember]);
    }
    return { anchor, linkedIp };
  });
  if (result.linkedIp) {
    await recordAntiFarmingEvent(
      { kind: "related_pool_link", subnet: ipSubnetKey(result.linkedIp) },
      logger,
    );
  }
  return result.anchor ? { anchor: result.anchor, member, period } : null;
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
