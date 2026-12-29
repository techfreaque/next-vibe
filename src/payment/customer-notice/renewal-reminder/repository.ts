/**
 * Renewal reminder run: mails every Whop subscriber whose plan renews within
 * RENEWAL_REMINDER_DAYS (and not sooner than RENEWAL_REMINDER_MIN_DAYS), once
 * per billing period. Replaces Whop's own renewal reminder, which is switched
 * off since we send the billing mails ourselves (86d0e7593e). Buyers who
 * fear a surprise rebill otherwise turn renewal off right after paying
 * (scratchpad/claude/instant-cancel-1219.md).
 *
 * Claim: the subscriber's latest paid Whop subscription payment carries
 * `renewalReminderFor` = the period end it was sent for, written BEFORE the
 * send and released when the send fails. A new period end means a new claim,
 * so a missed run, a retry or a second node never mails twice.
 */

import "server-only";

import {
  and,
  desc,
  eq,
  gt,
  inArray,
  isNotNull,
  isNull,
  lte,
  ne,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { subscriptions } from "@/subscription/db";
import { SubscriptionStatus } from "@/subscription/enum";
import { isOneTimePlan, ONE_TIME_INTERVAL } from "@/subscription/one-time-plan";

import { paymentTransactions } from "../../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../../enum";
import { CustomerNoticeRepository } from "../repository";
import { RENEWAL_REMINDER_DAYS, RENEWAL_REMINDER_MIN_DAYS } from "./constants";
import type {
  RenewalReminderRunRequest,
  RenewalReminderRunResponse,
} from "./definition";
import { scopedTranslation } from "./i18n";

const DAY_MS = 24 * 60 * 60 * 1000;
const CLAIM_KEY = "renewalReminderFor";
const CLAIMED_AT_KEY = "renewalReminderAt";

type Outcome = RenewalReminderRunResponse["steps"][number]["outcome"];

interface DueSubscription {
  id: string;
  userId: string;
  planId: (typeof subscriptions.$inferSelect)["planId"];
  provider: (typeof subscriptions.$inferSelect)["provider"];
  providerSubscriptionId: string | null;
  interval: string;
  currentPeriodEnd: Date;
}

export class RenewalReminderRepository {
  static async run(
    data: RenewalReminderRunRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
    now: Date = new Date(),
  ): Promise<ResponseType<RenewalReminderRunResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const due = await RenewalReminderRepository.findDue(
        now,
        data.endingPlans,
      );
      const steps: RenewalReminderRunResponse["steps"] = [];
      let sent = 0;
      for (const subscription of due) {
        const outcome = data.dryRun
          ? "due"
          : await RenewalReminderRepository.remind(subscription, logger);
        if (outcome === "sent") {
          sent += 1;
        }
        steps.push({
          subscriptionId: subscription.id,
          renewsAt: subscription.currentPeriodEnd.toISOString(),
          outcome,
        });
      }
      logger.info("Renewal reminder run finished", {
        due: due.length,
        sent,
        dryRun: data.dryRun,
      });
      return success({ due: due.length, sent, steps });
    } catch (error) {
      logger.error("Renewal reminder run failed", {
        error: parseError(error),
      });
      return fail({
        message: t("run.errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Active Whop plans whose period ends inside the window: the renewing ones,
   * and on request those paid once (they end, so they get another mail).
   */
  static async findDue(
    now: Date,
    endingPlans = false,
  ): Promise<DueSubscription[]> {
    const rows = await db
      .select({
        id: subscriptions.id,
        userId: subscriptions.userId,
        planId: subscriptions.planId,
        provider: subscriptions.provider,
        providerSubscriptionId: subscriptions.providerSubscriptionId,
        interval: subscriptions.interval,
        currentPeriodEnd: subscriptions.currentPeriodEnd,
      })
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.provider, PaymentProvider.WHOP),
          inArray(subscriptions.status, [
            SubscriptionStatus.ACTIVE,
            SubscriptionStatus.TRIALING,
          ]),
          eq(subscriptions.cancelAtPeriodEnd, false),
          endingPlans
            ? undefined
            : ne(subscriptions.interval, ONE_TIME_INTERVAL),
          isNull(subscriptions.cancelAt),
          isNotNull(subscriptions.providerSubscriptionId),
          isNotNull(subscriptions.userId),
          gt(
            subscriptions.currentPeriodEnd,
            new Date(now.getTime() + RENEWAL_REMINDER_MIN_DAYS * DAY_MS),
          ),
          lte(
            subscriptions.currentPeriodEnd,
            new Date(now.getTime() + RENEWAL_REMINDER_DAYS * DAY_MS),
          ),
        ),
      );
    const due: DueSubscription[] = [];
    for (const row of rows) {
      if (row.userId && row.currentPeriodEnd) {
        due.push({
          ...row,
          userId: row.userId,
          currentPeriodEnd: row.currentPeriodEnd,
        });
      }
    }
    return due;
  }

  /** Claim this period on the latest paid payment, send, release on failure. */
  static async remind(
    subscription: DueSubscription,
    logger: EndpointLogger,
  ): Promise<Outcome> {
    const periodEnd = subscription.currentPeriodEnd.toISOString();
    const planned =
      !isOneTimePlan(subscription) && subscription.providerSubscriptionId
        ? await (
            await import("@/subscription/planned-change")
          ).readWhopPlannedChange(
            subscription.providerSubscriptionId,
            subscription.userId,
          )
        : null;
    if (planned && !planned.ok) {
      logger.error("Could not verify the plan for the upcoming Whop renewal", {
        subscriptionId: subscription.id,
        status: planned.status,
      });
      return "failed";
    }
    const charge =
      planned && !planned.data && subscription.providerSubscriptionId
        ? await (
            await import("@/subscription/renewal-charge")
          ).readWhopRenewalCharge({
            userId: subscription.userId,
            membershipId: subscription.providerSubscriptionId,
            periodEnd: subscription.currentPeriodEnd,
            askProvider: true,
            logger,
          })
        : null;
    const [anchor] = await db
      .select({ id: paymentTransactions.id })
      .from(paymentTransactions)
      .where(
        and(
          eq(paymentTransactions.userId, subscription.userId),
          eq(paymentTransactions.provider, PaymentProvider.WHOP),
          eq(paymentTransactions.mode, CheckoutMode.SUBSCRIPTION),
          eq(paymentTransactions.status, PaymentStatus.SUCCEEDED),
        ),
      )
      .orderBy(desc(paymentTransactions.createdAt))
      .limit(1);
    if (!anchor) {
      // An active Whop plan always has a paid payment; without one there is
      // nothing to claim on, so say which plan is missing it.
      logger.warn("Renewal reminder skipped: no paid Whop payment for plan", {
        subscriptionId: subscription.id,
        userId: subscription.userId,
      });
      return "noPayment";
    }
    const [claimed] = await db
      .update(paymentTransactions)
      .set({
        metadata: sql`coalesce(${paymentTransactions.metadata}, '{}'::jsonb) || jsonb_build_object(${CLAIM_KEY}::text, ${periodEnd}::text, ${CLAIMED_AT_KEY}::text, now())`,
      })
      .where(
        and(
          eq(paymentTransactions.id, anchor.id),
          sql`coalesce(${paymentTransactions.metadata}->>${CLAIM_KEY}, '') <> ${periodEnd}`,
        ),
      )
      .returning({ id: paymentTransactions.id });
    if (!claimed) {
      return "alreadySent";
    }
    const sent = isOneTimePlan(subscription)
      ? await CustomerNoticeRepository.sendPlanEndsSoon(
          subscription,
          subscription.currentPeriodEnd,
          logger,
        )
      : await CustomerNoticeRepository.sendRenewalReminder(
          subscription,
          subscription.currentPeriodEnd,
          logger,
          planned?.data ?? undefined,
          charge,
        );
    if (!sent) {
      await db
        .update(paymentTransactions)
        .set({
          metadata: sql`${paymentTransactions.metadata} - ${CLAIM_KEY}::text - ${CLAIMED_AT_KEY}::text`,
        })
        .where(
          and(
            eq(paymentTransactions.id, anchor.id),
            sql`${paymentTransactions.metadata}->>${CLAIM_KEY} = ${periodEnd}`,
          ),
        );
      return "failed";
    }
    return "sent";
  }
}
