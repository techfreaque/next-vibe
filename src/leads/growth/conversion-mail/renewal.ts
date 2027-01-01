/**
 * The ops mails of a renewal. A charge: once per payment; only the live renewal
 * road marks a payment row as due (PaymentRenewalRepository, the Whop attempt
 * settlement), so rows recorded earlier or rebuilt by a backfill never send.
 * A refusal: one mail at the first, one when the run is lost or paid after all;
 * only a first refusal stores the run, so older ones never send.
 */

import "server-only";

import { and, desc, eq, gte, isNotNull, or, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import { paymentTransactions } from "@/payment/db";
import {
  CheckoutMode,
  PaymentProvider,
  type PaymentProviderValue,
  PaymentStatus,
} from "@/payment/enum";
import { scopedTranslation as paymentScopedTranslation } from "@/payment/i18n";
import { decimalToMinor } from "@/payment/money";
import { type Subscription, subscriptions } from "@/subscription/db";
import { SubscriptionStatus } from "@/subscription/enum";
import { scopedTranslation as subscriptionScopedTranslation } from "@/subscription/i18n";

import type { ConversionMailInput } from "./context";
import { ConversionKind } from "./conversion.email";
import { OPS_MAIL_DUE, OPS_MAIL_KEY, type RefusedRenewal } from "./due";
import { sendConversionAdminMail } from "./send";

/** Plan, amount and provider, as every mail about a renewal names them. */
async function sendPlanMail(
  plan: Pick<Subscription, "planId" | "billingInterval"> | undefined,
  mail: Omit<ConversionMailInput, "offer" | "provider">,
  provider: typeof PaymentProviderValue,
  logger: EndpointLogger,
): Promise<void> {
  const locale = getInternalMailLocale();
  const { t } = subscriptionScopedTranslation.scopedT(locale);
  await sendConversionAdminMail(
    {
      ...mail,
      offer: plan
        ? `${t(plan.planId)} (${t(plan.billingInterval).toLowerCase()})`
        : undefined,
      provider: paymentScopedTranslation.scopedT(locale).t(provider),
    },
    logger,
  );
}

/** Ends a stored run. False when another road ended it first. */
async function closeRefusedRun(
  subscriptionRowId: string,
  run: RefusedRenewal,
): Promise<boolean> {
  const closed = await db
    .update(subscriptions)
    .set({ refusedRenewal: null })
    .where(
      and(
        eq(subscriptions.id, subscriptionRowId),
        sql`${subscriptions.refusedRenewal}->>'refusedAt' = ${run.refusedAt}`,
      ),
    )
    .returning({ id: subscriptions.id });
  return closed.length > 0;
}

/**
 * The first refusal of a renewal. The caller saw a plan with no failed charge
 * yet; further attempts of the same run find it stored and stay silent.
 */
export async function sendRefusedRenewalAdminMail(
  plan: Subscription,
  refused: Omit<RefusedRenewal, "refusedAt">,
  logger: EndpointLogger,
): Promise<void> {
  const now = new Date();
  // Stripe's failure event names no amount: the last charge of this plan does.
  let { amountMinor, currency } = refused;
  if (plan.userId && !amountMinor) {
    const [last] = await db
      .select()
      .from(paymentTransactions)
      .where(
        and(
          eq(paymentTransactions.userId, plan.userId),
          eq(paymentTransactions.status, PaymentStatus.SUCCEEDED),
          eq(paymentTransactions.mode, CheckoutMode.SUBSCRIPTION),
        ),
      )
      .orderBy(desc(paymentTransactions.createdAt))
      .limit(1);
    amountMinor = (last && decimalToMinor(last.amount)) ?? null;
    currency = last?.currency ?? null;
  }
  const run: RefusedRenewal = {
    ...refused,
    amountMinor,
    currency,
    refusedAt: now.toISOString(),
  };
  const [claimed] = await db
    .update(subscriptions)
    .set({ refusedRenewal: run })
    .where(
      and(
        eq(subscriptions.id, plan.id),
        eq(subscriptions.status, SubscriptionStatus.PAST_DUE),
        sql`coalesce((${subscriptions.refusedRenewal}->>'graceEndsAt')::timestamptz < ${now.toISOString()}::timestamptz, true)`,
      ),
    )
    .returning({ id: subscriptions.id });
  if (!claimed || !plan.userId) {
    return;
  }
  await sendPlanMail(
    plan,
    {
      kind: ConversionKind.SUBSCRIPTION_REFUSED,
      userId: plan.userId,
      amountMinor: run.amountMinor ?? undefined,
      currency: run.currency ?? undefined,
      refusal: run,
    },
    plan.provider,
    logger,
  );
}

/**
 * Refused renewals nobody paid: their grace time is over or the plan ended
 * before it. Runs hourly, since a plan can end without any event reaching us.
 */
export async function sendLostRenewalAdminMails(
  logger: EndpointLogger,
  now: Date,
  /** Only this account's plans; every account when unset. */
  onlyUserId?: string,
): Promise<void> {
  const open = await db
    .select()
    .from(subscriptions)
    .where(
      and(
        isNotNull(subscriptions.refusedRenewal),
        or(
          eq(subscriptions.status, SubscriptionStatus.CANCELED),
          sql`(${subscriptions.refusedRenewal}->>'graceEndsAt')::timestamptz < ${now.toISOString()}::timestamptz`,
        ),
        onlyUserId ? eq(subscriptions.userId, onlyUserId) : undefined,
      ),
    );
  for (const plan of open) {
    const run = plan.refusedRenewal;
    // A plan the provider calls live again may still be paid.
    if (
      !run ||
      !plan.userId ||
      plan.status === SubscriptionStatus.ACTIVE ||
      plan.status === SubscriptionStatus.TRIALING
    ) {
      continue;
    }
    const [paid] = await db
      .select({ id: paymentTransactions.id })
      .from(paymentTransactions)
      .where(
        and(
          eq(paymentTransactions.userId, plan.userId),
          eq(paymentTransactions.status, PaymentStatus.SUCCEEDED),
          eq(paymentTransactions.mode, CheckoutMode.SUBSCRIPTION),
          gte(paymentTransactions.updatedAt, new Date(run.refusedAt)),
        ),
      )
      .limit(1);
    // Paid, or a new checkout took the plan over: that payment had its mail.
    if (
      !(await closeRefusedRun(plan.id, run)) ||
      paid ||
      plan.providerSubscriptionId !== run.subscriptionId
    ) {
      continue;
    }
    await sendPlanMail(
      plan,
      {
        kind: ConversionKind.SUBSCRIPTION_LOST,
        userId: plan.userId,
        amountMinor: run.amountMinor ?? undefined,
        currency: run.currency ?? undefined,
        refusal: run,
      },
      plan.provider,
      logger,
    );
  }
}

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
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, payment.userId))
    .limit(1);
  // A prorated charge belongs to a plan change, not to a new period.
  const prorated = billingReason === "subscription_update";
  const run = prorated ? null : plan?.refusedRenewal;
  const recovered =
    plan && run && (await closeRefusedRun(plan.id, run)) ? run : undefined;
  await sendPlanMail(
    plan,
    {
      kind: prorated
        ? ConversionKind.SUBSCRIPTION_CHANGE
        : recovered
          ? ConversionKind.SUBSCRIPTION_RECOVERED
          : ConversionKind.SUBSCRIPTION_RENEWAL,
      userId: payment.userId,
      amountMinor: decimalToMinor(payment.amount),
      currency: payment.currency,
      providerSessionId: payment.providerSessionId,
      paymentTransactionId: payment.id,
      whopPaymentId:
        payment.provider === PaymentProvider.WHOP
          ? (payment.providerPaymentIntentId ?? undefined)
          : undefined,
      refusal: recovered,
    },
    payment.provider,
    logger,
  );
}
