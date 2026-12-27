/**
 * A second concurrent Whop membership for one account.
 *
 * Whop checkout links are reusable and every buyer gets a fresh Whop
 * account, so one checkout (or two open checkouts) can start two paid
 * memberships for the same user. 2026-12-06: one Plus checkout took 8 card
 * attempts in 30 s, two of them paid, and the second membership replaced the
 * first on the user's plan row, leaving the first one untracked.
 *
 * Policy (applied by SubscriptionRepository / PaymentRepository):
 * - The plan row keeps the first membership. The extra one is recorded on its
 *   own payment row (metadata.subscriptionId + duplicateOfSubscriptionId), so
 *   refunds, renewals and cancellations map to it.
 * - Money arrived, so its period is granted, keyed by the extra membership
 *   (renewal_<membership>_<periodEnd>): never twice for one payment.
 * - Its renewal is switched off at once (cancel at period end; the paid
 *   period stays). Refunding it stays a human decision.
 * - Ops get one mail (hi@ + thea@) per extra payment.
 */

import "server-only";

import { and, desc, eq, gte, isNotNull, sql } from "drizzle-orm";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { getInternalMailLocale } from "@/messenger/internal-mail-locale";

import { paymentTransactions } from "../payment/db";
import { PaymentProvider, PaymentStatus } from "../payment/enum";
import { scopedTranslation } from "../payment/i18n";
import { minorToDecimal } from "../payment/money";
import {
  CANCELLATION_ALERT_RECIPIENTS,
  cancellationAlertConfig,
} from "./cancellation";

/** Why a membership counts as a second one. */
export const DuplicateMembershipReason = {
  /** Same Whop checkout link paid more than once */
  SAME_CHECKOUT: "sameCheckout",
  /** Another checkout paid while the account already had a live plan */
  ACTIVE_PLAN: "activePlan",
  /** A membership no plan row tracks renewed (charged again) */
  UNTRACKED_RENEWAL: "untrackedRenewal",
} as const;
export type DuplicateMembershipReasonValue =
  (typeof DuplicateMembershipReason)[keyof typeof DuplicateMembershipReason];

export interface PaymentAnomalyAlert {
  subject: string;
  body: string;
  locale: CountryLanguage;
}

export function formatAnomalyAmount(
  amount: string,
  currency: string | null,
  locale: CountryLanguage,
): string {
  const intl = toIntlLocale(locale);
  const number = Number(amount);
  return currency && /^[a-z]{3}$/i.test(currency)
    ? new Intl.NumberFormat(intl, { style: "currency", currency }).format(
        number,
      )
    : new Intl.NumberFormat(intl).format(number);
}

/** Ops mail (production only, like churn alerts); always logged. */
export async function sendPaymentAnomalyAlert(
  alert: PaymentAnomalyAlert,
  logger: EndpointLogger,
): Promise<void> {
  logger.warn("Payment anomaly alert", { subject: alert.subject });
  if (!cancellationAlertConfig.mailEnabled()) {
    return;
  }
  try {
    const { EmailSendingRepository } =
      await import("@/messenger/providers/email/smtp-client/email-sending/repository");
    const { CampaignType } = await import("@/messenger/accounts/enum");
    const { CancellationAlertMail } = await import("./cancellation-alert-mail");
    for (const to of CANCELLATION_ALERT_RECIPIENTS) {
      const result = await EmailSendingRepository.sendEmail(
        {
          jsx: CancellationAlertMail(alert),
          subject: alert.subject,
          text: alert.body,
          toEmail: to,
          toName: to,
          locale: alert.locale,
          campaignType: CampaignType.SYSTEM,
          skipRateLimitCheck: true,
        },
        logger,
        alert.locale,
      );
      if (!result.success) {
        logger.error("Payment anomaly alert mail failed", {
          to,
          subject: alert.subject,
          error: result.message,
        });
      }
    }
  } catch (error) {
    logger.error("Payment anomaly alert failed", {
      error: parseError(error),
      subject: alert.subject,
    });
  }
}

const FAILED_CHECKOUT_WINDOW_HOURS = 72;

/** Recent failed checkouts on this account, used as a fraud signal. */
async function recentFailedCheckouts(userId: string): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.userId, userId),
        eq(paymentTransactions.status, PaymentStatus.FAILED),
        gte(
          paymentTransactions.createdAt,
          new Date(Date.now() - FAILED_CHECKOUT_WINDOW_HOURS * 60 * 60 * 1000),
        ),
      ),
    );
  return row?.count ?? 0;
}

/** Stop the extra membership from renewing; its paid period stays. */
async function stopDuplicateRenewal(
  membershipId: string,
  logger: EndpointLogger,
): Promise<boolean> {
  const { WhopProvider } = await import("../payment/providers/whop/repository");
  const result = await new WhopProvider().cancelSubscription(
    membershipId,
    logger,
    defaultLocale,
    true,
    { note: "Second membership for one unbottled.ai account" },
  );
  return result.success;
}

export interface DuplicateMembershipInput {
  userId: string;
  reason: DuplicateMembershipReasonValue;
  /** The membership the plan row tracks (null: none yet) */
  primarySubscriptionId: string | null;
  duplicateSubscriptionId: string;
  paymentId: string | null;
  checkoutSessionId: string | null;
  amountMinor: number | null;
  currency: string | null;
  creditsGranted: number;
}

/**
 * Record side of a second membership: switch its renewal off, mail ops.
 * Call once per extra payment (after its credits were newly granted).
 */
export async function handleDuplicateWhopMembership(
  input: DuplicateMembershipInput,
  logger: EndpointLogger,
): Promise<void> {
  try {
    const renewalStopped =
      input.reason === DuplicateMembershipReason.UNTRACKED_RENEWAL
        ? false
        : await stopDuplicateRenewal(input.duplicateSubscriptionId, logger);
    const failedCheckouts = await recentFailedCheckouts(input.userId);
    const locale = getInternalMailLocale();
    const { t } = scopedTranslation.scopedT(locale);
    const intl = toIntlLocale(locale);
    const number = new Intl.NumberFormat(intl);
    const amount =
      input.amountMinor === null
        ? t("anomalyMail.unknown")
        : formatAnomalyAmount(
            minorToDecimal(input.amountMinor),
            input.currency,
            locale,
          );
    const renewal =
      input.reason === DuplicateMembershipReason.UNTRACKED_RENEWAL
        ? t("anomalyMail.untracked")
        : t(renewalStopped ? "anomalyMail.stopped" : "anomalyMail.stopFailed");
    const body = [
      t(`anomalyMail.${input.reason}`),
      "",
      `${t("anomalyMail.account")}: ${input.userId}`,
      `${t("anomalyMail.primary")}: ${input.primarySubscriptionId ?? "-"}`,
      `${t("anomalyMail.extra")}: ${input.duplicateSubscriptionId}`,
      `${t("anomalyMail.payment")}: ${input.paymentId ?? "-"} (${amount})`,
      `${t("anomalyMail.checkout")}: ${input.checkoutSessionId ?? "-"}`,
      `${t("anomalyMail.credits")}: ${number.format(input.creditsGranted)}`,
      `${t("anomalyMail.renewal")}: ${renewal}`,
      `${t("anomalyMail.failed", { hours: number.format(FAILED_CHECKOUT_WINDOW_HOURS) })}: ${number.format(failedCheckouts)}`,
      ...(failedCheckouts >= 2 ? [t("anomalyMail.risk")] : []),
      "",
      t("anomalyMail.action"),
    ].join("\n");
    await sendPaymentAnomalyAlert(
      {
        subject: `[unbottled payments] ${t("anomalyMail.member", { amount })}`,
        body,
        locale,
      },
      logger,
    );
  } catch (error) {
    logger.error("Duplicate membership handling failed", {
      error: parseError(error),
      userId: input.userId,
      duplicateSubscriptionId: input.duplicateSubscriptionId,
    });
  }
}

export interface ExtraMembershipOwner {
  userId: string;
  planId: string | null;
}

/**
 * Owner of a Whop membership that no plan row tracks, from the payment rows
 * that carry it (first payment, second payment on a checkout, renewals).
 */
export async function extraWhopMembershipOwner(
  membershipId: string,
): Promise<ExtraMembershipOwner | null> {
  const [row] = await db
    .select({
      userId: paymentTransactions.userId,
      planId: sql<string | null>`${paymentTransactions.metadata}->>'planId'`,
    })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        isNotNull(paymentTransactions.userId),
        sql`${paymentTransactions.metadata}->>'subscriptionId' = ${membershipId}`,
      ),
    )
    .orderBy(
      sql`(${paymentTransactions.metadata}->>'planId') IS NULL`,
      desc(paymentTransactions.createdAt),
    )
    .limit(1);
  return row?.userId ? { userId: row.userId, planId: row.planId } : null;
}
