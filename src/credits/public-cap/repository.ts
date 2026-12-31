import "server-only";

import { createHash } from "node:crypto";

import {
  and,
  desc,
  eq,
  gt,
  gte,
  inArray,
  lt,
  notLike,
  or,
  sql,
} from "drizzle-orm";
import { freeUseMessage } from "next-vibe/agent/ai-stream/free-use-notice/notice";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import {
  type AllowanceRefusal,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

import { hasPurchased } from "../anti-farming/quota";
import {
  readRelatedFreePoolKeys,
  readRelatedFreeUsage,
  type RelatedFreePool,
} from "../anti-farming/related-pool";
import { creditTransactions } from "../db";
import { CreditTransactionType } from "../enum";
import { poolHasConfirmedNewsletter } from "../free-allowance";
import { currentFreePoolReply } from "../usage-channel-context";
import { notSignupCarryover } from "../usage-filter";
import { scopedTranslation as alertScopedTranslation } from "./alert/i18n";
import { PublicCapAlertRepository } from "./alert/repository";
import {
  DEFAULT_CAP_AMOUNT,
  DEFAULT_PACING,
  NEWCOMER_CREDITS,
  type NewcomersFirst,
} from "./constants";
import {
  publicCapEvents,
  publicCapReservations,
  publicCapSpenders,
  publicFreeTierDailyCap,
} from "./db";
import type {
  PublicCapGetRequestOutput,
  PublicCapGetResponseOutput,
  PublicCapPostRequestOutput,
  PublicCapPostResponseOutput,
} from "./definition";
import { publicCapFigures } from "./figures";
import { FUNNEL_EVENT_PREFIX, FUNNEL_STATS_DAYS } from "./funnel/constants";
import { FunnelStatsRepository } from "./funnel/stats";
import type { PublicCapT } from "./i18n";
import { scopedTranslation } from "./i18n";
import { publicCapDashboard } from "./layout";
import {
  type FreeTierLimitTier,
  type FreeTierStage,
  type HourlySlot,
  hourlySlot,
  newcomersFirstLimit,
  nextTierLimit,
  poolExhausted,
  slotOpensForCallerAt,
  slotStartOf,
  stageRank,
  tierCreditsLeft,
} from "./pacing";
import { taperRequestCeiling } from "./taper";

/** Hourly slot entries: logged at info and counted once per slot. */
const STAGE_EVENT_KINDS = [
  ["prompt", "stage-prompt"],
  ["limited", "stage-limited"],
  ["slotFull", "stage-slot-full"],
] as const satisfies ReadonlyArray<readonly [FreeTierStage, string]>;
type StageEventKind = (typeof STAGE_EVENT_KINDS)[number][1];

export type PublicCapEventKind =
  | "global-cap"
  | "lead-cap"
  | "ip-cap"
  | "single-request"
  | "taper"
  | "tier-limit"
  | "slot-full"
  | "slot-step-full"
  | "slot-reopen-wait"
  | "newcomers-first"
  | "fail-closed"
  | "pool-reserved"
  | "threshold-80"
  | "threshold-100"
  | StageEventKind;

/** publicCapSpenders.kind of the per-hour slot spend rows (key = UTC hour "00"-"23"). */
const HOUR_SPENDER_KIND = "hour";

function hourKey(now: Date): string {
  return String(now.getUTCHours()).padStart(2, "0");
}

/** Slot numbers in logs and admin: two decimals, pressure as a share. */
function slotEvidence(slot: HourlySlot): {
  slotHourUtc: number;
  slotBudget: number;
  slotCarryOver: number;
  slotAvailable: number;
  slotSpend: number;
  slotPressure: number;
  slotReleaseStep: number;
  slotReleased: number;
  slotNextReleaseAt: string;
  stage: FreeTierStage;
} {
  return {
    slotHourUtc: slot.slotIndex,
    slotBudget: roundCredits(slot.slotBudget),
    slotCarryOver: roundCredits(slot.carryOver),
    slotAvailable: roundCredits(slot.available),
    slotSpend: roundCredits(slot.slotSpend),
    slotPressure: Math.round(slot.pressure * 1000) / 1000,
    // 1-based for readers: "step 3 of 6".
    slotReleaseStep: slot.releaseStep + 1,
    slotReleased: roundCredits(slot.released),
    slotNextReleaseAt: slot.nextReleaseAt.toISOString(),
    stage: slot.stage,
  };
}

/** One advisory lock serializes every reserving gate (short critical section). */
const RESERVATION_LOCK_KEY = 7_311_026;
/** An unbilled request (provider error, abort) frees its reservation after this. */
const RESERVATION_TTL_MS = 5 * 60 * 1000;
// Both keys share a budget. Legacy settlement can only pop legacy holds.
function exactReservationPoolKey(poolKey: string): string {
  return `exact:${poolKey}`;
}

export interface PublicCapAllowance {
  /** Identifies only the provisional free-tier reservation for this request. */
  reservationId?: string;
  remaining: number;
  limitMessage: TranslatedKeyType;
  /** The limit that stops this request once `remaining` is spent. */
  limitedBy?: AllowanceRefusal;
}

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
   * The asking pool's free-credit wallets and related-account links, read once
   * the hourly slot is in the limit stage so linked accounts share one daily
   * tier limit (TIER_DAILY_LIMIT).
   */
  freeHistory?: PublicCapFreeHistory;
}

/** Where a pool's daily free-credit usage lives (see pacing.ts). */
export interface PublicCapFreeHistory {
  /** The pool's lead wallets: free usage is booked on them. */
  leadWalletIds: string[];
  /** The pool's leads: a confirmed newsletter on any of them sets the tier. */
  leadIds: string[];
  /** Related accounts sharing one free allowance (anti-farming link). */
  relatedFreePool?: RelatedFreePool;
}

type GateTx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** Free credits the pool and its related accounts used today (UTC) plus peer live reservations. */
async function readFreeCreditsUsedToday(
  tx: GateTx,
  history: PublicCapFreeHistory,
  since: Date,
  now: Date,
  includeReservations: boolean,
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
  if (includeReservations && history.relatedFreePool && related?.shared) {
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
            inArray(publicCapReservations.poolKey, peerPoolKeys),
            gt(publicCapReservations.expiresAt, now),
          ),
        );
      relatedReserved = Number(held?.total ?? 0);
    }
  }
  return (own?.used ?? 0) + (related?.spent ?? 0) + relatedReserved;
}

export interface PublicCapActor {
  userId?: string;
  isSignedIn: boolean;
}

/** Settled vs reserved split behind a refusal's totals (log evidence only). */
interface PublicCapRefusalEvidence {
  poolSettledToday: number;
  poolReservedLive: number;
  leadSettledToday?: number;
  leadReservedLive?: number;
  ipSettledToday?: number;
  ipReservedLive?: number;
  walletPoolKey?: string;
  walletSpendable?: number;
  walletReservedLive?: number;
  effectiveDailyRemaining?: number;
  settledOnlyDailyRemaining?: number;
  /** Free tier whose daily limit applied (limit stage only). */
  tier?: FreeTierLimitTier;
  /** The previous slot was full and this one opens for the caller later
   * (pacing.ts SLOT_REOPEN_SPREAD_MS): the slot itself is not full. */
  slotOpensForCallerAt?: string;
}

/** Credit amounts in logs: two decimals, no float noise (2627.1299999999997). */
function roundCredits(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Hard-ceiling design (kept deliberately simple):
 * - Gate (pre-generation): rejects when spendToday >= cap, when the request's
 *   expected cost alone exceeds what is left, or when the lead / IP has used its
 *   daily sub-cap. Fails CLOSED on any DB error.
 * - Spend (post-generation): single atomic SQL increment (no read-modify-write),
 *   which also tracks per-lead / per-IP spend and logs 80% / 100% crossings.
 * Overshoot is bounded to generations already in flight when the cap is crossed.
 */
export class PublicCapRepository {
  private static toMicrocredits(value: number): bigint {
    return BigInt(Math.max(0, value).toFixed(6).replace(".", ""));
  }

  /** Lead/IP identifiers shown in admin; IPs are never stored raw */
  static hashIp(ip: string): string {
    return createHash("sha256").update(ip).digest("hex").slice(0, 16);
  }

  /** Midnight UTC of today - rows last reset before this are stale */
  private static startOfToday(now: Date = new Date()): Date {
    return new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
    );
  }

  /** When the daily counters reset (00:00 UTC next day). */
  static nextReset(now: Date = new Date()): Date {
    return new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1),
    );
  }

  private static async recordEvent(
    event: {
      kind: PublicCapEventKind;
      leadId?: string;
      ipHash?: string;
      model?: string;
      cost: number;
      spendToday: number;
      capAmount: number;
      /** lead-cap / ip-cap: the sub-cap that refused and what was spent on it */
      subCapSpend?: number;
      subCap?: number;
      /** Who asked: the free tier covers guests AND signed-in free accounts. */
      actor?: PublicCapActor;
      /** Pool math behind the decision (settled vs reserved credits). */
      evidence?: PublicCapRefusalEvidence;
      /** Hourly slot at the decision (stage, budget, carry-over, pressure). */
      slot?: HourlySlot;
      slotFullPercent?: number;
      /** slot-full: when the slot opens for this caller. */
      resetsAt?: Date;
      occurredAt?: Date;
    },
    logger: EndpointLogger,
  ): Promise<void> {
    // Named per kind: "[PublicCap] event" said nothing about which guard
    // fired. lead-cap / ip-cap / global-cap / single-request / pool-reserved =
    // a free-tier request was refused; threshold-80 = the shared pool is 80%
    // spent, threshold-100 = it is used up; fail-closed = the cap check could
    // not read the DB and refused.
    // The free tier serves guests AND signed-in accounts without paid
    // credits; "guest request refused" on a signed-in user's refusal sent
    // triage looking for a session bug (2026-11-27). The label names the actor.
    const isThreshold =
      event.kind === "threshold-80" || event.kind === "threshold-100";
    const isStageEntry = STAGE_EVENT_KINDS.some(
      ([, kind]) => kind === event.kind,
    );
    const actorLabel =
      event.actor === undefined
        ? "free-tier"
        : event.actor.isSignedIn
          ? "signed-in free user"
          : "guest";
    // Refused amount on top of the limit that refused it: > 0 proves the
    // refusal arithmetically (limit - used < cost).
    const fullSlot =
      event.kind === "slot-full" || event.kind === "slot-step-full"
        ? event.slot
        : undefined;
    // A full step is measured against what the slot released so far.
    const slotLimit =
      fullSlot && event.slotFullPercent !== undefined
        ? (event.kind === "slot-step-full"
            ? fullSlot.released
            : fullSlot.available) *
          (event.slotFullPercent / 100)
        : undefined;
    const limit = slotLimit ?? event.subCap ?? event.capAmount;
    const used =
      fullSlot?.slotSpend ??
      (event.subCap === undefined ? event.spendToday : event.subCapSpend);
    // Planned refusals are Max's deliberate free-tier policy, not faults:
    // pool-reserved, taper, tier-limit, slot-full, global-cap,
    // single-request, lead-cap, ip-cap, the hourly stage entries and the
    // thresholds (the 100% alert mail is the signal). They log at info so the error log can reach zero; counts stay
    // in public_cap_events for the cap widget. Only fail-closed (the cap check
    // could not read the DB and refused) stays a warning.
    const isSignedInLeadCap =
      event.kind === "lead-cap" && event.actor?.isSignedIn === true;
    const isSignedInIpCap =
      event.kind === "ip-cap" && event.actor?.isSignedIn === true;
    const isInfoEvent = event.kind !== "fail-closed";
    const logMessage = isSignedInLeadCap
      ? OperationalOutcome.PUBLIC_CAP_SIGNED_IN_LEAD_REFUSED
      : isSignedInIpCap
        ? OperationalOutcome.PUBLIC_CAP_SIGNED_IN_IP_REFUSED
        : isThreshold
          ? `[PublicCap] ${event.kind}: shared free-tier pool spend crossed`
          : isStageEntry
            ? `[PublicCap] ${event.kind}: hourly free-tier slot pressure crossed`
            : `[PublicCap] ${event.kind}: ${actorLabel} request refused`;
    const logMeta = {
      kind: event.kind,
      actor:
        event.actor === undefined
          ? "unknown"
          : event.actor.isSignedIn
            ? "signed-in"
            : "guest",
      // Per occurrence (outside the fingerprint): who, what and the math.
      refusalDetail: {
        userId: event.actor?.userId ?? null,
        isSignedIn: event.actor?.isSignedIn ?? null,
        leadId: event.leadId ?? null,
        ipHash: event.ipHash ?? null,
        model: event.model ?? null,
        cost: event.cost,
        poolSpendToday: event.spendToday,
        poolSpendBeforeCharge: isThreshold
          ? roundCredits(event.spendToday - event.cost)
          : null,
        measuredSpend: isThreshold ? "settled-charge" : null,
        poolThresholdCredits: isThreshold
          ? event.capAmount * (event.kind === "threshold-80" ? 0.8 : 1)
          : null,
        capAmount: event.capAmount,
        subCap: event.subCap ?? null,
        subCapSpend: event.subCapSpend ?? null,
        limitLeft: used === undefined ? null : roundCredits(limit - used),
        overLimitBy:
          used === undefined ? null : roundCredits(used + event.cost - limit),
        resetAt: (
          event.resetsAt ??
          fullSlot?.nextSlotAt ??
          PublicCapRepository.nextReset()
        ).toISOString(),
        ...(fullSlot && {
          slotFullPercent: event.slotFullPercent,
          slotSpendSettled: roundCredits(
            fullSlot.slotSpend - (event.evidence?.poolReservedLive ?? 0),
          ),
        }),
        ...(event.slot ? slotEvidence(event.slot) : {}),
        ...event.evidence,
      },
    };
    if (isInfoEvent) {
      logger.info(logMessage, logMeta);
    } else {
      logger.warn(logMessage, logMeta);
    }
    try {
      await db.insert(publicCapEvents).values({
        kind: event.kind,
        leadId: event.leadId ?? null,
        ipHash: event.ipHash ?? null,
        model: event.model ?? null,
        cost: event.cost,
        spendToday: event.spendToday,
        capAmount: event.capAmount,
        createdAt: event.occurredAt,
      });
    } catch (error) {
      logger.error("[PublicCap] failed to record event", parseError(error));
    }
  }
  /** True when the full slot before `slotStart` refused this lead or IP. */
  private static async refusedInPreviousSlot(
    tx: Pick<typeof db, "select">,
    slotStart: Date,
    leadId: string | undefined,
    ipHash: string | undefined,
  ): Promise<boolean> {
    const caller = or(
      leadId ? eq(publicCapEvents.leadId, leadId) : undefined,
      ipHash ? eq(publicCapEvents.ipHash, ipHash) : undefined,
    );
    if (!caller) {
      return false;
    }
    const previousSlot = and(
      gte(
        publicCapEvents.createdAt,
        new Date(slotStart.getTime() - 60 * 60 * 1000),
      ),
      lt(publicCapEvents.createdAt, slotStart),
    );
    // The slot itself reached the full stage (a reopen wait in its first
    // minutes alone must not carry over into the next slot) and refused
    // this caller.
    const [fullStage] = await tx
      .select({ id: publicCapEvents.id })
      .from(publicCapEvents)
      .where(and(previousSlot, eq(publicCapEvents.kind, "stage-slot-full")))
      .limit(1);
    if (!fullStage) {
      return false;
    }
    const [refusal] = await tx
      .select({ id: publicCapEvents.id })
      .from(publicCapEvents)
      .where(and(previousSlot, eq(publicCapEvents.kind, "slot-full"), caller))
      .limit(1);
    return refusal !== undefined;
  }

  private static todayString(now: Date = new Date()): string {
    return now.toISOString().slice(0, 10);
  }

  /**
   * Get or create the single config row, resetting spendToday if a new day has started.
   * Lazy midnight reset: happens on the first read/write after midnight.
   */
  private static async getOrCreateRow(
    logger: EndpointLogger,
    t: PublicCapT,
  ): Promise<ResponseType<typeof publicFreeTierDailyCap.$inferSelect>> {
    try {
      const [row] = await db.select().from(publicFreeTierDailyCap).limit(1);

      if (!row) {
        // First ever call - seed the row
        const [created] = await db
          .insert(publicFreeTierDailyCap)
          .values({ capAmount: DEFAULT_CAP_AMOUNT, spendToday: 0 })
          .returning();
        if (!created) {
          return fail({
            message: t("repository.getCapFailed"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        return success(created);
      }

      // Lazy midnight reset: if lastResetAt date differs from today, zero spendToday
      const resetDate = row.lastResetAt.toISOString().slice(0, 10);
      if (resetDate !== PublicCapRepository.todayString()) {
        const [reset] = await db
          .update(publicFreeTierDailyCap)
          .set({
            spendToday: 0,
            lastResetAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(publicFreeTierDailyCap.id, row.id))
          .returning();
        if (!reset) {
          return fail({
            message: t("repository.getCapFailed"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        return success(reset);
      }

      return success(row);
    } catch (error) {
      logger.error("Failed to get/create public cap row", parseError(error));
      return fail({
        message: t("repository.getCapFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async openDashboard(
    data: PublicCapGetRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    t: PublicCapT,
  ): Promise<ResponseType<PublicCapGetResponseOutput>> {
    const now = new Date();
    const defaultRange = {
      from: new Date(now.getTime() - FUNNEL_STATS_DAYS * 86_400_000),
      to: now,
    };
    const sourceRead = Boolean(data.figures?.length);
    const cap = await this.getStatus(
      logger,
      t,
      now,
      sourceRead ? data.range : undefined,
    );
    if (!cap.success) {
      return cap;
    }
    if (sourceRead) {
      return success({
        ...cap.data,
        ...publicCapFigures(
          cap.data,
          locale,
          data.figures,
          data.range ?? defaultRange,
        ),
      });
    }
    const dashboard = await SenseDashboardRepository.open({
      actor: { user, locale },
      shipped: publicCapDashboard,
      title: t("get.container.title"),
      companyId: null,
      canShare: true,
      range: data.range,
      defaultRange,
      period: data.period,
      editing: data.editing,
      actions: [
        {
          tool: "credits_public-cap_POST",
          label: t("get.changeCap"),
          data: {
            capAmount: cap.data.capAmount,
            perLeadCap: cap.data.perLeadCap,
            perIpCap: cap.data.perIpCap,
          },
        },
      ],
      logger,
    });
    return dashboard.success
      ? success({ ...cap.data, ...dashboard.data })
      : dashboard;
  }

  /**
   * GET handler - returns current status for admin view.
   */
  static async getStatus(
    logger: EndpointLogger,
    t: PublicCapT,
    now = new Date(),
    range?: PublicCapGetRequestOutput["range"],
  ): Promise<ResponseType<PublicCapGetResponseOutput>> {
    const rowResult = await this.getOrCreateRow(logger, t);
    if (!rowResult.success) {
      return rowResult;
    }

    const row = rowResult.data;
    const remaining = Math.max(0, row.capAmount - row.spendToday);
    const percentUsed =
      row.capAmount > 0
        ? Math.round((row.spendToday / row.capAmount) * 1000) / 10
        : 0;

    const day = PublicCapRepository.todayString(now);
    const startOfSlot = new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate(),
        now.getUTCHours(),
      ),
    );
    const [hourRow] = await db
      .select({ spend: publicCapSpenders.spend })
      .from(publicCapSpenders)
      .where(
        and(
          eq(publicCapSpenders.day, day),
          eq(publicCapSpenders.kind, HOUR_SPENDER_KIND),
          eq(publicCapSpenders.key, hourKey(now)),
        ),
      )
      .limit(1);
    const slot = hourlySlot({
      capAmount: row.capAmount,
      spendToday: row.spendToday,
      slotSpend: hourRow?.spend ?? 0,
      now,
      settings: row.pacing,
    });
    const topRows = await db
      .select()
      .from(publicCapSpenders)
      .where(
        and(
          eq(publicCapSpenders.day, day),
          inArray(publicCapSpenders.kind, ["lead", "ip"]),
        ),
      )
      .orderBy(desc(publicCapSpenders.spend))
      .limit(10);
    const eventRows = await db
      .select()
      .from(publicCapEvents)
      .where(notLike(publicCapEvents.kind, `${FUNNEL_EVENT_PREFIX}%`))
      .orderBy(desc(publicCapEvents.createdAt))
      .limit(15);
    const stageEntry = STAGE_EVENT_KINDS.find(
      ([stage]) => stage === slot.stage,
    )?.[1];
    const [switchEvent] = stageEntry
      ? await db
          .select({ createdAt: publicCapEvents.createdAt })
          .from(publicCapEvents)
          .where(
            and(
              eq(publicCapEvents.kind, stageEntry),
              gte(publicCapEvents.createdAt, startOfSlot),
            ),
          )
          .orderBy(desc(publicCapEvents.createdAt))
          .limit(1)
      : [];
    const funnel = await FunnelStatsRepository.read(now, logger, range);

    return success({
      perLeadCap: row.perLeadCap,
      perIpCap: row.perIpCap,
      stage: slot.stage,
      slotHourUtc: slot.slotIndex,
      slotBudget: slot.slotBudget,
      slotCarryOver: slot.carryOver,
      slotAvailable: slot.available,
      slotSpend: slot.slotSpend,
      slotPressurePercent: Math.round(slot.pressure * 1000) / 10,
      nextSlotAt: slot.nextSlotAt,
      slotReleased: slot.released,
      slotReleaseStep: { step: slot.releaseStep + 1, steps: slot.releaseSteps },
      nextReleaseAt: slot.nextReleaseAt,
      stageSwitchedAt: switchEvent?.createdAt ?? null,
      stageThresholds: {
        prompt: row.pacing.promptPercent / 100,
        limited: row.pacing.limitedPercent / 100,
        slotFull: row.pacing.slotFullPercent / 100,
      },
      tierDailyLimits: slot.tierDailyLimits,
      pacing: row.pacing,
      newcomersFirst: row.pacing.newcomersFirst
        ? {
            from: new Date(row.pacing.newcomersFirst.from),
            until: new Date(row.pacing.newcomersFirst.until),
            credits: row.pacing.newcomersFirst.credits,
          }
        : null,
      alerts: row.alerts,
      funnel,
      topSpenders: topRows.map((r) => ({
        kind: r.kind,
        key: r.key,
        spend: r.spend,
      })),
      recentEvents: eventRows.map((e) => ({
        kind: e.kind,
        leadId: e.leadId ?? "",
        ipHash: e.ipHash ?? "",
        model: e.model ?? "",
        cost: e.cost,
        createdAt: e.createdAt,
      })),
      spendToday: row.spendToday,
      capAmount: row.capAmount,
      remainingToday: remaining,
      percentUsed,
      lastResetAt: row.lastResetAt,
      capExceeded: row.spendToday >= row.capAmount,
    });
  }

  /**
   * The current hourly slot from settled spend (no reservations), for the
   * visitor-facing funnel state. Read-only: a stale row from yesterday reads
   * as zero spend today without resetting it here.
   */
  static async readSlot(now: Date = new Date()): Promise<HourlySlot> {
    const [row] = await db
      .select({
        capAmount: publicFreeTierDailyCap.capAmount,
        spendToday: publicFreeTierDailyCap.spendToday,
        lastResetAt: publicFreeTierDailyCap.lastResetAt,
        pacing: publicFreeTierDailyCap.pacing,
      })
      .from(publicFreeTierDailyCap)
      .limit(1);
    const capAmount = row?.capAmount ?? DEFAULT_CAP_AMOUNT;
    const spendToday =
      row && row.lastResetAt >= PublicCapRepository.startOfToday(now)
        ? row.spendToday
        : 0;
    const [hourRow] = await db
      .select({ spend: publicCapSpenders.spend })
      .from(publicCapSpenders)
      .where(
        and(
          eq(publicCapSpenders.day, PublicCapRepository.todayString(now)),
          eq(publicCapSpenders.kind, HOUR_SPENDER_KIND),
          eq(publicCapSpenders.key, hourKey(now)),
        ),
      )
      .limit(1);
    return hourlySlot({
      capAmount,
      spendToday,
      slotSpend: hourRow?.spend ?? 0,
      now,
      settings: row?.pacing ?? DEFAULT_PACING,
    });
  }

  /** The stored window with the patch applied: null = incomplete or reversed. */
  private static patchNewcomersFirst(
    stored: NewcomersFirst | undefined,
    patch: Omit<PublicCapPostRequestOutput, "capAmount">,
  ): NewcomersFirst | undefined | null {
    const from =
      patch.newcomersFirstFrom === undefined
        ? stored?.from
        : patch.newcomersFirstFrom?.toISOString();
    const until =
      patch.newcomersFirstUntil === undefined
        ? stored?.until
        : patch.newcomersFirstUntil?.toISOString();
    if (!from && !until) {
      return undefined;
    }
    if (!from || !until || from >= until) {
      return null;
    }
    return {
      from,
      until,
      credits:
        patch.newcomersFirstCredits ?? stored?.credits ?? NEWCOMER_CREDITS,
    };
  }

  /**
   * Update the supplied settings and validate the resulting configuration.
   */
  static async updateCap(
    capAmount: number | undefined,
    logger: EndpointLogger,
    t: PublicCapT,
    patch: Omit<PublicCapPostRequestOutput, "capAmount"> = {},
  ): Promise<ResponseType<PublicCapPostResponseOutput>> {
    try {
      const rowResult = await this.getOrCreateRow(logger, t);
      if (!rowResult.success) {
        return rowResult;
      }

      const updated = await db.transaction(async (tx) => {
        const [row] = await tx
          .select()
          .from(publicFreeTierDailyCap)
          .where(eq(publicFreeTierDailyCap.id, rowResult.data.id))
          .for("update");
        if (!row) {
          return fail({
            message: t("repository.updateCapFailed"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        const newcomersFirst = PublicCapRepository.patchNewcomersFirst(
          row.pacing.newcomersFirst,
          patch,
        );
        if (newcomersFirst === null) {
          return fail({
            message: t("settings.newcomersFirstError"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const pacing = {
          newcomersFirst,
          hourlyWeights: patch.hourlyWeights ?? row.pacing.hourlyWeights,
          promptPercent: patch.promptPercent ?? row.pacing.promptPercent,
          limitedPercent: patch.limitedPercent ?? row.pacing.limitedPercent,
          slotFullPercent: patch.slotFullPercent ?? row.pacing.slotFullPercent,
          guestDailyLimit: patch.guestDailyLimit ?? row.pacing.guestDailyLimit,
          accountDailyLimit:
            patch.accountDailyLimit ?? row.pacing.accountDailyLimit,
          newsletterDailyLimit:
            patch.newsletterDailyLimit ?? row.pacing.newsletterDailyLimit,
          exhaustedPercent:
            patch.exhaustedPercent ?? row.pacing.exhaustedPercent,
          taperStartPercent:
            patch.taperStartPercent ?? row.pacing.taperStartPercent,
          taperRequestPercent:
            patch.taperRequestPercent ?? row.pacing.taperRequestPercent,
          taperMinCredits: patch.taperMinCredits ?? row.pacing.taperMinCredits,
        };
        if (!pacing.hourlyWeights.some((weight) => weight > 0)) {
          return fail({
            message: t("settings.weightsError"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        if (
          pacing.promptPercent >= pacing.limitedPercent ||
          pacing.limitedPercent > pacing.slotFullPercent
        ) {
          return fail({
            message: t("settings.stageError"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const alerts = {
          dailyThresholds:
            patch.dailyThresholds === undefined
              ? row.alerts.dailyThresholds
              : [...new Set(patch.dailyThresholds)].toSorted((a, b) => a - b),
          hourlyAlertEnabled:
            patch.hourlyAlertEnabled ?? row.alerts.hourlyAlertEnabled,
          hourlyDigestHours:
            patch.hourlyDigestHours ?? row.alerts.hourlyDigestHours,
        };
        const [saved] = await tx
          .update(publicFreeTierDailyCap)
          .set({
            capAmount: capAmount ?? row.capAmount,
            perLeadCap: patch.perLeadCap ?? row.perLeadCap,
            perIpCap: patch.perIpCap ?? row.perIpCap,
            pacing,
            alerts,
            updatedAt: new Date(),
          })
          .where(eq(publicFreeTierDailyCap.id, row.id))
          .returning();
        return saved
          ? success(saved)
          : fail({
              message: t("repository.updateCapFailed"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
      });
      if (!updated.success) {
        return updated;
      }

      return success({
        message:
          capAmount !== undefined &&
          Object.values(patch).every((value) => value === undefined)
            ? t("repository.capUpdated", { capAmount })
            : t("settings.saved"),
      });
    } catch (error) {
      const parsed = parseError(error);
      logger.error("Failed to update public cap", parsed);
      if (databaseFailureDiagnostics(parsed).databaseCode === "22003") {
        return fail({
          message: t("repository.capAmountOverflow"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      return fail({
        message: t("repository.updateCapFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Atomic spend increment (single SQL statement, includes lazy midnight reset).
   * Also tracks per-lead / per-IP spend and logs 80% / 100% pool crossings.
   * Non-fatal: failures are logged and never fail the credit deduction.
   */
  static async incrementSpend(
    amount: number,
    logger: EndpointLogger,
    who?: { leadId?: string; ipAddress?: string },
  ): Promise<void> {
    try {
      const now = new Date();
      const startOfToday = PublicCapRepository.startOfToday(now);
      const [row] = await db
        .update(publicFreeTierDailyCap)
        .set({
          spendToday: sql`CASE WHEN ${publicFreeTierDailyCap.lastResetAt} < ${startOfToday} THEN ${amount} ELSE ${publicFreeTierDailyCap.spendToday} + ${amount} END`,
          lastResetAt: sql`CASE WHEN ${publicFreeTierDailyCap.lastResetAt} < ${startOfToday} THEN ${now} ELSE ${publicFreeTierDailyCap.lastResetAt} END`,
          updatedAt: now,
        })
        .returning({
          spendToday: publicFreeTierDailyCap.spendToday,
          capAmount: publicFreeTierDailyCap.capAmount,
          pacing: publicFreeTierDailyCap.pacing,
          alerts: publicFreeTierDailyCap.alerts,
        });

      if (!row) {
        await db.insert(publicFreeTierDailyCap).values({
          capAmount: DEFAULT_CAP_AMOUNT,
          spendToday: amount,
        });
        return;
      }

      const day = PublicCapRepository.todayString(now);
      const keys: Array<{ kind: string; key: string }> = [];
      if (who?.leadId) {
        keys.push({ kind: "lead", key: who.leadId });
      }
      if (who?.ipAddress) {
        keys.push({
          kind: "ip",
          key: PublicCapRepository.hashIp(who.ipAddress),
        });
      }
      // The hourly slot row is written like a spender: same day key, so
      // the midnight reset needs no extra work.
      keys.push({ kind: HOUR_SPENDER_KIND, key: hourKey(now) });
      let slotSpendAfter = amount;
      for (const k of keys) {
        const [spender] = await db
          .insert(publicCapSpenders)
          .values({ day, kind: k.kind, key: k.key, spend: amount })
          .onConflictDoUpdate({
            target: [
              publicCapSpenders.day,
              publicCapSpenders.kind,
              publicCapSpenders.key,
            ],
            set: {
              spend: sql`${publicCapSpenders.spend} + ${amount}`,
              updatedAt: now,
            },
          })
          .returning({ spend: publicCapSpenders.spend });
        if (k.kind === HOUR_SPENDER_KIND && spender) {
          slotSpendAfter = spender.spend;
        }
      }

      const beforeMicro = PublicCapRepository.toMicrocredits(
        row.spendToday - amount,
      );
      const afterMicro = PublicCapRepository.toMicrocredits(row.spendToday);
      const capMicro = PublicCapRepository.toMicrocredits(row.capAmount);
      const zeroMicro = BigInt(0);
      const hundred = BigInt(100);
      // Hourly slot stage entries (once per slot: before < stage <= after).
      const slotAfter = hourlySlot({
        capAmount: row.capAmount,
        spendToday: row.spendToday,
        slotSpend: slotSpendAfter,
        now,
        settings: row.pacing,
      });
      const slotBefore = hourlySlot({
        capAmount: row.capAmount,
        spendToday: row.spendToday - amount,
        slotSpend: slotSpendAfter - amount,
        now,
        settings: row.pacing,
      });
      if (slotAfter.stage !== "exhausted") {
        for (const [stage, kind] of STAGE_EVENT_KINDS) {
          if (
            stageRank(slotBefore.stage) < stageRank(stage) &&
            stageRank(slotAfter.stage) >= stageRank(stage)
          ) {
            await PublicCapRepository.recordEvent(
              {
                kind,
                leadId: who?.leadId,
                cost: amount,
                spendToday: row.spendToday,
                capAmount: row.capAmount,
                slot: slotAfter,
                occurredAt: now,
              },
              logger,
            );
          }
        }
      }

      let crossedAlertThreshold = row.alerts.dailyThresholds.some(
        (threshold) => {
          const target = capMicro * BigInt(threshold);
          return (
            beforeMicro * hundred < target && afterMicro * hundred >= target
          );
        },
      );
      if (capMicro > zeroMicro) {
        for (const [pct, kind] of [
          [BigInt(80), "threshold-80"],
          [BigInt(100), "threshold-100"],
        ] as const) {
          if (
            beforeMicro * hundred < capMicro * pct &&
            afterMicro * hundred >= capMicro * pct
          ) {
            await PublicCapRepository.recordEvent(
              {
                kind,
                leadId: who?.leadId,
                cost: amount,
                spendToday: row.spendToday,
                capAmount: row.capAmount,
              },
              logger,
            );
          }
        }
      }

      // The last credits never cover a request, so spend may stay just under
      // the cap: the pool counts as used up once the leftover is negligible.
      if (
        !crossedAlertThreshold &&
        poolExhausted(
          row.capAmount,
          row.spendToday,
          row.pacing.exhaustedPercent,
        ) &&
        !poolExhausted(
          row.capAmount,
          row.spendToday - amount,
          row.pacing.exhaustedPercent,
        )
      ) {
        crossedAlertThreshold = true;
      }
      if (
        crossedAlertThreshold ||
        (row.alerts.hourlyAlertEnabled &&
          slotAfter.stage === "slotFull" &&
          slotBefore.stage !== "slotFull")
      ) {
        const { t: alertT } = alertScopedTranslation.scopedT(defaultLocale);
        await PublicCapAlertRepository.check(logger, alertT, now);
      }
    } catch (error) {
      logger.error("Failed to increment public cap spend", parseError(error));
    }
  }

  /**
   * Free tier of the asking pool for the limit stage: guests, accounts, and
   * accounts whose pool holds a confirmed newsletter subscription.
   */
  private static async resolveTier(
    tx: GateTx,
    actor: PublicCapActor | undefined,
    freeHistory: PublicCapFreeHistory | undefined,
  ): Promise<FreeTierLimitTier> {
    if (!actor?.isSignedIn) {
      return "guest";
    }
    const confirmed = await poolHasConfirmedNewsletter(
      {
        userId: actor.userId ?? null,
        leadIds: freeHistory?.leadIds ?? [],
      },
      tx,
    );
    return confirmed ? "accountNewsletter" : "account";
  }

  /**
   * Pre-generation gate for free-tier pools. Fails CLOSED on any error.
   * Rejects when: pool cap reached, expected cost alone exceeds what is left,
   * or this lead / IP has used its daily sub-cap (suspected abuse, logged).
   *
   * With `reservation`, the check and a reservation of `expectedCost` happen
   * atomically under one advisory lock, counting every live reservation: N
   * parallel requests from one pool / lead / IP can no longer all pass against
   * the same remaining allowance. The pool's next model-usage deduction
   * releases it (settleSpend); an unbilled request's reservation expires.
   *
   * The shared pool (day, hour, step, taper, newcomers first) is asked once per
   * reply (FreePoolReply): a running reply finishes with its tools, and what it
   * spends past the hour is booked, so later hours start lower (pacing.ts). The
   * person's own limits count on every call.
   */
  static async gate(
    params: PublicCapGateParams,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PublicCapAllowance>> {
    const { t } = scopedTranslation.scopedT(locale);
    const {
      leadId,
      ipAddress,
      expectedCost,
      model,
      reservation,
      actor,
      freeHistory,
    } = params;
    const ipHash = ipAddress
      ? PublicCapRepository.hashIp(ipAddress)
      : undefined;
    const reply = currentFreePoolReply();
    const running = reply?.admitted === true;
    try {
      // Atomic lazy reset: only the first request after 00:00 UTC matches the WHERE.
      const now = new Date();
      const startOfToday = PublicCapRepository.startOfToday(now);
      await db
        .update(publicFreeTierDailyCap)
        .set({ spendToday: 0, lastResetAt: now, updatedAt: now })
        .where(sql`${publicFreeTierDailyCap.lastResetAt} < ${startOfToday}`);

      const [existing] = await db
        .select({ id: publicFreeTierDailyCap.id })
        .from(publicFreeTierDailyCap)
        .limit(1);
      if (!existing) {
        const created = await this.getOrCreateRow(logger, t);
        if (!created.success) {
          return fail({
            message: t("repository.capUnavailable"),
            errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
          });
        }
      }

      const day = PublicCapRepository.todayString(now);
      const slotKey = hourKey(now);
      // Set inside the transaction once the limit stage needs it.
      let tier: FreeTierLimitTier = actor?.isSignedIn ? "account" : "guest";
      // Events are written after the transaction: never a second connection
      // while the advisory lock is held.
      const outcome = await db.transaction(async (tx) => {
        if (reservation) {
          await tx.execute(
            sql`SELECT pg_advisory_xact_lock(${RESERVATION_LOCK_KEY})`,
          );
        }
        const [row] = await tx.select().from(publicFreeTierDailyCap).limit(1);
        if (!row) {
          return {
            ok: false as const,
            refusal: "capUnavailable" as const,
            scope: undefined,
            left: 0,
          };
        }

        const spenders = await tx
          .select()
          .from(publicCapSpenders)
          .where(
            and(
              eq(publicCapSpenders.day, day),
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
                  eq(publicCapSpenders.key, slotKey),
                ),
              ),
            ),
          );
        const leadSpend =
          spenders.find((s) => s.kind === "lead" && s.key === leadId)?.spend ??
          0;
        const ipSpend =
          spenders.find((s) => s.kind === "ip" && s.key === ipHash)?.spend ?? 0;
        const slotSettled =
          spenders.find(
            (s) => s.kind === HOUR_SPENDER_KIND && s.key === slotKey,
          )?.spend ?? 0;

        // Live reservations of requests still in flight (zero without reservation).
        const [held] = reservation
          ? await tx
              .select({
                all: sql<string>`coalesce(sum(${publicCapReservations.amount}), 0)`,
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

        const spendToday = row.spendToday + reserved.all;
        const leadUsed = leadSpend + reserved.lead;
        const ipUsed = ipSpend + reserved.ip;
        const poolLeft = row.capAmount - spendToday;
        // The person's own daily ceilings, then what the pool has left as well.
        const ownLeft = Math.min(
          leadId ? row.perLeadCap - leadUsed : Infinity,
          ipHash ? row.perIpCap - ipUsed : Infinity,
        );
        const callerLeft = Math.max(
          0,
          running ? ownLeft : Math.min(poolLeft, ownLeft),
        );
        const walletLeft =
          reservation?.spendable === undefined
            ? undefined
            : reservation.spendable - reserved.pool;
        const taperCeiling = running
          ? null
          : taperRequestCeiling(row.capAmount, spendToday, row.pacing);
        // Live reservations belong to requests running now: they count in
        // this slot as well as in today's pool.
        const slot = hourlySlot({
          capAmount: row.capAmount,
          spendToday,
          slotSpend: slotSettled + reserved.all,
          now,
          settings: row.pacing,
        });
        // Limit stage of the hourly slot: every free visitor (including
        // linked IP and related-account pools) may use at most their tier's
        // daily limit that UTC day. Credits already used today and live
        // reservations both count toward it.
        const newcomerLimit =
          running || slot.releaseFull
            ? null
            : newcomersFirstLimit(slot, row.pacing, now);
        // A running reply passes a full slot, but not the person's daily limit.
        const limitStage =
          slot.stage === "limited" ||
          (running && stageRank(slot.stage) > stageRank("limited"));
        const usedToday =
          limitStage || newcomerLimit !== null
            ? Math.max(
                leadUsed,
                ipUsed,
                (freeHistory
                  ? await readFreeCreditsUsedToday(
                      tx,
                      freeHistory,
                      startOfToday,
                      now,
                      Boolean(reservation),
                    )
                  : 0) + reserved.pool,
              )
            : undefined;
        const highDemandUsed = limitStage ? usedToday : undefined;
        // The tier only matters in the limit stage (read on this transaction's
        // own connection: never a second one while the lock is held).
        if (highDemandUsed !== undefined) {
          tier = await PublicCapRepository.resolveTier(tx, actor, freeHistory);
        }
        const highDemandLeft =
          highDemandUsed === undefined
            ? undefined
            : tierCreditsLeft(tier, highDemandUsed, slot.tierDailyLimits);
        // A suggested replacement must fit every limit checked here, even
        // when a different limit was the first to refuse the request.
        const retryBudget = Math.max(
          0,
          Math.min(
            callerLeft,
            taperCeiling ?? Infinity,
            highDemandLeft ?? Infinity,
            walletLeft ?? Infinity,
          ),
        );
        const base = {
          leadId,
          ipHash,
          model,
          cost: expectedCost,
          spendToday,
          capAmount: row.capAmount,
          actor,
          slot,
          evidence: {
            poolSettledToday: row.spendToday,
            poolReservedLive: reserved.all,
            leadSettledToday: leadId ? leadSpend : undefined,
            leadReservedLive: leadId ? reserved.lead : undefined,
            ipSettledToday: ipHash ? ipSpend : undefined,
            ipReservedLive: ipHash ? reserved.ip : undefined,
            walletPoolKey: reservation?.poolKey,
            walletSpendable: reservation?.spendable,
            walletReservedLive: reservation ? reserved.pool : undefined,
            effectiveDailyRemaining: roundCredits(callerLeft),
            tier: highDemandUsed === undefined ? undefined : tier,
            settledOnlyDailyRemaining: roundCredits(
              Math.max(
                0,
                Math.min(
                  row.capAmount - row.spendToday,
                  leadId ? row.perLeadCap - leadSpend : Infinity,
                  ipHash ? row.perIpCap - ipSpend : Infinity,
                ),
              ),
            ),
          },
        };

        if (
          !running &&
          (spendToday >= row.capAmount ||
            poolExhausted(
              row.capAmount,
              spendToday,
              row.pacing.exhaustedPercent,
            ))
        ) {
          return {
            ok: false as const,
            refusal: "poolExhausted" as const,
            scope: "pool" as const,
            left: 0,
            event: { kind: "global-cap" as const, ...base },
          };
        }
        // Single-request clamp: one generation must not blow the remaining pool.
        if (!running && expectedCost > poolLeft) {
          return {
            ok: false as const,
            refusal: "capExceeded" as const,
            scope: "pool" as const,
            left: retryBudget,
            event: { kind: "single-request" as const, ...base },
          };
        }
        // This hour's slot (budget + carry-over) is used up: free use pauses
        // until the next slot opens, for this caller at its own minute of
        // the next slot's first SLOT_REOPEN_SPREAD_MS.
        const callerKey = leadId ?? ipHash ?? actor?.userId;
        const callerSlotOpensAt = slotOpensForCallerAt(
          slot.nextSlotAt,
          callerKey,
        );
        if (!running && slot.stage === "slotFull") {
          return {
            ok: false as const,
            refusal: "slotFull" as const,
            scope: "slot" as const,
            left: 0,
            resetsAt: callerSlotOpensAt,
            event: {
              kind: "slot-full" as const,
              ...base,
              slotFullPercent: row.pacing.slotFullPercent,
              resetsAt: callerSlotOpensAt,
            },
          };
        }
        // Callers the previous (full) slot refused come back spread over
        // the first minutes of this one, not all at :00.
        const slotStart = slotStartOf(now);
        const opensForCaller = slotOpensForCallerAt(slotStart, callerKey);
        if (
          !running &&
          now < opensForCaller &&
          (await PublicCapRepository.refusedInPreviousSlot(
            tx,
            slotStart,
            leadId,
            ipHash,
          ))
        ) {
          return {
            ok: false as const,
            refusal: "slotFull" as const,
            scope: "slot" as const,
            left: 0,
            resetsAt: opensForCaller,
            event: {
              // Its own kind: the slot is not full, this caller waits for its
              // minute (the hourly digest once counted these as refusals).
              kind: "slot-reopen-wait" as const,
              ...base,
              resetsAt: opensForCaller,
              evidence: {
                ...base.evidence,
                slotOpensForCallerAt: opensForCaller.toISOString(),
              },
            },
          };
        }
        // The slot is released in steps (constants.ts SLOT_RELEASE_STEPS):
        // what is released so far is used up, the next step opens soon.
        if (!running && slot.releaseFull) {
          return {
            ok: false as const,
            refusal: "slotStepFull" as const,
            scope: "slot" as const,
            paced: true as const,
            left: 0,
            resetsAt: slot.nextReleaseAt,
            event: {
              kind: "slot-step-full" as const,
              ...base,
              slotFullPercent: row.pacing.slotFullPercent,
              resetsAt: slot.nextReleaseAt,
            },
          };
        }
        // Limit stage: each free visitor (incl. linked IP/account pools) may
        // use at most their tier's daily limit in total that UTC day.
        if (highDemandLeft !== undefined && expectedCost > highDemandLeft) {
          return {
            ok: false as const,
            refusal: "tierLimit" as const,
            dailyLimit: slot.tierDailyLimits[tier],
            nextDailyLimit:
              nextTierLimit(tier, slot.tierDailyLimits)?.limit ?? null,
            scope: "highDemand" as const,
            left: retryBudget,
            event: {
              kind: "tier-limit" as const,
              ...base,
              subCapSpend: highDemandUsed,
              subCap: slot.tierDailyLimits[tier],
            },
          };
        }
        // End-of-day taper: expensive single requests step out first, so
        // the last credits keep cheap models answering until the reset.
        if (taperCeiling !== null && expectedCost > taperCeiling) {
          return {
            ok: false as const,
            refusal: "capExceeded" as const,
            scope: "pool" as const,
            left: retryBudget,
            event: {
              kind: "taper" as const,
              ...base,
              // Per-request ceiling: limitLeft = ceiling, overLimitBy > 0.
              subCapSpend: 0,
              subCap: taperCeiling,
            },
          };
        }
        if (leadId && leadUsed + expectedCost > row.perLeadCap) {
          // spendToday/capAmount are the shared pool; name the lead's own
          // spend and sub-cap, or the refusal looks like a bug.
          return {
            ok: false as const,
            refusal: "leadCapExceeded" as const,
            scope: "caller" as const,
            left: retryBudget,
            event: {
              kind: "lead-cap" as const,
              ...base,
              subCapSpend: leadUsed,
              subCap: row.perLeadCap,
            },
          };
        }
        if (ipHash && ipUsed + expectedCost > row.perIpCap) {
          return {
            ok: false as const,
            refusal: "leadCapExceeded" as const,
            scope: "caller" as const,
            left: retryBudget,
            event: {
              kind: "ip-cap" as const,
              ...base,
              subCapSpend: ipUsed,
              subCap: row.perIpCap,
            },
          };
        }
        if (walletLeft !== undefined && expectedCost > walletLeft) {
          return {
            ok: false as const,
            refusal: "reservedByRunningReply" as const,
            scope: "inFlight" as const,
            left: retryBudget,
            event: {
              kind: "pool-reserved" as const,
              ...base,
              subCapSpend: reserved.pool,
              subCap: reservation?.spendable,
            },
          };
        }

        // Last, so only a request that would be served now is asked to wait.
        if (
          newcomerLimit !== null &&
          usedToday !== undefined &&
          usedToday >= newcomerLimit &&
          !(actor?.userId && (await hasPurchased(actor.userId, tx)))
        ) {
          return {
            ok: false as const,
            refusal: "newcomersFirst" as const,
            scope: "slot" as const,
            paced: true as const,
            left: 0,
            resetsAt: slot.nextReleaseAt,
            event: {
              kind: "newcomers-first" as const,
              ...base,
              subCapSpend: usedToday,
              subCap: newcomerLimit,
              resetsAt: slot.nextReleaseAt,
            },
          };
        }

        const reservationId = reservation ? crypto.randomUUID() : undefined;
        if (reservation) {
          await tx.insert(publicCapReservations).values({
            id: reservationId,
            poolKey: reservation.exact
              ? exactReservationPoolKey(reservation.poolKey)
              : reservation.poolKey,
            leadId: leadId ?? null,
            ipHash: ipHash ?? null,
            amount: expectedCost,
            expiresAt: new Date(now.getTime() + RESERVATION_TTL_MS),
          });
        }

        // What this reply may use in all: never cut by what the pool has left.
        const capRemaining = Math.min(ownLeft, highDemandLeft ?? Infinity);
        // Less than every cap leaves: the person's own running answers hold it.
        const limitedBy: "highDemand" | "caller" | "inFlight" =
          walletLeft !== undefined && walletLeft < capRemaining
            ? "inFlight"
            : highDemandLeft !== undefined && capRemaining === highDemandLeft
              ? "highDemand"
              : "caller";
        return {
          ok: true as const,
          reservationId,
          remaining:
            walletLeft === undefined
              ? capRemaining
              : Math.min(capRemaining, walletLeft),
          limitedBy,
          dailyLimit: slot.tierDailyLimits[tier],
        };
      });

      if (!outcome.ok) {
        if (outcome.event) {
          await PublicCapRepository.recordEvent(outcome.event, logger);
        }
        if (
          outcome.event?.kind === "global-cap" ||
          outcome.event?.kind === "single-request"
        ) {
          // The last credits can never serve a request, so spend alone never
          // reaches the cap: this refusal is the 100% signal. The once-per-UTC-day
          // claim in the alert repository keeps it to one mail.
          const { t: alertT } = alertScopedTranslation.scopedT(defaultLocale);
          await PublicCapAlertRepository.check(logger, alertT, new Date(), {
            poolRefusing: true,
          });
        }
        if (!outcome.scope) {
          return fail({
            message: t(`repository.${outcome.refusal}`),
            errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
          });
        }
        const allowance: AllowanceRefusal = {
          scope: outcome.scope,
          // Model selection compares prices against this value. Preserve
          // six decimal places of stored credits and the taper's 1% share.
          remaining: Number(outcome.left.toFixed(8)),
          ...(outcome.event?.kind === "single-request" ||
          outcome.event?.kind === "taper" ||
          ((outcome.scope === "caller" || outcome.scope === "highDemand") &&
            outcome.left > 0)
            ? { requestedCredits: expectedCost }
            : {}),
          ...(outcome.event?.kind === "taper" ? { taper: true } : {}),
          ...("paced" in outcome && outcome.paced ? { paced: true } : {}),
          ...(outcome.event?.kind === "global-cap" ||
          outcome.event?.kind === "single-request"
            ? { poolExhausted: true }
            : {}),
          ...(outcome.refusal === "tierLimit"
            ? {
                dailyLimit: outcome.dailyLimit,
                nextDailyLimit: outcome.nextDailyLimit,
                freeTier: tier,
              }
            : {}),
          resetsAt: (
            ("resetsAt" in outcome ? outcome.resetsAt : undefined) ??
            PublicCapRepository.nextReset()
          ).toISOString(),
        };
        return fail({
          message: freeUseMessage(allowance, locale),
          errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
          allowance,
        });
      }
      // Only the answer itself starts a reply, never a small call before it.
      if (reply && reservation && !reservation.exact) {
        reply.admitted = true;
      }
      const limitedBy: AllowanceRefusal = {
        scope: outcome.limitedBy,
        remaining: 0,
        dailyLimit: outcome.dailyLimit,
        resetsAt: PublicCapRepository.nextReset().toISOString(),
      };
      return success({
        reservationId: outcome.reservationId,
        remaining: outcome.remaining,
        limitedBy,
        limitMessage: freeUseMessage(limitedBy, locale),
      });
    } catch (error) {
      // FAIL CLOSED: never allow unbounded free spend because the cap is unreadable.
      logger.error(
        "[PublicCap] cap read failed - blocking free request (fail closed)",
        parseError(error),
        { leadId, model },
      );
      return fail({
        message: t("repository.capUnavailable"),
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      });
    }
  }

  static async extendReservation(
    reservationId: string,
    logger: EndpointLogger,
  ): Promise<void> {
    try {
      await db
        .update(publicCapReservations)
        .set({ expiresAt: new Date(Date.now() + RESERVATION_TTL_MS) })
        .where(eq(publicCapReservations.id, reservationId));
    } catch (error) {
      logger.error(
        "[PublicCap] Failed to extend reservation",
        parseError(error),
      );
    }
  }

  /** Setup ended before the model ran. A retry only deletes the same reservation. */
  static async releaseUnusedReservation(
    reservationId: string,
    logger: EndpointLogger,
  ): Promise<void> {
    try {
      await db
        .delete(publicCapReservations)
        .where(eq(publicCapReservations.id, reservationId));
    } catch (error) {
      logger.error(
        "[PublicCap] Failed to release unused setup reservation",
        parseError(error),
      );
    }
  }

  /**
   * Free model usage was billed for `poolKey`: record the spend, then release
   * the pool's oldest live reservation (and drop expired ones). Never throws.
   */
  static async settleSpend(
    amount: number,
    logger: EndpointLogger,
    who: {
      leadId?: string;
      ipAddress?: string;
      poolKey?: string;
      reservationId?: string;
    },
  ): Promise<void> {
    if (amount > 0) {
      await PublicCapRepository.incrementSpend(amount, logger, who);
    }
    if (who.reservationId) {
      await PublicCapRepository.releaseUnusedReservation(
        who.reservationId,
        logger,
      );
      return;
    }
    if (!who.poolKey) {
      return;
    }
    try {
      const now = new Date();
      await db
        .delete(publicCapReservations)
        .where(
          or(
            lt(publicCapReservations.expiresAt, now),
            eq(
              publicCapReservations.id,
              sql`(SELECT ${publicCapReservations.id} FROM ${publicCapReservations} WHERE ${publicCapReservations.poolKey} = ${who.poolKey} AND ${publicCapReservations.expiresAt} >= ${now} ORDER BY ${publicCapReservations.createdAt} LIMIT 1)`,
            ),
          ),
        );
    } catch (error) {
      logger.error(
        "[PublicCap] failed to release free-tier reservation",
        parseError(error),
        {
          poolKey: who.poolKey,
        },
      );
    }
  }
}
