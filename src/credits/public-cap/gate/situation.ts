import "server-only";

import { and, eq, gt, gte, inArray, or, sql } from "drizzle-orm";
import type { AllowanceRefusal } from "next-vibe/core/route/response.schema";
import type { db } from "next-vibe/database";

import {
  readRelatedFreePoolKeys,
  readRelatedFreeUsage,
  type RelatedFreePool,
} from "../../anti-farming/related-pool";
import { creditTransactions } from "../../db";
import { CreditTransactionType } from "../../enum";
import { poolHasConfirmedNewsletter } from "../../free-allowance";
import { notSignupCarryover } from "../../usage-filter";
import { readBuyersSpend } from "../buyers";
import {
  publicCapReservations,
  publicCapSpenders,
  type publicFreeTierDailyCap,
} from "../db";
import type { PublicCapEventKind } from "../event-kinds";
import type { FreeTierLimitTier, HourlySlot } from "../pacing";
import { peopleBudget } from "../plan";

/**
 * What one request finds at the gate, read under the gate's lock, and what a
 * rule may answer. The rules are hour-rule.ts and plan-rule.ts.
 */

export interface PublicCapGateParams {
  leadId: string | undefined;
  ipAddress: string | undefined;
  /** Expected cost of the request (model cost at default token estimate) */
  expectedCost: number;
  model: string;
  /**
   * Reserve `expectedCost` for this request (pre-generation model usage).
   * `spendable` = the pool's free credits at validation time; live
   * reservations of the same pool are subtracted from it.
   */
  reservation?: { poolKey: string; spendable?: number; exact?: boolean };
  /** Who asks: guest (lead only) or a signed-in account without paid credits. */
  actor?: PublicCapActor;
  /**
   * The asking pool's free-credit wallets and related-account links: linked
   * accounts share one daily limit.
   */
  freeHistory?: PublicCapFreeHistory;
}

/** Where a pool's free-credit usage lives. */
export interface PublicCapFreeHistory {
  /** The pool's lead wallets: free usage is booked on them. */
  leadWalletIds: string[];
  /** The pool's leads: a confirmed newsletter on any of them sets the tier. */
  leadIds: string[];
  /** Related accounts sharing one free allowance (anti-farming link). */
  relatedFreePool?: RelatedFreePool;
}

export interface PublicCapActor {
  userId?: string;
  isSignedIn: boolean;
}

export type GateTx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** Settled vs reserved split behind a refusal's totals (log evidence only). */
interface PublicCapRefusalEvidence {
  poolSettledToday: number;
  poolReservedLive: number;
  /** Buyers' free credits today, beside the pool. */
  buyersSettledToday: number;
  leadSettledToday?: number;
  leadReservedLive?: number;
  ipSettledToday?: number;
  ipReservedLive?: number;
  walletPoolKey?: string;
  walletSpendable?: number;
  walletReservedLive?: number;
  effectiveDailyRemaining?: number;
  settledOnlyDailyRemaining?: number;
  /** Free tier whose daily limit applied. */
  tier?: FreeTierLimitTier;
  /** The previous slot was full and this one opens for the caller later
   * (pacing.ts SLOT_REOPEN_SPREAD_MS): the slot itself is not full. */
  slotOpensForCallerAt?: string;
  /** Plan rule: money left against time left. */
  pace?: number;
  /** Plan rule: share of the daily limit open to people who come back. */
  planRoom?: number;
  /** Plan rule: credits new people got in the last 60 minutes. */
  newPeopleHourSpend?: number;
}

export interface PublicCapEvent {
  kind: PublicCapEventKind;
  leadId?: string;
  ipHash?: string;
  model?: string;
  cost: number;
  spendToday: number;
  capAmount: number;
  /** The own limit that refused and what was spent on it */
  subCapSpend?: number;
  subCap?: number;
  /** Who asked: the free tier covers guests AND signed-in free accounts. */
  actor?: PublicCapActor;
  /** Pool math behind the decision (settled vs reserved credits). */
  evidence?: PublicCapRefusalEvidence;
  /** Hourly slot at the decision (stage, budget, carry-over, pressure). */
  slot?: HourlySlot;
  slotFullPercent?: number;
  /** When it opens for this caller. */
  resetsAt?: Date;
  occurredAt?: Date;
}

export interface GateRefusal {
  scope: Exclude<AllowanceRefusal["scope"], "newcomers">;
  /** What a lighter request may still cost. */
  left: number;
  /** Absent = 00:00 UTC. */
  resetsAt?: Date;
  /** The pool still has credits, the next ones open at `resetsAt`. */
  paced?: true;
  /** The person's daily limit, and that of the next free tier. */
  tierLimit?: { limit: number; next: number | null; tier: FreeTierLimitTier };
  event: PublicCapEvent;
}

export type GateDecision =
  | { refused: GateRefusal }
  | {
      refused?: undefined;
      /** An answer the plan rule guarantees, counted for its hourly brake. */
      guaranteed?: "new-person" | "signup-answer";
    };

export interface GateSituation {
  tx: GateTx;
  now: Date;
  startOfToday: Date;
  row: typeof publicFreeTierDailyCap.$inferSelect;
  leadId: string | undefined;
  ipHash: string | undefined;
  expectedCost: number;
  actor: PublicCapActor | undefined;
  freeHistory: PublicCapFreeHistory | undefined;
  /** The request holds its cost until it is billed. */
  reserving: boolean;
  /** The asker bought before (anti-farming/quota.ts). */
  buyer: boolean;
  /** What people without a plan may use today (plan.ts). */
  budget: number;
  /** Their settled spend plus their live reservations. */
  spendToday: number;
  reserved: { all: number; pool: number; lead: number; ip: number };
  leadUsed: number;
  ipUsed: number;
  slotSettled: number;
  /** The wallet's credits its running answers do not hold; absent = unknown. */
  walletLeft: number | undefined;
  /** Common part of every event. */
  event: Omit<PublicCapEvent, "kind"> & { evidence: PublicCapRefusalEvidence };
}

/** publicCapSpenders.kind of the per-hour spend rows (key = UTC hour "00"-"23"). */
export const HOUR_SPENDER_KIND = "hour";

export function hourKey(now: Date): string {
  return String(now.getUTCHours()).padStart(2, "0");
}

// Both keys share a budget. Legacy settlement can only pop legacy holds.
export function exactReservationPoolKey(poolKey: string): string {
  return `exact:${poolKey}`;
}

export async function readSituation(
  tx: GateTx,
  row: GateSituation["row"],
  params: Omit<PublicCapGateParams, "ipAddress"> & {
    ipHash: string | undefined;
    buyer: boolean;
  },
  now: Date,
): Promise<GateSituation> {
  const { leadId, ipHash, expectedCost, model, reservation, actor, buyer } =
    params;
  const spenders = await tx
    .select()
    .from(publicCapSpenders)
    .where(
      and(
        eq(publicCapSpenders.day, now.toISOString().slice(0, 10)),
        or(
          leadId
            ? and(
                eq(publicCapSpenders.kind, "lead"),
                eq(publicCapSpenders.key, leadId),
              )
            : undefined,
          ipHash
            ? and(
                eq(publicCapSpenders.kind, "ip"),
                eq(publicCapSpenders.key, ipHash),
              )
            : undefined,
          and(
            eq(publicCapSpenders.kind, HOUR_SPENDER_KIND),
            eq(publicCapSpenders.key, hourKey(now)),
          ),
        ),
      ),
    );
  const spendOf = (kind: string): number =>
    spenders.find((spender) => spender.kind === kind)?.spend ?? 0;

  // Live reservations of requests still in flight (zero without reservation).
  const [held] = reservation
    ? await tx
        .select({
          all: sql<string>`coalesce(sum(${publicCapReservations.amount}) FILTER (WHERE NOT ${publicCapReservations.isBuyer}), 0)`,
          pool: sql<string>`coalesce(sum(${publicCapReservations.amount}) FILTER (WHERE ${publicCapReservations.poolKey} IN (${reservation.poolKey}, ${exactReservationPoolKey(reservation.poolKey)})), 0)`,
          lead: leadId
            ? sql<string>`coalesce(sum(${publicCapReservations.amount}) FILTER (WHERE ${publicCapReservations.leadId} = ${leadId}), 0)`
            : sql<string>`0`,
          ip: ipHash
            ? sql<string>`coalesce(sum(${publicCapReservations.amount}) FILTER (WHERE ${publicCapReservations.ipHash} = ${ipHash}), 0)`
            : sql<string>`0`,
        })
        .from(publicCapReservations)
        .where(gt(publicCapReservations.expiresAt, now))
    : [undefined];
  const reserved = {
    all: Number(held?.all ?? 0),
    pool: Number(held?.pool ?? 0),
    lead: Number(held?.lead ?? 0),
    ip: Number(held?.ip ?? 0),
  };
  const leadSpend = spendOf("lead");
  const ipSpend = spendOf("ip");
  const spendToday = row.spendToday + reserved.all;
  const buyersSpend = await readBuyersSpend(tx, now);
  const budget = peopleBudget(row.capAmount, buyersSpend);
  return {
    tx,
    now,
    startOfToday: new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
    ),
    row,
    leadId,
    ipHash,
    expectedCost,
    actor,
    freeHistory: params.freeHistory,
    reserving: reservation !== undefined,
    buyer,
    budget,
    spendToday,
    reserved,
    leadUsed: leadSpend + reserved.lead,
    ipUsed: ipSpend + reserved.ip,
    slotSettled: spendOf(HOUR_SPENDER_KIND),
    walletLeft:
      reservation?.spendable === undefined
        ? undefined
        : reservation.spendable - reserved.pool,
    event: {
      leadId,
      ipHash,
      model,
      cost: expectedCost,
      spendToday,
      capAmount: budget,
      actor,
      evidence: {
        poolSettledToday: row.spendToday,
        poolReservedLive: reserved.all,
        buyersSettledToday: roundCredits(buyersSpend),
        leadSettledToday: leadId ? leadSpend : undefined,
        leadReservedLive: leadId ? reserved.lead : undefined,
        ipSettledToday: ipHash ? ipSpend : undefined,
        ipReservedLive: ipHash ? reserved.ip : undefined,
        walletPoolKey: reservation?.poolKey,
        walletSpendable: reservation?.spendable,
        walletReservedLive: reservation ? reserved.pool : undefined,
      },
    },
  };
}

/** Credits in logs: two decimals, no float noise (2627.1299999999997). */
export function roundCredits(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Free credits this person used since `since`, on the visitor, the IP, the
 * pool's devices and its related accounts, with live reservations.
 */
export async function freeCreditsUsed(
  situation: GateSituation,
  since: Date,
): Promise<number> {
  const { tx, freeHistory, reserved, startOfToday, leadId, ipHash } = situation;
  let { leadUsed, ipUsed } = situation;
  if (since < startOfToday) {
    const earlier = await tx
      .select({
        kind: publicCapSpenders.kind,
        spend: sql<number>`sum(${publicCapSpenders.spend})::float8`,
      })
      .from(publicCapSpenders)
      .where(
        and(
          inArray(publicCapSpenders.day, daysBetween(since, startOfToday)),
          inArray(publicCapSpenders.kind, ["lead", "ip"]),
          inArray(
            publicCapSpenders.key,
            [leadId, ipHash].filter((key) => key !== undefined),
          ),
        ),
      )
      .groupBy(publicCapSpenders.kind);
    leadUsed += earlier.find(({ kind }) => kind === "lead")?.spend ?? 0;
    ipUsed += earlier.find(({ kind }) => kind === "ip")?.spend ?? 0;
  }
  const booked = freeHistory
    ? await readBookedFreeCredits(situation, freeHistory, since)
    : 0;
  return Math.max(leadUsed, ipUsed, booked + reserved.pool);
}

/** The UTC days from `since` up to, not including, `until`. */
function daysBetween(since: Date, until: Date): string[] {
  const days: string[] = [];
  for (let at = until.getTime() - 86_400_000; ; at -= 86_400_000) {
    const day = new Date(at);
    days.push(day.toISOString().slice(0, 10));
    if (day <= since) {
      return days;
    }
  }
}

/** Free credits the pool and its related accounts used, plus peer live reservations. */
async function readBookedFreeCredits(
  { tx, now, reserving }: GateSituation,
  history: PublicCapFreeHistory,
  since: Date,
): Promise<number> {
  const [own] =
    history.leadWalletIds.length > 0
      ? await tx
          .select({
            used: sql<number>`coalesce(sum((${creditTransactions.metadata}->>'freeCreditsUsed')::numeric), 0)::float8`,
          })
          .from(creditTransactions)
          .where(
            and(
              inArray(creditTransactions.walletId, history.leadWalletIds),
              eq(creditTransactions.type, CreditTransactionType.USAGE),
              gte(creditTransactions.createdAt, since),
              notSignupCarryover,
            ),
          )
      : [];
  const related = history.relatedFreePool
    ? await readRelatedFreeUsage(
        history.relatedFreePool,
        history.leadWalletIds,
        tx,
        false,
        since,
      )
    : undefined;
  let relatedReserved = 0;
  if (reserving && history.relatedFreePool && related?.shared) {
    const peerPoolKeys = await readRelatedFreePoolKeys(
      history.relatedFreePool,
      tx,
    );
    if (peerPoolKeys.length > 0) {
      const [held] = await tx
        .select({
          total: sql<string>`coalesce(sum(${publicCapReservations.amount}), 0)`,
        })
        .from(publicCapReservations)
        .where(
          and(
            inArray(
              publicCapReservations.poolKey,
              peerPoolKeys.flatMap((key) => [
                key,
                exactReservationPoolKey(key),
              ]),
            ),
            gt(publicCapReservations.expiresAt, now),
          ),
        );
      relatedReserved = Number(held?.total ?? 0);
    }
  }
  return (own?.used ?? 0) + (related?.spent ?? 0) + relatedReserved;
}

/** Guests, accounts, and accounts whose pool holds a confirmed newsletter. */
export async function resolveTier({
  tx,
  actor,
  freeHistory,
}: GateSituation): Promise<FreeTierLimitTier> {
  if (!actor?.isSignedIn) {
    return "guest";
  }
  const confirmed = await poolHasConfirmedNewsletter(
    { userId: actor.userId ?? null, leadIds: freeHistory?.leadIds ?? [] },
    tx,
  );
  return confirmed ? "accountNewsletter" : "account";
}

/** The person's own running answers hold what the wallet still has. */
export function walletRefusal(
  { walletLeft, expectedCost, reserved }: GateSituation,
  event: Omit<PublicCapEvent, "kind">,
  left: number,
): GateRefusal | null {
  return walletLeft !== undefined && expectedCost > walletLeft
    ? {
        scope: "inFlight",
        left,
        event: {
          ...event,
          kind: "pool-reserved",
          subCapSpend: reserved.pool,
          subCap: walletLeft + reserved.pool,
        },
      }
    : null;
}

/** What has started is finished: only the person's own credits end it. */
export function finishReply(s: GateSituation): GateDecision {
  const held = walletRefusal(s, s.event, Math.max(0, s.walletLeft ?? 0));
  return held ? { refused: held } : {};
}
