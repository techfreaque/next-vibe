/**
 * Which accounts belong together, month after month.
 *
 * The shared allowance itself is a monthly row (free_pool_claims, kind related).
 * Links that say "these accounts belong together" are remembered next to it
 * (kind personal), so the group shares again after the refill. Pools of a shared
 * network re-form by themselves every month and are never carried over: using a
 * VPN once must not tie an account to its other users for good. The personal row
 * stays when a network pool takes the account's allowance over.
 *
 * Every pool anchor is made of a prefix from POOL_LINKS and a key, so a new kind
 * of pool has to say which of the two it is.
 */

import "server-only";

import {
  and,
  asc,
  countDistinct,
  desc,
  eq,
  inArray,
  like,
  type SQL,
  sql,
} from "drizzle-orm";
import type { db } from "next-vibe/database";

import {
  accountInRealUseSql,
  SIGNUP_WAVE_PREFIX,
} from "@/leads/analytics/automated-signups-sql";
import {
  paymentDisputes,
  paymentRefunds,
  paymentTransactions,
  paymentWebhooks,
} from "@/payment/db";
import { PaymentProvider, PaymentStatus } from "@/payment/enum";
import {
  stripeChargeIntent,
  webhookPayload,
} from "@/payment/risk/provider-payload";

import { CreditPackType } from "../enum";
import { freePoolClaims } from "./db";
import { hasPurchased } from "./quota";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Reader = Pick<typeof db, "select" | "execute">;

const POOL_LINKS = {
  /** Same signup IP, same network and browser, or a shared device */
  user: "personal",
  /** Aliases of one inbox */
  inbox: "personal",
  /** One automated signup wave */
  wave: "personal",
  /** Hosting and VPN networks */
  asn: "sharedNetwork",
  /** Mail servers, temp-mail providers and forwarding services */
  mx: "sharedNetwork",
  "mx-disposable": "sharedNetwork",
  "mx-fwd": "sharedNetwork",
} as const;

export type PoolAnchor = `${keyof typeof POOL_LINKS}:${string}`;

/**
 * A direct account link stops taking in new accounts at this size: 300 of 301
 * shared account pools were smaller in December 2026. Later accounts on the same
 * connection share a further pool of up to this size. Existing pools never split.
 */
export const PERSONAL_POOL_LIMIT = 8;

/** The first month with pool rows. */
const FIRST_PERIOD = new Date(2026, 10, 1);

export function monthPeriod(now: Date): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function poolLink(anchor: string): "personal" | "sharedNetwork" | undefined {
  const prefix = anchor.slice(0, anchor.indexOf(":"));
  return Object.entries(POOL_LINKS).find(([kind]) => kind === prefix)?.[1];
}

export function isPersonalAnchor(anchor: string): boolean {
  return poolLink(anchor) === "personal";
}

export function isSharedNetworkAnchor(anchor: string): boolean {
  return poolLink(anchor) === "sharedNetwork";
}

/** Payment evidence is account-wide. A later successful payment cannot clear
 * a refund, dispute or issuer warning from an earlier payment. */
export async function hasCleanSettledPayment(
  reader: Reader,
  userId: string,
): Promise<boolean> {
  const alert = sql`${webhookPayload(sql`alert.data`)}->'data'`;
  const stripeIntent = sql`coalesce(${alert}->'object'->'payment_intent'->>'id',
    ${alert}->'object'->>'payment_intent')`;
  const stripeCharge = sql`coalesce(${alert}->'object'->'charge'->>'id',
    ${alert}->'object'->>'charge')`;
  const { rows } = await reader.execute<{ eligible: boolean }>(sql`
    WITH payments AS MATERIALIZED (
      SELECT id, status, amount, provider, provider_payment_intent_id
      FROM ${paymentTransactions}
      WHERE user_id = ${userId}
    ), alerts AS MATERIALIZED (
      SELECT event_type, data FROM ${paymentWebhooks}
      WHERE event_type IN ('whop.issuer.alert', 'radar.early_fraud_warning.created')
    )
    SELECT EXISTS (
      SELECT 1 FROM payments WHERE status = ${PaymentStatus.SUCCEEDED} AND amount > 0
    ) AND NOT EXISTS (
      SELECT 1 FROM payments p
      WHERE p.status = ${PaymentStatus.REFUNDED}
        OR EXISTS (SELECT 1 FROM ${paymentRefunds} WHERE transaction_id = p.id)
        OR EXISTS (SELECT 1 FROM ${paymentDisputes} WHERE transaction_id = p.id)
        OR EXISTS (
          SELECT 1 FROM alerts alert
          WHERE (
            p.provider = ${PaymentProvider.WHOP}
            AND alert.event_type = 'whop.issuer.alert'
            AND coalesce(${alert}->>'payment_id', ${alert}->'payment'->>'id')
              = p.provider_payment_intent_id
          ) OR (
            p.provider = ${PaymentProvider.STRIPE}
            AND alert.event_type = 'radar.early_fraud_warning.created'
            AND (
              ${stripeIntent} = p.provider_payment_intent_id
              OR EXISTS (
                SELECT 1 FROM ${paymentWebhooks} charge
                WHERE charge.event_type IN ('charge.succeeded', 'charge.updated')
                  AND ${stripeChargeIntent(sql`charge.data`)} = p.provider_payment_intent_id
                  AND ${webhookPayload(sql`charge.data`)}->'data'->'object'->>'id' = ${stripeCharge}
              )
            )
          )
        )
    ) AS eligible
  `);
  return rows[0]?.eligible;
}

const isWave = (anchor: string): boolean =>
  anchor.startsWith(SIGNUP_WAVE_PREFIX);

/** A pool row with a personal anchor is a link as well, remembered or not. */
const linkKinds = inArray(freePoolClaims.kind, ["related", "personal"]);

/** Rows that keep an account in its signup wave: the mark, this month's pool and the link. */
export const waveClaims = and(
  inArray(freePoolClaims.kind, ["wave", "related", "personal"]),
  like(freePoolClaims.subnet, `${SIGNUP_WAVE_PREFIX}%`),
);

/** The same with the months named. The index starts with kind and month, so without them it reads every claim. */
export function waveClaimsIn(now: Date): SQL | undefined {
  return and(
    waveClaims,
    inArray(freePoolClaims.period, [monthPeriod(now), ...earlierPeriods(now)]),
  );
}

export function waveClaimsOf(poolKeys: string[], now: Date): SQL | undefined {
  return and(waveClaimsIn(now), inArray(freePoolClaims.poolKey, poolKeys));
}

/** Serializes every change of account pool membership in a month. */
export async function lockRelatedMembership(
  tx: Pick<typeof db, "execute">,
  period: string,
): Promise<void> {
  await tx.execute(
    sql`SELECT pg_advisory_xact_lock(hashtextextended(${`related-free-membership:${period}`}, 0))`,
  );
}

/** The latest group an account belongs to within these months. */
async function latestGroup(
  reader: Reader,
  periods: string[],
  member: string,
): Promise<{ anchor: string; period: string } | undefined> {
  const links = await reader
    .select({ anchor: freePoolClaims.subnet, period: freePoolClaims.period })
    .from(freePoolClaims)
    .where(
      and(
        linkKinds,
        inArray(freePoolClaims.period, periods),
        eq(freePoolClaims.poolKey, member),
      ),
    )
    // Within a month the remembered link counts before the pool in use.
    .orderBy(desc(freePoolClaims.period), asc(freePoolClaims.kind));
  return links.find(({ anchor }) => isPersonalAnchor(anchor));
}

/** The group an account belongs to this month, whatever pool it draws from. */
export async function findPersonalGroup(
  reader: Reader,
  period: string,
  member: string,
): Promise<string | undefined> {
  return (await latestGroup(reader, [period], member))?.anchor;
}

/** Whether carryPersonalGroup can find anything, this month or an earlier one. */
export async function hasPersonalGroup(
  reader: Reader,
  member: string,
  now: Date,
): Promise<boolean> {
  const periods = [monthPeriod(now), ...earlierPeriods(now)];
  return (await latestGroup(reader, periods, member)) !== undefined;
}

/** Put accounts into one personal group. Callers hold the membership lock. */
export async function linkPersonally(
  tx: Tx,
  period: string,
  anchor: string,
  members: string[],
): Promise<void> {
  if (members.length === 0) {
    return;
  }
  await tx
    .insert(freePoolClaims)
    .values(
      [...new Set(members)].map<typeof freePoolClaims.$inferInsert>(
        (poolKey) => ({
          kind: "personal",
          subnet: anchor,
          period,
          poolKey,
          granted: true,
        }),
      ),
    )
    .onConflictDoUpdate({
      target: [
        freePoolClaims.kind,
        freePoolClaims.period,
        freePoolClaims.poolKey,
      ],
      set: { subnet: anchor },
    });
}

/** Two groups became one. */
export async function mergePersonalGroups(
  tx: Tx,
  period: string,
  from: string,
  into: string,
): Promise<void> {
  await tx
    .update(freePoolClaims)
    .set({ subnet: into })
    .where(
      and(
        eq(freePoolClaims.kind, "personal"),
        eq(freePoolClaims.period, period),
        eq(freePoolClaims.subnet, from),
      ),
    );
}

/** Accounts in the member's group this month, itself included. */
export async function personalGroupSize(
  reader: Reader,
  period: string,
  member: string,
): Promise<{ anchor: string | undefined; size: number }> {
  const anchor = await findPersonalGroup(reader, period, member);
  if (!anchor) {
    return { anchor, size: 1 };
  }
  const [group] = await reader
    .select({ size: countDistinct(freePoolClaims.poolKey) })
    .from(freePoolClaims)
    .where(
      and(
        linkKinds,
        eq(freePoolClaims.period, period),
        eq(freePoolClaims.subnet, anchor),
      ),
    );
  return { anchor, size: group?.size ?? 1 };
}

/**
 * An account leaves its wave for good once it paid or was used on a second
 * day. Its next read then finds its pool like any other account.
 */
export async function leaveWaveWhenUsed(
  tx: Pick<typeof db, "execute" | "delete">,
  userId: string,
  now: Date,
): Promise<boolean> {
  const { rows } = await tx.execute<{ used: boolean }>(
    sql`SELECT ${sql.raw(accountInRealUseSql("account.id"))} AS used
      FROM (SELECT ${userId}::uuid AS id) account`,
  );
  if (!rows[0]?.used) {
    return false;
  }
  await tx.delete(freePoolClaims).where(waveClaimsOf([`user:${userId}`], now));
  return true;
}

function earlierPeriods(now: Date): string[] {
  const periods: string[] = [];
  const current = new Date(now.getFullYear(), now.getMonth(), 1);
  for (
    let month = FIRST_PERIOD;
    month < current;
    month = new Date(month.getFullYear(), month.getMonth() + 1, 1)
  ) {
    periods.push(monthPeriod(month));
  }
  return periods;
}

/**
 * Bring an account's group into this month: everyone at once, on the first read
 * by any of them, so a quiet member or a skipped month never splits it. Banned,
 * deleted and paying accounts stay behind, and wave accounts in real use.
 */
export async function carryPersonalGroup(
  tx: Tx,
  member: string,
  now: Date,
): Promise<string | undefined> {
  const period = monthPeriod(now);
  const current = await findPersonalGroup(tx, period, member);
  if (current) {
    return current;
  }
  const periods = earlierPeriods(now);
  if (periods.length === 0) {
    return undefined;
  }
  if (!(await latestGroup(tx, periods, member))) {
    return undefined;
  }
  await lockRelatedMembership(tx, period);
  // Another member's read or an undo can have committed before the lock.
  const last = await latestGroup(tx, periods, member);
  const carried = await findPersonalGroup(tx, period, member);
  if (!last || carried) {
    return carried;
  }
  const userId = member.slice("user:".length);
  if (isWave(last.anchor) && (await leaveWaveWhenUsed(tx, userId, now))) {
    return undefined;
  }
  if (await hasPurchased(userId, tx)) {
    return undefined;
  }
  const { rows } = await tx.execute<{ member: string }>(sql`
    WITH members AS MATERIALIZED (
      SELECT DISTINCT substring(pool_key FROM 6)::uuid AS id
      FROM free_pool_claims
      WHERE kind IN ('related', 'personal') AND period = ${last.period}
        AND subnet = ${last.anchor} AND pool_key LIKE 'user:%'
    )
    SELECT 'user:' || account.id AS member FROM members
    JOIN users account ON account.id = members.id
    WHERE NOT account.is_banned
      AND NOT EXISTS (
        SELECT 1 FROM credit_wallets wallet
        JOIN credit_packs pack ON pack.wallet_id = wallet.id
        WHERE wallet.user_id = account.id
          AND pack.type IN (${CreditPackType.PERMANENT}, ${CreditPackType.SUBSCRIPTION})
      )
      ${isWave(last.anchor) ? sql`AND NOT ${sql.raw(accountInRealUseSql("account.id"))}` : sql``}
    ORDER BY account.created_at, account.id`);
  const members = rows.map((row) => row.member);
  const [first] = members;
  if (
    !first ||
    !members.includes(member) ||
    (members.length < 2 && !isWave(last.anchor))
  ) {
    return undefined;
  }
  const [linked] = await tx
    .select({ anchor: freePoolClaims.subnet })
    .from(freePoolClaims)
    .where(
      and(
        eq(freePoolClaims.kind, "personal"),
        eq(freePoolClaims.period, period),
        inArray(freePoolClaims.poolKey, members),
      ),
    )
    .limit(1);
  // An account that stays behind keeps its own key for its own pool.
  const anchor =
    linked?.anchor ??
    (last.anchor.startsWith("user:") && !members.includes(last.anchor)
      ? first
      : last.anchor);
  await tx
    .insert(freePoolClaims)
    .values(
      members.map<typeof freePoolClaims.$inferInsert>((poolKey) => ({
        kind: "personal",
        subnet: anchor,
        period,
        poolKey,
        granted: true,
      })),
    )
    .onConflictDoNothing();
  return await findPersonalGroup(tx, period, member);
}
