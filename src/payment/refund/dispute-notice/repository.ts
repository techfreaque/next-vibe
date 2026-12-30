/**
 * Payment dispute notice.
 * Server-only.
 *
 * When a card issuer disputes or flags a payment and the money goes back
 * (Whop auto-refund on an issuer alert, Stripe or Whop dispute), the credits
 * are already revoked by the clawback. This ends the plan the payment paid for
 * right away (not at period end) and tells the customer once, in their own
 * locale, from the system sender.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import { coreClientEnv as envClient } from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { publicLink } from "next-vibe/core/i18n/core/public-link";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { accountCorrespondenceLocale } from "@/contact/tickets/requester-locale";
import { configScopedTranslation } from "@/env/i18n";
import { type Subscription, subscriptions } from "@/subscription/db";
import { SubscriptionStatus } from "@/subscription/enum";

import { createTrackingContext } from "../../../messenger/providers/email/smtp-client/components/tracking_context.email";
import { EmailSendingRepository } from "../../../messenger/providers/email/smtp-client/email-sending/repository";
import { paymentTransactions } from "../../db";
import { CheckoutMode, type PaymentProviderValue } from "../../enum";
import { disputeNoticeEmailTemplate, type DisputeNoticeProps } from "./email";

export interface DisputeNoticeTarget {
  userId: string;
  /** Local payment row; null for renewals tied only to a credit grant. */
  transactionId: string | null;
  provider: typeof PaymentProviderValue;
  /**
   * The provider refunded on its own after the card issuer's dispute alert
   * (Whop), instead of a dispute being opened.
   */
  issuerAlertRefund: boolean;
}

export class PaymentDisputeNoticeRepository {
  /**
   * End the plan now and mail the customer. Call once per reversed payment
   * (the clawback reports revoked credits only on the first reversal).
   * Never throws; failures are logged.
   */
  static async handle(
    target: DisputeNoticeTarget,
    logger: EndpointLogger,
  ): Promise<{ planEnded: boolean; mailed: boolean }> {
    const planEnded = await PaymentDisputeNoticeRepository.endPlanNow(
      target,
      logger,
    );
    const mailed = await PaymentDisputeNoticeRepository.sendNotice(
      target.userId,
      planEnded,
      logger,
    );
    return { planEnded, mailed };
  }

  /**
   * A disputed plan payment ends the plan at once: canceled at the provider
   * (no further charges) and locally with the period cut to now, so no later
   * webhook moves the end back to the paid period's end. Packs keep the plan.
   */
  static async endPlanNow(
    target: DisputeNoticeTarget,
    logger: EndpointLogger,
    now: Date = new Date(),
  ): Promise<boolean> {
    try {
      if (target.transactionId) {
        const [transaction] = await db
          .select({ mode: paymentTransactions.mode })
          .from(paymentTransactions)
          .where(eq(paymentTransactions.id, target.transactionId));
        if (transaction?.mode === CheckoutMode.PAYMENT) {
          return false;
        }
      }
      const [subscription] = await db
        .select()
        .from(subscriptions)
        .where(
          and(
            eq(subscriptions.userId, target.userId),
            eq(subscriptions.provider, target.provider),
          ),
        )
        .limit(1);
      if (!subscription) {
        return false;
      }
      if (
        subscription.status === SubscriptionStatus.CANCELED &&
        subscription.endedAt &&
        subscription.endedAt <= now
      ) {
        await PaymentDisputeNoticeRepository.recordDisputeCancellation(
          subscription,
          target,
          logger,
        );
        return true;
      }
      if (
        subscription.status !== SubscriptionStatus.CANCELED &&
        subscription.providerSubscriptionId
      ) {
        const { getPaymentProvider } = await import("../../providers");
        const canceled = await getPaymentProvider(
          subscription.provider,
        ).cancelSubscription(
          subscription.providerSubscriptionId,
          logger,
          defaultLocale,
          false,
          { note: "payment disputed by the card issuer" },
        );
        if (!canceled.success) {
          logger.error(
            "Disputed plan could not be canceled at the provider: tried again every hour",
            {
              subscriptionId: subscription.id,
              provider: subscription.provider,
              error: canceled.message,
            },
          );
        }
      }
      await db
        .update(subscriptions)
        .set({
          status: SubscriptionStatus.CANCELED,
          cancelAtPeriodEnd: false,
          cancelAt: null,
          canceledAt: subscription.canceledAt ?? now,
          currentPeriodEnd: now,
          endedAt: now,
          updatedAt: now,
        })
        .where(eq(subscriptions.id, subscription.id));
      await PaymentDisputeNoticeRepository.recordDisputeCancellation(
        subscription,
        target,
        logger,
      );
      logger.info("Disputed plan ended now", {
        subscriptionId: subscription.id,
        userId: target.userId,
      });
      return true;
    } catch (error) {
      logger.error("Disputed plan could not be ended", {
        userId: target.userId,
        error: parseError(error),
      });
      return false;
    }
  }

  /**
   * Store the dispute as the cancellation trigger and alert ops. The
   * provider's own cancel webhook often arrives first (Whop cancels the
   * membership before it reports the refund) and already sent a churn alert
   * without a reason: that claim is released, so a corrected alert naming
   * the dispute goes out.
   */
  static async recordDisputeCancellation(
    subscription: Pick<
      Subscription,
      "id" | "cancellationAlertedAt" | "cancellationTrigger"
    >,
    target: DisputeNoticeTarget,
    logger: EndpointLogger,
  ): Promise<void> {
    const { isDisputeTrigger, recordProviderCancellation } =
      await import("@/subscription/cancellation");
    if (
      subscription.cancellationAlertedAt &&
      !isDisputeTrigger(subscription.cancellationTrigger)
    ) {
      await db
        .update(subscriptions)
        .set({ cancellationAlertedAt: null })
        .where(eq(subscriptions.id, subscription.id));
    }
    await recordProviderCancellation(
      subscription.id,
      {
        reason: target.issuerAlertRefund
          ? "issuer_alert_refund"
          : "payment_disputed",
      },
      logger,
    );
  }

  /** Props for one notice in the recipient's locale. */
  static buildProps(
    privateName: string,
    planEnded: boolean,
    locale: CountryLanguage,
    appUrl: string,
  ): DisputeNoticeProps {
    return {
      privateName,
      planEnded,
      plansUrl: publicLink("/subscription", { origin: appUrl, reader: locale }),
    };
  }

  static async sendNotice(
    userId: string,
    planEnded: boolean,
    logger: EndpointLogger,
  ): Promise<boolean> {
    try {
      const [user] = await db
        .select({
          email: users.email,
          privateName: users.privateName,
          locale: users.locale,
        })
        .from(users)
        .where(eq(users.id, userId));
      if (!user?.email) {
        return false;
      }
      const locale = await accountCorrespondenceLocale(
        userId,
        user.locale,
        logger,
      );
      const props = PaymentDisputeNoticeRepository.buildProps(
        user.privateName,
        planEnded,
        locale,
        envClient.NEXT_PUBLIC_APP_URL,
      );
      const { t } =
        disputeNoticeEmailTemplate.scopedTranslation.scopedT(locale);
      const appName = configScopedTranslation.scopedT(locale).t("appName");
      const result = await EmailSendingRepository.sendEmail(
        {
          jsx: disputeNoticeEmailTemplate.component({
            props,
            t,
            locale,
            recipientEmail: user.email,
            tracking: createTrackingContext(locale, undefined, userId),
          }),
          subject: t("email.subject", { appName }),
          templateId: disputeNoticeEmailTemplate.meta.id,
          toEmail: user.email,
          toName: user.privateName,
          locale,
        },
        logger,
        locale,
      );
      if (!result.success) {
        logger.error("Payment dispute notice could not be sent", {
          userId,
          error: result.message,
        });
        return false;
      }
      return true;
    } catch (error) {
      logger.error("Payment dispute notice could not be sent", {
        userId,
        error: parseError(error),
      });
      return false;
    }
  }
}
