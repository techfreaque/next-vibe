/**
 * Free-tier funnel: which prompt a visitor sees and the events it produces.
 *
 * Personal prompts follow the visitor's own monthly free credits: once half
 * of them is used, the next free tier is offered (guest -> sign up, account ->
 * newsletter, newsletter -> Starter plan). The hourly slot stage moves that
 * prompt earlier for everyone it applies to (prompt stage and later) and the
 * limit stage names the daily limit the next tier raises. Paid pools and
 * accounts whose free credits are paused see nothing.
 */

import "server-only";

import { and, eq, gte, like } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { isModuleOn } from "next-vibe/core/installation-modules/store.server";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { v5 as uuidv5 } from "uuid";

import { isMicrosoftConsumerMail } from "@/user/public/signup/microsoft-mail";

import { FreeCreditsStatus } from "../../enum";
import { poolHasConfirmedNewsletter } from "../../free-allowance";
import { scopedTranslation as creditsScopedTranslation } from "../../i18n";
import { CreditRepository } from "../../repository";
import { publicCapEvents } from "../db";
import { type FreeTierLimitTier, nextTierLimit, stageRank } from "../pacing";
import { PublicCapRepository } from "../repository";
import { FUNNEL_EVENT_PREFIX, funnelEventKind } from "./constants";
import type {
  FreeTierFunnelGetResponseOutput,
  FreeTierFunnelPostRequestOutput,
  FreeTierFunnelPostResponseOutput,
} from "./definition";
import type { FreeTierFunnelT } from "./i18n";

/** Free credits below this are "nothing paid": float noise, never a purchase. */
const PAID_EPSILON = 0.01;

const PROMPT_OF_TIER = {
  guest: "signup",
  account: "newsletter",
  accountNewsletter: "plan",
} as const satisfies Record<
  FreeTierLimitTier,
  "signup" | "newsletter" | "plan"
>;

export class FreeTierFunnelRepository {
  static async getState(
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: FreeTierFunnelT,
  ): Promise<ResponseType<FreeTierFunnelGetResponseOutput>> {
    try {
      const slot = await PublicCapRepository.readSlot();
      const tier = await FreeTierFunnelRepository.tierOf(user);
      const { t: creditsT } = creditsScopedTranslation.scopedT(locale);
      const balance = await CreditRepository.getCreditBalanceForUser(
        user,
        locale,
        logger,
        creditsT,
      );
      if (!balance.success) {
        return balance;
      }
      const { free, total, freeStatus, monthlyFreeAllowance } = balance.data;
      if (monthlyFreeAllowance === undefined) {
        return fail({
          message: t("errors.server.description"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      const freeAllowance = monthlyFreeAllowance;
      const hasPaid = total - free > PAID_EPSILON;
      // Unverified or shared pools already have a prompt in the credits view.
      const freeActive =
        freeStatus === undefined || freeStatus === FreeCreditsStatus.ACTIVE;
      const halfUsed = free <= freeAllowance / 2;
      const promptReason =
        hasPaid || !freeActive
          ? null
          : slot.stage === "limited"
            ? ("limited" as const)
            : stageRank(slot.stage) >= stageRank("prompt")
              ? ("busy" as const)
              : halfUsed
                ? ("halfUsed" as const)
                : null;
      const next = nextTierLimit(tier, slot.tierDailyLimits);
      return success({
        stage: slot.stage,
        nextSlotAt: slot.nextSlotAt,
        tier,
        prompt: promptReason
          ? await FreeTierFunnelRepository.promptOf(tier)
          : null,
        promptReason,
        freeAllowance,
        freeLeft: Math.max(0, free),
        dailyLimit: slot.tierDailyLimits[tier],
        nextDailyLimit: next?.limit ?? null,
        notifyAvailable: await FreeTierFunnelRepository.notifyAvailable(user),
      });
    } catch (error) {
      logger.error("[FreeTierFunnel] failed to read state", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Record one funnel event. `notify` also books an email for the start of
   * the next hourly slot (signed-in accounts whose mail we can deliver).
   */
  static async record(
    data: FreeTierFunnelPostRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: FreeTierFunnelT,
  ): Promise<ResponseType<FreeTierFunnelPostResponseOutput>> {
    try {
      if (data.metric === "notify") {
        if (!(await FreeTierFunnelRepository.notifyAvailable(user))) {
          return fail({
            message: t("errors.notifyUnavailable"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        const slot = await PublicCapRepository.readSlot();
        const slotStart = new Date(slot.nextSlotAt.getTime() - 60 * 60 * 1000);
        const [pending] = await db
          .select({ id: publicCapEvents.id })
          .from(publicCapEvents)
          .where(
            and(
              eq(publicCapEvents.leadId, user.leadId),
              like(publicCapEvents.kind, `${FUNNEL_EVENT_PREFIX}notify:%`),
              gte(publicCapEvents.createdAt, slotStart),
            ),
          )
          .limit(1);
        if (!pending) {
          await FreeTierFunnelRepository.insert(
            funnelEventKind("notify", data.stage, data.prompt),
            user.leadId,
          );
        }
        logger.info("[FreeTierFunnel] notify requested for the next slot", {
          leadId: user.leadId,
          stage: data.stage,
          notifyAt: slot.nextSlotAt.toISOString(),
        });
        return success({ recorded: true, notifyAt: slot.nextSlotAt });
      }
      await FreeTierFunnelRepository.insert(
        funnelEventKind(data.metric, data.stage, data.prompt),
        user.leadId,
        data.clientEventId,
      );
      logger.debug("[FreeTierFunnel] event", {
        metric: data.metric,
        stage: data.stage,
        prompt: data.prompt,
      });
      return success({ recorded: true, notifyAt: null });
    } catch (error) {
      logger.error(
        "[FreeTierFunnel] failed to record event",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async insert(
    kind: string,
    leadId: string,
    clientEventId?: string,
  ): Promise<void> {
    // Namespace event IDs by visitor and event kind so they cannot collide
    // across visitors or across different events issued with the same ID.
    const id = clientEventId
      ? uuidv5(
          JSON.stringify([leadId, kind, clientEventId.toLowerCase()]),
          uuidv5.URL,
        )
      : undefined;
    await db
      .insert(publicCapEvents)
      .values({
        id,
        kind,
        leadId,
        cost: 0,
        spendToday: 0,
        capAmount: 0,
      })
      .onConflictDoNothing({ target: publicCapEvents.id });
  }

  /** Without a newsletter the plan is what comes after an account. */
  private static async promptOf(
    tier: FreeTierLimitTier,
  ): Promise<(typeof PROMPT_OF_TIER)[FreeTierLimitTier]> {
    const prompt = PROMPT_OF_TIER[tier];
    return prompt === "newsletter" && !(await isModuleOn("newsletter"))
      ? "plan"
      : prompt;
  }

  private static async tierOf(
    user: JwtPayloadType,
  ): Promise<FreeTierLimitTier> {
    if (user.isPublic) {
      return "guest";
    }
    const confirmed = await poolHasConfirmedNewsletter({
      userId: user.id,
      leadIds: [user.leadId],
    });
    return confirmed ? "accountNewsletter" : "account";
  }

  /**
   * Signed-in accounts get a "back now" mail, except Microsoft consumer
   * addresses while Microsoft blocks our mail IP: those see the countdown only.
   */
  private static async notifyAvailable(user: JwtPayloadType): Promise<boolean> {
    if (user.isPublic) {
      return false;
    }
    const [row] = await db
      .select({ email: users.email })
      .from(users)
      .where(eq(users.id, user.id))
      .limit(1);
    return Boolean(row?.email) && !isMicrosoftConsumerMail(row?.email ?? "");
  }
}
