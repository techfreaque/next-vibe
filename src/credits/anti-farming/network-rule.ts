/**
 * The pools before 2027-01: everybody on one hosting network, one mail server
 * or one signup IP shared an allowance. They stopped more visitors than gamers.
 * Only used while the shared pool's stored rule is "hours" (public-cap/rule.ts);
 * this file and its tests go once nobody needs that way back.
 */

import "server-only";

import {
  and,
  between,
  eq,
  exists,
  gte,
  inArray,
  lte,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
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

import { hostingIdentityLookup } from "@/leads/geo/asn/lookup";
import {
  forwardingMailNetworkKey,
  mailNetworkKey,
} from "@/user/public/signup/disposable-mx";
import {
  emailDomain,
  GMAIL_DOMAINS,
} from "@/user/public/signup/email-identity";

import { creditTransactions, creditWallets } from "../db";
import { CreditTransactionType } from "../enum";
import { notSignupCarryover } from "../usage-filter";
import { crawlerUserAgent } from "./crawler";
import { freePoolClaims } from "./db";
import { protectionEnv } from "./env";
import { recordAntiFarmingEvent } from "./events";
import {
  carryPersonalGroup,
  findPersonalGroup,
  hasPersonalGroup,
  isPersonalAnchor,
  leaveWaveWhenUsed,
  linkPersonally,
  lockRelatedMembership,
  mergePersonalGroups,
  monthPeriod,
  type PoolAnchor,
  waveClaimsOf,
} from "./personal-links";
import { hasPurchased } from "./quota";
import {
  accounts,
  findLink,
  fingerprint,
  hasRoomFor,
  isHostingFreePool,
  isSignupWavePool,
  joinEmailAliasPool,
  joinPersonalPool,
  lockCurrentRelatedFreePool,
  lockRelatedFreePool,
  type PoolIdentity,
  publicIp,
  type Reader,
  type RelatedFreePool,
  sameNameAndBrowser,
  sameSignupIp,
  signupIp,
} from "./related-pool";

const MINUTE_MS = 60_000;
const RAPID_WINDOW_MS = 2 * MINUTE_MS;
const DEVICE_WINDOW_MS = 30 * MINUTE_MS;
// Existing exact-IP behavior for buyers is grandfathered during expansion.
const PREVIOUS_EXACT_WINDOW_MS = 7 * 24 * 60 * MINUTE_MS;

interface AccountLeadIdentity extends PoolIdentity {
  observedAt: Date;
  linkedLead: boolean;
}

/** A pool about to be joined: its anchor says what kind of link it is. */
type JoinedPool = RelatedFreePool & { anchor: PoolAnchor };

/** Exact signup IPs have no age limit. Weaker device signals need recent signups. */
function relatedPoolMatch(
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
export async function resolveByNetworks(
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
