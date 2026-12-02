import "server-only";

import {
  and,
  eq,
  gt,
  gte,
  inArray,
  lte,
  ne,
  notInArray,
  sql,
} from "drizzle-orm";
import { isPrivateAddress } from "next-vibe/core/utils/ssrf-guard";
import { db } from "next-vibe/database";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { ipPoolKey, ipSubnetKey } from "next-vibe/identity/lead/ip-key";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { uaFingerprintSql } from "@/leads/analytics/bot-sql";
import { hostingIdentityLookup } from "@/leads/geo/asn/lookup";

import { creditHolds, creditTransactions, creditWallets } from "../db";
import { CreditTransactionType } from "../enum";
import { guestPoolLeadIdsSql, userPoolLeadIdsSql } from "../pool-members";
import { IP_LINK_WINDOW_DAYS } from "./config";
import { freePoolClaims } from "./db";
import { protectionEnv } from "./env";
import { recordAntiFarmingEvent } from "./events";

const MINUTE_MS = 60_000;
const RAPID_WINDOW_MS = 2 * MINUTE_MS;
const DEVICE_WINDOW_MS = 30 * MINUTE_MS;
const EXACT_WINDOW_MS = IP_LINK_WINDOW_DAYS * 24 * 60 * MINUTE_MS;

interface PoolIdentity {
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
  account: boolean;
}

type Reader = Pick<typeof db, "select" | "selectDistinctOn" | "execute">;

const signupIp = sql<
  string | null
>`COALESCE(${leads.metadata}->>'signupIp', ${leads.ipAddress}, ${leads.metadata}->>'ipAddress')`;
const fingerprint = uaFingerprintSql(
  sql`COALESCE(${leads.userAgent}, ${leads.metadata}->>'userAgent')`,
);

function publicIp(ip: string | null): ip is string {
  return Boolean(ip && ipPoolKey(ip) && !isPrivateAddress(ip));
}

/** Match only recent identities. A generic browser fingerprint alone is weak. */
export function relatedPoolMatch(
  current: PoolIdentity,
  prior: PoolIdentity,
  options: { exact: "off" | "ip" | "ip_ua"; short: boolean; sameAsn: boolean },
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
    age <= EXACT_WINDOW_MS &&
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
  if ((options.short && sameSubnet) || options.sameAsn) {
    return sameBrowser || age <= RAPID_WINDOW_MS;
  }
  return (
    options.short &&
    sameBrowser &&
    Boolean(current.name && current.name === prior.name)
  );
}

async function accounts(
  reader: Reader,
  from: Date,
  until: Date,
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
    .where(
      and(
        gte(users.createdAt, from),
        lte(users.createdAt, until),
        eq(users.emailVerified, true),
        eq(users.isBanned, false),
      ),
    )
    .orderBy(
      users.id,
      sql`CASE WHEN ${userLeadLinks.linkReason} = 'signup' THEN 0 ELSE 1 END`,
      userLeadLinks.createdAt,
    );
}

async function guests(
  reader: Reader,
  from: Date,
  until: Date,
): Promise<PoolIdentity[]> {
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
        gte(leads.createdAt, from),
        lte(leads.createdAt, until),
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

/** Resolve once per month. A later account joins the older match's group. */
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
  if (exact === "off" && !short && !asnEnabled) {
    return null;
  }
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const period = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const known = await findLink(db, period, member);
  if (known) {
    return { anchor: known, member, period, account };
  }
  const [identity] = account
    ? await db
        .select({
          id: users.id,
          createdAt: users.createdAt,
          ip: signupIp,
          fingerprint,
          name: sql<
            string | null
          >`nullif(lower(btrim(${users.privateName})), '')`,
        })
        .from(users)
        .innerJoin(userLeadLinks, eq(userLeadLinks.userId, users.id))
        .innerJoin(leads, eq(leads.id, userLeadLinks.leadId))
        .where(
          and(
            eq(users.id, id),
            eq(users.emailVerified, true),
            eq(users.isBanned, false),
          ),
        )
        .orderBy(
          sql`CASE WHEN ${userLeadLinks.linkReason} = 'signup' THEN 0 ELSE 1 END`,
          userLeadLinks.createdAt,
        )
        .limit(1)
    : await db
        .select({
          id: leads.id,
          createdAt: leads.createdAt,
          ip: signupIp,
          fingerprint,
          name: sql<null>`NULL`,
        })
        .from(leads)
        .where(and(eq(leads.id, id), eq(leads.isBot, false)))
        .limit(1);
  if (!identity || identity.createdAt < monthStart || !publicIp(identity.ip)) {
    return null;
  }
  const lookup = asnEnabled
    ? await hostingIdentityLookup(logger, false)
    : undefined;
  const asn = lookup?.(identity.ip) ?? null;
  const from = new Date(
    Math.max(
      monthStart.getTime(),
      identity.createdAt.getTime() -
        (exact === "off" ? DEVICE_WINDOW_MS : EXACT_WINDOW_MS),
    ),
  );
  const result = await db.transaction(async (tx) => {
    await tx.execute(
      sql`SELECT pg_advisory_xact_lock(hashtextextended(${`related-free-membership:${period}`}, 0))`,
    );
    const assigned = await findLink(tx, period, member);
    if (assigned) {
      return { anchor: assigned, joined: false };
    }
    const candidates = account
      ? await accounts(tx, from, identity.createdAt)
      : await guests(tx, from, identity.createdAt);
    const match = candidates
      .filter((prior) =>
        relatedPoolMatch(identity, prior, {
          exact,
          short,
          sameAsn: asn !== null && lookup?.(prior.ip) === asn,
        }),
      )
      .toSorted(
        (a, b) =>
          a.createdAt.getTime() - b.createdAt.getTime() ||
          a.id.localeCompare(b.id),
      )[0];
    const priorMember = match
      ? `${account ? "user" : "lead"}:${match.id}`
      : member;
    const anchor = (await findLink(tx, period, priorMember)) ?? priorMember;
    await lockRelatedFreePool(tx, anchor, period);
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
    return { anchor, joined: priorMember !== member };
  });
  if (result.joined) {
    await recordAntiFarmingEvent(
      { kind: "related_pool_link", subnet: ipSubnetKey(identity.ip) },
      logger,
    );
  }
  return { anchor: result.anchor, member, period, account };
}

/** Only shared free use and live holds cross the boundary. Paid packs, wallet
 * ownership, and individual transaction history remain local to each account. */
export async function readRelatedFreeUsage(
  pool: RelatedFreePool,
  walletIds: string[],
  reader: Reader = db,
  includeHolds = false,
): Promise<{ spent: number; held: number; shared: boolean }> {
  const peers = await reader
    .select({ key: freePoolClaims.poolKey })
    .from(freePoolClaims)
    .where(
      and(
        eq(freePoolClaims.kind, "related"),
        eq(freePoolClaims.period, pool.period),
        eq(freePoolClaims.subnet, pool.anchor),
        ne(freePoolClaims.poolKey, pool.member),
      ),
    );
  if (peers.length === 0) {
    return { spent: 0, held: 0, shared: false };
  }
  const leadSelects = peers.map(({ key }) => {
    const id = key.slice(5);
    return sql`SELECT lead_id FROM (${pool.account ? userPoolLeadIdsSql(id) : guestPoolLeadIdsSql(id)}) peer`;
  });
  const query = await reader.execute<{ spent: number }>(sql`
    WITH peer_leads AS (${sql.join(leadSelects, sql` UNION `)})
    SELECT coalesce(sum((${creditTransactions.metadata}->>'freeCreditsUsed')::numeric), 0)::float8 AS spent
    FROM ${creditTransactions}
    JOIN ${creditWallets} ON ${creditWallets.id} = ${creditTransactions.walletId}
    WHERE ${creditTransactions.freePeriodId} = ${pool.period}
      AND ${creditTransactions.type} = ${CreditTransactionType.USAGE}
      AND ${walletIds.length ? notInArray(creditWallets.id, walletIds) : sql`true`}
      AND ${creditWallets.leadId} IN (SELECT lead_id FROM peer_leads)
  `);
  const [holds] = includeHolds
    ? await reader
        .select({
          total: sql<number>`coalesce(sum(${creditHolds.amount}), 0)::float8`,
        })
        .from(creditHolds)
        .where(
          and(
            inArray(
              creditHolds.poolKey,
              peers.map(
                ({ key }) =>
                  `${pool.account ? "USER_POOL" : "LEAD_POOL"}:${key.slice(5)}`,
              ),
            ),
            gt(creditHolds.expiresAt, new Date()),
          ),
        )
    : [];
  return {
    spent: Number(query.rows[0]?.spent ?? 0),
    held: Number(holds?.total ?? 0),
    shared: true,
  };
}
