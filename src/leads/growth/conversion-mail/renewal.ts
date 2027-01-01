/**
 * The ops mail of a renewal charge, once per payment. Only the live renewal
 * road marks a payment row as due (PaymentRenewalRepository, the Whop attempt
 * settlement), so rows recorded earlier or rebuilt by a backfill never send.
 */

import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import { paymentTransactions } from "@/payment/db";
import { PaymentProvider, PaymentStatus } from "@/payment/enum";
import { scopedTranslation as paymentScopedTranslation } from "@/payment/i18n";
import { decimalToMinor } from "@/payment/money";
import { subscriptions } from "@/subscription/db";
import { scopedTranslation as subscriptionScopedTranslation } from "@/subscription/i18n";

import { ConversionKind } from "./conversion.email";
import { OPS_MAIL_DUE, OPS_MAIL_KEY } from "./due";
import { sendConversionAdminMail } from "./send";

export async function sendRenewalAdminMail(
  paymentTransactionId: string,
  billingReason: string | undefined,
  logger: EndpointLogger,
): Promise<void> {
  // Concurrent provider events and redeliveries lose this claim.
  const [payment] = await db
    .update(paymentTransactions)
    .set({
      metadata: sql`${paymentTransactions.metadata} || jsonb_build_object(${OPS_MAIL_KEY}::text, 'sent')`,
    })
    .where(
      and(
        eq(paymentTransactions.id, paymentTransactionId),
        eq(paymentTransactions.status, PaymentStatus.SUCCEEDED),
        sql`${paymentTransactions.metadata}->>${OPS_MAIL_KEY} = ${OPS_MAIL_DUE}`,
      ),
    )
    .returning();
  if (!payment?.userId) {
    return;
  }
  const [plan] = await db
    .select({
      planId: subscriptions.planId,
      billingInterval: subscriptions.billingInterval,
    })
    .from(subscriptions)
    .where(eq(subscriptions.userId, payment.userId))
    .limit(1);
  const locale = getInternalMailLocale();
  const { t } = subscriptionScopedTranslation.scopedT(locale);
  await sendConversionAdminMail(
    {
      // A prorated charge belongs to a plan change, not to a new period.
      kind:
        billingReason === "subscription_update"
          ? ConversionKind.SUBSCRIPTION_CHANGE
          : ConversionKind.SUBSCRIPTION_RENEWAL,
      userId: payment.userId,
      offer: plan
        ? `${t(plan.planId)} (${t(plan.billingInterval).toLowerCase()})`
        : undefined,
      amountMinor: decimalToMinor(payment.amount),
      currency: payment.currency,
      provider: paymentScopedTranslation.scopedT(locale).t(payment.provider),
      providerSessionId: payment.providerSessionId,
      paymentTransactionId: payment.id,
      whopPaymentId:
        payment.provider === PaymentProvider.WHOP
          ? (payment.providerPaymentIntentId ?? undefined)
          : undefined,
    },
    logger,
  );
}
