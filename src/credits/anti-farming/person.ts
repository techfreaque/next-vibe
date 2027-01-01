/**
 * Which person is this, and what have they had already? The one answer for the
 * free pool, the sign-up, the newsletter bonus, referrals and rewards.
 *
 * - The same person (one inbox, one visitor, or one IP with one browser within
 *   PERSON_WINDOW_DAYS) has one allowance, whatever number of accounts.
 * - Accounts for which our app never ran, and accounts on throwaway mail, share
 *   one allowance per day of sign-up. The first group ends for an account as
 *   soon as the app runs for it.
 * - An IP, a network or a mail server alone says nothing: schools, mobile
 *   networks and VPNs are full of strangers.
 *
 * The answer is a pool: `anchor` names the person or group, and
 * readRelatedFreeUsage() what its other members have used.
 */

import "server-only";

import { and, desc, eq, gte, inArray, lt, lte, ne, or, sql } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { ipPoolKey, ipSubnetKey } from "next-vibe/identity/lead/ip-key";
import { users } from "next-vibe/identity/user/db";
import { canUseAccountWithEmail } from "next-vibe/identity/user/email-access";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  automatedAccountSql,
  isUnopenedWave,
  unopenedWave,
} from "@/leads/analytics/automated-signups-sql";
import { mailNetworkKey } from "@/user/public/signup/disposable-mx";
import {
  emailDomain,
  GMAIL_DOMAINS,
} from "@/user/public/signup/email-identity";

import { readPublicCapRule } from "../public-cap/rule";
import { antiFarmingEvents, freePoolClaims } from "./db";
import { recordAntiFarmingEvent } from "./events";
import { linkHostingGuestPool, resolveByNetworks } from "./network-rule";
import {
  carryPersonalGroup,
  findPersonalGroup,
  isSharedNetworkAnchor,
  leaveWaveWhenUsed,
  linkPersonally,
  lockRelatedMembership,
  monthPeriod,
  PERSONAL_POOL_LIMIT,
  type PoolAnchor,
  waveClaimsOf,
} from "./personal-links";
import { hasPurchased } from "./quota";
import {
  accounts,
  findLink,
  fingerprint,
  hasRoomFor,
  isAutomatedPool,
  isSignupWavePool,
  joinEmailAliasPool,
  lockRelatedFreePool,
  type PoolIdentity,
  publicIp,
  type RelatedFreePool,
  sameSignupIp,
  signupIp,
  THROWAWAY_PREFIX,
  type Tx,
} from "./related-pool";

/** The same IP and the same browser mean one person for this long. */
export const PERSON_WINDOW_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

/** `member` is `user:<id>` or `lead:<id>`. Null: nothing is known, an own allowance. */
export async function personOf(
  member: string,
  logger: EndpointLogger,
  now: Date = new Date(),
): Promise<RelatedFreePool | null> {
  if ((await readPublicCapRule()) === "hours") {
    return await resolveByNetworks(member, logger, now);
  }
  const id = member.slice(5);
  return member.startsWith("user:")
    ? await accountPerson(id, logger, now)
    : await guestPerson(id, now);
}

/** Whether guests on one address share a pool whatever browser they use. */
export async function addressAloneLinksGuests(): Promise<boolean> {
  return (await readPublicCapRule()) === "hours";
}

/** A visitor arrived. Only the network rule wants to know at once. */
export async function noteNewGuest(
  leadId: string,
  ip: string | null | undefined,
  userAgent: string | null | undefined,
  logger: EndpointLogger,
): Promise<void> {
  try {
    if ((await readPublicCapRule()) === "hours") {
      await linkHostingGuestPool(leadId, ip, userAgent, logger);
    }
  } catch (error) {
    logger.warn("Could not read the free pool's rule", parseError(error));
  }
}

/** Belongs to a pool that this rule still knows. */
const isSettled = (anchor: string | undefined): anchor is string =>
  anchor !== undefined &&
  (!isSharedNetworkAnchor(anchor) || anchor.startsWith(THROWAWAY_PREFIX));

async function accountPerson(
  id: string,
  logger: EndpointLogger,
  now: Date,
): Promise<RelatedFreePool | null> {
  const member = `user:${id}`;
  const period = monthPeriod(now);
  const [stored, [account]] = await Promise.all([
    findLink(db, period, member),
    db
      .select({
        id: users.id,
        createdAt: users.createdAt,
        ip: signupIp,
        fingerprint,
        name: sql<
          string | null
        >`nullif(lower(btrim(${users.privateName})), '')`,
        email: users.email,
        automated: sql<boolean>`${sql.raw(automatedAccountSql('"users"."id"'))}`,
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
      .limit(1),
  ]);
  if (!account) {
    return null;
  }
  let known = stored;
  if (known && isSignupWavePool(known)) {
    const left = isUnopenedWave(known)
      ? !account.automated && (await leaveWave(member, now))
      : await leaveWaveWhenUsed(db, id, now);
    if (!left) {
      return { anchor: known, member, period };
    }
    known = undefined;
  }
  const gmail = GMAIL_DOMAINS.includes(emailDomain(account.email) ?? "");
  // An account can open its own pool before an alias of its inbox exists.
  if (gmail && (!isSettled(known) || known.startsWith("user:"))) {
    const inbox = await joinEmailAliasPool(account, now, logger);
    if (inbox) {
      return inbox;
    }
  }
  if (isSettled(known)) {
    return { anchor: known, member, period };
  }
  if (account.automated) {
    const anchor = await joinAutomated(
      member,
      unopenedWave(account.createdAt),
      now,
    );
    return { anchor, member, period };
  }
  const domain = emailDomain(account.email);
  if (domain && (await mailNetworkKey(domain))?.startsWith(THROWAWAY_PREFIX)) {
    const day = account.createdAt.toISOString().slice(0, 10);
    const anchor = await db.transaction(
      async (tx) =>
        await assign(tx, period, [member], `${THROWAWAY_PREFIX}${day}`),
    );
    return { anchor, member, period };
  }
  const group = await db.transaction(async (tx) => {
    const carried = await carryPersonalGroup(tx, member, now);
    if (!carried) {
      return undefined;
    }
    await lockRelatedMembership(tx, period);
    // The group can have merged with another one since it was carried over.
    return await assign(
      tx,
      period,
      [member],
      (await findPersonalGroup(tx, period, member)) ?? carried,
    );
  });
  if (group) {
    return { anchor: group, member, period };
  }
  if (!gmail) {
    const inbox = await joinEmailAliasPool(account, now, logger);
    if (inbox) {
      return inbox;
    }
  }
  const { anchor, linked } = await db.transaction(async (tx) => {
    await lockRelatedMembership(tx, period);
    const peer = await earlierAccount(tx, account, period, now);
    if (!peer) {
      return {
        anchor: await assign(tx, period, [member], member),
        linked: false,
      };
    }
    const peerKey = `user:${peer.id}`;
    const personal =
      (await findPersonalGroup(tx, period, peerKey)) ??
      (await findLink(tx, period, peerKey).then((key) =>
        isSettled(key) ? key : undefined,
      )) ??
      peerKey;
    const shared = await assign(tx, period, [peerKey, member], personal);
    await linkPersonally(tx, period, personal, [peerKey, member]);
    return { anchor: shared, linked: true };
  });
  if (linked) {
    await recordAntiFarmingEvent(
      { kind: "related_pool_link", subnet: ipSubnetKey(account.ip) },
      logger,
    );
  }
  return { anchor, member, period };
}

/** Put members into a pool, unless this month already settled another one. */
async function assign(
  tx: Tx,
  period: string,
  members: [string, ...string[]],
  anchor: string,
): Promise<string> {
  const current = await tx
    .select({ anchor: freePoolClaims.subnet })
    .from(freePoolClaims)
    .where(
      and(
        eq(freePoolClaims.kind, "related"),
        eq(freePoolClaims.period, period),
        inArray(freePoolClaims.poolKey, members),
      ),
    );
  // A debit that runs now follows the move, see lockCurrentRelatedFreePool.
  for (const key of [
    ...new Set([...current.map((row) => row.anchor), anchor]),
  ].toSorted()) {
    await lockRelatedFreePool(tx, key, period);
  }
  await tx
    .insert(freePoolClaims)
    .values(
      members.map<typeof freePoolClaims.$inferInsert>((poolKey) => ({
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
      // Pools of a network or a mail server are over.
      setWhere: sql`${freePoolClaims.subnet} ~ '^(asn|mx|mx-fwd):'`,
    });
  return (await findLink(tx, period, members.at(-1) ?? "")) ?? anchor;
}

/** Same claims as every automated wave, so that one report and one undo cover it. */
async function joinAutomated(
  member: string,
  wave: PoolAnchor,
  now: Date,
): Promise<string> {
  const period = monthPeriod(now);
  return await db.transaction(async (tx) => {
    await lockRelatedMembership(tx, period);
    const [earlier] = await tx
      .select({ id: freePoolClaims.id })
      .from(freePoolClaims)
      .where(waveClaimsOf([member], now))
      .limit(1);
    const anchor = await assign(tx, period, [member], wave);
    if (anchor === wave) {
      await linkPersonally(tx, period, wave, [member]);
      if (!earlier) {
        // One row per account: the daily report counts them per wave.
        await tx
          .insert(antiFarmingEvents)
          .values({ kind: "signup_wave_pool", subnet: wave });
      }
    }
    return anchor;
  });
}

async function leaveWave(member: string, now: Date): Promise<true> {
  await db.delete(freePoolClaims).where(waveClaimsOf([member], now));
  return true;
}

/**
 * The latest earlier account of the same visitor, or from the same IP and
 * browser. Buyers and full pools stay out: more people are behind those.
 */
async function earlierAccount(
  tx: Tx,
  account: PoolIdentity,
  period: string,
  now: Date,
): Promise<PoolIdentity | undefined> {
  const visitors = tx
    .select({
      id: sql<string>`coalesce(${leads.continuesLeadId}, ${leads.id})`,
    })
    .from(userLeadLinks)
    .innerJoin(leads, eq(leads.id, userLeadLinks.leadId))
    .where(eq(userLeadLinks.userId, account.id));
  const sameVisitor = or(
    inArray(leads.id, visitors),
    inArray(leads.continuesLeadId, visitors),
  );
  const sameBrowser =
    publicIp(account.ip) && account.fingerprint !== null
      ? and(
          gte(
            users.createdAt,
            new Date(account.createdAt.getTime() - PERSON_WINDOW_DAYS * DAY_MS),
          ),
          eq(userLeadLinks.linkReason, "signup"),
          sameSignupIp(account.ip),
          sql`${fingerprint} = ${account.fingerprint}`,
        )
      : undefined;
  const earlier = and(
    ne(users.id, account.id),
    lte(users.createdAt, account.createdAt),
  );
  const found = (
    await Promise.all(
      [sameVisitor, sameBrowser].map(async (same) => {
        const filter = same && and(earlier, same);
        return filter ? await accounts(tx, filter) : [];
      }),
    )
  )
    .flat()
    .toSorted((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  if (found.length === 0 || (await hasPurchased(account.id, tx))) {
    return undefined;
  }
  for (const candidate of found) {
    const key = `user:${candidate.id}`;
    if (
      isAutomatedPool(await findLink(tx, period, key)) ||
      (await hasPurchased(candidate.id, tx))
    ) {
      continue;
    }
    await carryPersonalGroup(tx, key, now);
    if (await hasRoomFor(tx, period, account, candidate)) {
      return candidate;
    }
  }
  return undefined;
}

async function guestPerson(
  id: string,
  now: Date,
): Promise<RelatedFreePool | null> {
  const member = `lead:${id}`;
  const period = monthPeriod(now);
  const known = await findLink(db, period, member);
  if (isSettled(known)) {
    return { anchor: known, member, period };
  }
  const [guest] = await db
    .select({
      createdAt: leads.createdAt,
      ip: signupIp,
      ipKey: sql<string | null>`${leads.metadata}->>'ipKey'`,
      fingerprint,
    })
    .from(leads)
    .where(and(eq(leads.id, id), eq(leads.isBot, false)))
    .limit(1);
  if (!guest || !publicIp(guest.ip)) {
    return null;
  }
  const ipKey = guest.ipKey ?? ipPoolKey(guest.ip) ?? "";
  const anchor = await db.transaction(async (tx) => {
    await tx.execute(
      sql`SELECT pg_advisory_xact_lock(hashtextextended(${`related-free-membership:${period}:guest:${ipKey}`}, 0))`,
    );
    const [previous] =
      guest.fingerprint === null
        ? []
        : await tx
            .select({ id: leads.id })
            .from(leads)
            .where(
              and(
                sql`${leads.metadata}->>'ipKey' = ${ipKey}`,
                sql`${leads.email} IS NULL AND ${leads.convertedUserId} IS NULL`,
                eq(leads.isBot, false),
                ne(leads.id, id),
                lt(leads.createdAt, guest.createdAt),
                gte(
                  leads.createdAt,
                  new Date(
                    guest.createdAt.getTime() - PERSON_WINDOW_DAYS * DAY_MS,
                  ),
                ),
                sql`${fingerprint} = ${guest.fingerprint}`,
                sql`NOT EXISTS (
                  SELECT 1 FROM ${userLeadLinks} WHERE ${userLeadLinks.leadId} = ${leads.id}
                )`,
              ),
            )
            .orderBy(desc(leads.createdAt))
            .limit(1);
    if (previous) {
      const key = `lead:${previous.id}`;
      const link = await findLink(tx, period, key);
      const pool = isSettled(link) ? link : key;
      const [size] = await tx
        .select({ members: sql<number>`count(*)::int` })
        .from(freePoolClaims)
        .where(
          and(
            eq(freePoolClaims.kind, "related"),
            eq(freePoolClaims.period, period),
            eq(freePoolClaims.subnet, pool),
          ),
        );
      // Many cleared cookies look like many people behind one address.
      if ((size?.members ?? 0) < PERSONAL_POOL_LIMIT) {
        return await assign(tx, period, [key, member], pool);
      }
    }
    return await assign(tx, period, [member], member);
  });
  return { anchor, member, period };
}
