import "server-only";

import { createHash } from "node:crypto";

import {
  and,
  desc,
  eq,
  gte,
  inArray,
  lt,
  notInArray,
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
import { ipPoolKey } from "next-vibe/identity/lead/ip-key";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

import { hasPurchased } from "../anti-farming/quota";
import { currentFreePoolReply } from "../usage-channel-context";
import { scopedTranslation as alertScopedTranslation } from "./alert/i18n";
import { PublicCapAlertRepository } from "./alert/repository";
import { BUYERS_SPENDER_KIND, readBuyersSpend } from "./buyers";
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
import { GUARANTEED_EVENT_KINDS, STAGE_EVENT_KINDS } from "./event-kinds";
import { publicCapFigures } from "./figures";
import { FUNNEL_EVENT_PREFIX, FUNNEL_STATS_DAYS } from "./funnel/constants";
import { FunnelStatsRepository } from "./funnel/stats";
import { decideByHours } from "./gate/hour-rule";
import { decideByPlan, newPeopleAnswers } from "./gate/plan-rule";
import {
  exactReservationPoolKey,
  finishReply,
  HOUR_SPENDER_KIND,
  hourKey,
  type PublicCapEvent,
  type PublicCapGateParams,
  readSituation,
  roundCredits,
} from "./gate/situation";
import type { PublicCapT } from "./i18n";
import { scopedTranslation } from "./i18n";
import { publicCapDashboard } from "./layout";
import {
  type FreeTierLimitTier,
  type FreeTierStage,
  type HourlySlot,
  hourlySlot,
  planStage,
  poolExhausted,
  slotStartOf,
  stageRank,
  tierDailyLimits,
} from "./pacing";
import {
  ANSWER_MIN_CREDITS,
  dayPlan,
  freeUseCeiling,
  peopleBudget,
} from "./plan";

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

export interface PublicCapAllowance {
  /** Identifies only the provisional free-tier reservation for this request. */
  reservationId?: string;
  /** The person's own credits that no other running answer holds. */
  remaining: number;
  /** Why a reply stops that needs more than `remaining` while the wallet has it. */
  limitMessage: TranslatedKeyType;
  limitedBy?: AllowanceRefusal;
}

/**
 * - Gate (pre-generation): asks the rule in force under one lock. Fails CLOSED.
 * - Spend (post-generation): single atomic SQL increment (no read-modify-write),
 *   which also tracks per-lead / per-IP spend and logs 80% / 100% crossings.
 * Overshoot is bounded to the replies already running when the day's money ends.
 */
export class PublicCapRepository {
  private static toMicrocredits(value: number): bigint {
    return BigInt(Math.max(0, value).toFixed(6).replace(".", ""));
  }

  /**
   * Lead/IP identifiers shown in admin; IPs are never stored raw. One guest per
   * IPv6 /64, as in the free pools: a client picks any address inside it.
   */
  static hashIp(ip: string): string {
    return createHash("sha256")
      .update(ipPoolKey(ip) ?? ip)
      .digest("hex")
      .slice(0, 16);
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
    event: PublicCapEvent,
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
        createdAt: event.occurredAt ?? new Date(),
      });
    } catch (error) {
      logger.error("[PublicCap] failed to record event", parseError(error));
    }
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
    const buyers = await readBuyersSpend(db, now);
    const budget = peopleBudget(row.capAmount, buyers);
    const remaining = Math.max(0, budget - row.spendToday);
    const percentUsed =
      budget > 0 ? Math.round((row.spendToday / budget) * 1000) / 10 : 0;

    const day = PublicCapRepository.todayString(now);
    const startOfSlot = new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate(),
        now.getUTCHours(),
      ),
    );
    const slot = hourlySlot({
      capAmount: budget,
      spendToday: row.spendToday,
      slotSpend: await PublicCapRepository.hourSpend(now),
      now,
      settings: row.pacing,
    });
    const rule = row.pacing.rule ?? "plan";
    const today = dayPlan(budget, row.spendToday, now);
    const stage = rule === "plan" ? planStage(today) : slot.stage;
    const newPeople =
      rule === "plan" ? await newPeopleAnswers(db, now) : undefined;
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
      .where(
        and(
          notLike(publicCapEvents.kind, `${FUNNEL_EVENT_PREFIX}%`),
          notInArray(publicCapEvents.kind, [...GUARANTEED_EVENT_KINDS]),
        ),
      )
      .orderBy(desc(publicCapEvents.createdAt))
      .limit(15);
    const stageEntry =
      rule === "hours"
        ? STAGE_EVENT_KINDS.find(([entry]) => entry === stage)?.[1]
        : undefined;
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
      stage,
      rule,
      plan: newPeople
        ? {
            roomPercent: Math.round(today.room * 100),
            newPeopleHourSpend: newPeople.reduce(
              (sum, answer) => sum + answer.cost,
              0,
            ),
            newPeopleHourLimit: today.newPeopleHour,
          }
        : null,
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
      freeUse: {
        buyers,
        total: row.spendToday + buyers,
        ceiling: freeUseCeiling(row.capAmount),
        poolToday: budget,
      },
      remainingToday: remaining,
      percentUsed,
      lastResetAt: row.lastResetAt,
      capExceeded: row.spendToday >= budget,
    });
  }

  /**
   * The shared pool as visitors see it, from settled spend. Read-only: a stale
   * row from yesterday reads as zero spend today without resetting it here.
   */
  static async readPool(now: Date = new Date()): Promise<{
    stage: FreeTierStage;
    openedAt: Date;
    opensAt: Date;
    tierDailyLimits: Record<FreeTierLimitTier, number>;
  }> {
    const [row] = await db
      .select({
        capAmount: publicFreeTierDailyCap.capAmount,
        spendToday: publicFreeTierDailyCap.spendToday,
        lastResetAt: publicFreeTierDailyCap.lastResetAt,
        pacing: publicFreeTierDailyCap.pacing,
      })
      .from(publicFreeTierDailyCap)
      .limit(1);
    const capAmount = peopleBudget(
      row?.capAmount ?? DEFAULT_CAP_AMOUNT,
      await readBuyersSpend(db, now),
    );
    const settings = row?.pacing ?? DEFAULT_PACING;
    const spendToday =
      row && row.lastResetAt >= PublicCapRepository.startOfToday(now)
        ? row.spendToday
        : 0;
    if (settings.rule !== "hours") {
      return {
        stage: planStage(dayPlan(capAmount, spendToday, now)),
        openedAt: PublicCapRepository.startOfToday(now),
        opensAt: PublicCapRepository.nextReset(now),
        tierDailyLimits: tierDailyLimits(settings),
      };
    }
    const slot = hourlySlot({
      capAmount,
      spendToday,
      slotSpend: await PublicCapRepository.hourSpend(now),
      now,
      settings,
    });
    return {
      stage: slot.stage,
      openedAt: slotStartOf(now),
      opensAt: slot.nextSlotAt,
      tierDailyLimits: slot.tierDailyLimits,
    };
  }

  private static async hourSpend(now: Date): Promise<number> {
    const [row] = await db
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
    return row?.spend ?? 0;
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
          rule: patch.rule ?? row.pacing.rule,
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
   * What a buyer used counts beside the shared pool (plan.ts peopleBudget).
   * Also tracks per-lead / per-IP spend and logs 80% / 100% pool crossings.
   * Non-fatal: failures are logged and never fail the credit deduction.
   */
  static async incrementSpend(
    amount: number,
    logger: EndpointLogger,
    who?: { userId?: string; leadId?: string; ipAddress?: string },
  ): Promise<void> {
    try {
      const now = new Date();
      if (who?.userId && (await hasPurchased(who.userId))) {
        await PublicCapRepository.addSpend(
          amount,
          now,
          who,
          BUYERS_SPENDER_KIND,
        );
        return;
      }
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

      const slotSpendAfter = await PublicCapRepository.addSpend(
        amount,
        now,
        who,
        HOUR_SPENDER_KIND,
      );
      const budget = peopleBudget(
        row.capAmount,
        await readBuyersSpend(db, now),
      );

      const beforeMicro = PublicCapRepository.toMicrocredits(
        row.spendToday - amount,
      );
      const afterMicro = PublicCapRepository.toMicrocredits(row.spendToday);
      const capMicro = PublicCapRepository.toMicrocredits(budget);
      const zeroMicro = BigInt(0);
      const hundred = BigInt(100);
      // Hourly slot stage entries (once per slot: before < stage <= after).
      const slotAfter = hourlySlot({
        capAmount: budget,
        spendToday: row.spendToday,
        slotSpend: slotSpendAfter,
        now,
        settings: row.pacing,
      });
      const slotBefore = hourlySlot({
        capAmount: budget,
        spendToday: row.spendToday - amount,
        slotSpend: slotSpendAfter - amount,
        now,
        settings: row.pacing,
      });
      const byHours = row.pacing.rule === "hours";
      if (byHours && slotAfter.stage !== "exhausted") {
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
                capAmount: budget,
                slot: slotAfter,
                occurredAt: now,
              },
              logger,
            );
          }
        }
      }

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
                capAmount: budget,
              },
              logger,
            );
          }
        }
      }

      // The last credits never cover a request, so spend may stay just under
      // the cap: the pool counts as used up once the leftover is negligible.
      const usedUp =
        poolExhausted(budget, row.spendToday, row.pacing.exhaustedPercent) &&
        !poolExhausted(
          budget,
          row.spendToday - amount,
          row.pacing.exhaustedPercent,
        );
      if (
        usedUp ||
        (byHours &&
          row.alerts.hourlyAlertEnabled &&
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
   * Adds to the person's own counters and to this UTC hour of the pool or of
   * the buyers. The day is part of the key, so midnight needs no reset.
   * Returns what the hour has spent now.
   */
  private static async addSpend(
    amount: number,
    now: Date,
    who: { leadId?: string; ipAddress?: string } | undefined,
    hourKind: typeof HOUR_SPENDER_KIND | typeof BUYERS_SPENDER_KIND,
  ): Promise<number> {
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
    keys.push({ kind: hourKind, key: hourKey(now) });
    let hourSpend = amount;
    for (const { kind, key } of keys) {
      const [spender] = await db
        .insert(publicCapSpenders)
        .values({ day, kind, key, spend: amount })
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
      if (kind === hourKind && spender) {
        hourSpend = spender.spend;
      }
    }
    return hourSpend;
  }

  /**
   * Pre-generation gate for free-tier pools. Fails CLOSED on any error.
   * One value in the settings (pacing.rule) picks who is served: by the plan of
   * the day (gate/plan-rule.ts) or by the hour (gate/hour-rule.ts).
   *
   * With `reservation`, the check and a reservation of `expectedCost` happen
   * atomically under one advisory lock, counting every live reservation: N
   * parallel requests from one pool / lead / IP can no longer all pass against
   * the same remaining allowance. The pool's next model-usage deduction
   * releases it (settleSpend); an unbilled request's reservation expires.
   *
   * The rule is asked once per reply (FreePoolReply): what has started is
   * finished with its tools, past the day's money and the person's daily limit.
   * Only the person's own credits end it; the next message is a new question.
   */
  static async gate(
    params: PublicCapGateParams,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PublicCapAllowance>> {
    const { t } = scopedTranslation.scopedT(locale);
    const { leadId, ipAddress, expectedCost, model, reservation, actor } =
      params;
    const ipHash = ipAddress
      ? PublicCapRepository.hashIp(ipAddress)
      : undefined;
    const reply = currentFreePoolReply();
    const running = reply?.admitted === true;
    try {
      const buyer = actor?.userId ? await hasPurchased(actor.userId) : false;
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
          return null;
        }

        const situation = await readSituation(
          tx,
          row,
          { ...params, ipHash, buyer },
          now,
        );
        // Less than the wallet holds: running answers hold a part of it.
        const { walletLeft = Infinity } = situation;
        const decision = running
          ? finishReply(situation)
          : row.pacing.rule === "hours"
            ? await decideByHours(situation)
            : await decideByPlan(situation);
        if (decision.refused) {
          return decision;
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
            isBuyer: buyer,
            expiresAt: new Date(now.getTime() + RESERVATION_TTL_MS),
          });
        }

        // Counted here, under the lock, so a wave on two servers shares one brake.
        if (
          decision.guaranteed &&
          reservation &&
          (!reservation.exact || expectedCost >= ANSWER_MIN_CREDITS)
        ) {
          await tx.insert(publicCapEvents).values({
            kind: decision.guaranteed,
            leadId: leadId ?? null,
            ipHash: ipHash ?? null,
            model,
            cost: expectedCost,
            spendToday: situation.spendToday,
            capAmount: situation.budget,
            createdAt: now,
          });
        }

        return { refused: undefined, reservationId, remaining: walletLeft };
      });

      if (!outcome) {
        return fail({
          message: t("repository.capUnavailable"),
          errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        });
      }
      if (outcome.refused) {
        const { scope, left, tierLimit, paced, resetsAt, event } =
          outcome.refused;
        await PublicCapRepository.recordEvent(event, logger);
        const poolEmpty =
          event.kind === "global-cap" || event.kind === "single-request";
        if (poolEmpty) {
          // The last credits can never serve a request, so spend alone never
          // reaches the cap: this refusal is the 100% signal. The once-per-UTC-day
          // claim in the alert repository keeps it to one mail.
          const { t: alertT } = alertScopedTranslation.scopedT(defaultLocale);
          await PublicCapAlertRepository.check(logger, alertT, new Date(), {
            poolRefusing: true,
          });
        }
        const taper = event.kind === "taper";
        const allowance: AllowanceRefusal = {
          scope,
          // Model selection compares prices against this value. Preserve
          // six decimal places of stored credits and the taper's 1% share.
          remaining: Number(left.toFixed(8)),
          ...(event.kind === "single-request" ||
          taper ||
          ((scope === "caller" || scope === "highDemand") && left > 0)
            ? { requestedCredits: expectedCost }
            : {}),
          ...(taper ? { taper: true } : {}),
          ...(paced ? { paced: true } : {}),
          ...(poolEmpty ? { poolExhausted: true } : {}),
          ...(tierLimit
            ? {
                dailyLimit: tierLimit.limit,
                nextDailyLimit: tierLimit.next,
                freeTier: tierLimit.tier,
              }
            : {}),
          resetsAt: (resetsAt ?? PublicCapRepository.nextReset()).toISOString(),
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
        scope: "inFlight",
        remaining: 0,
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
      userId?: string;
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
