import "server-only";

import { and, desc, eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { creditPacks, creditWallets } from "@/credits/db";
import { paymentTransactions } from "@/payment/db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "@/payment/enum";
import { decimalToMinor } from "@/payment/money";
import {
  getWhopAccountId,
  getWhopPlanChangeMembership,
  getWhopVariant,
  listWhopPayments,
  scheduleWhopMembershipVariant,
  type WhopMembership,
  whopMoneyToMinor,
  type WhopResult,
  type WhopVariant,
} from "@/payment/providers/whop/api";
import {
  ensureWhopVariant,
  whopVariantSpec,
} from "@/payment/providers/whop/catalog";
import { whopPaidRenewalEvent } from "@/payment/providers/whop/events";
import {
  getPlanForTierProduct,
  isSubscriptionTierProductId,
  productsRepository,
  type SubscriptionTierProductId,
} from "@/products/repository-client";

import { STRIPE_PAYMENT_GRACE_HOURS } from "./paused-stripe";
import {
  type PlannedChange,
  plannedChangeSchema,
} from "./planned-change-schema";
import { subscriptionRenewalSessionKey } from "./renewal-key";

const DAY_MS = 86_400_000;

function fixedRenewal(
  variant: WhopVariant,
): Omit<PlannedChange, "at" | "quoteKey"> | null {
  const product = variant.metadata?.ubProductId;
  const amountMinor = whopMoneyToMinor(variant.renewal_price);
  const currency = variant.currency?.toUpperCase();
  if (
    typeof product !== "string" ||
    !isSubscriptionTierProductId(product) ||
    variant.billing_type !== "renewal" ||
    variant.adaptive_pricing_enabled !== false ||
    variant.tax_type !== "inclusive" ||
    !amountMinor ||
    !currency ||
    !/^[A-Z]{3}$/u.test(currency)
  ) {
    return null;
  }
  return { plan: getPlanForTierProduct(product), currency, amountMinor };
}

function quote(
  membership: WhopMembership,
  variant: WhopVariant,
): PlannedChange | null {
  const price = fixedRenewal(variant);
  const atMs = Date.parse(membership.current_period_end ?? "");
  if (!price || !Number.isFinite(atMs)) {
    return null;
  }
  const at = new Date(atMs).toISOString();
  return {
    ...price,
    at,
    quoteKey: [
      membership.id,
      variant.id,
      at,
      price.currency,
      price.amountMinor,
    ].join(":"),
  };
}

function canSchedule(membership: WhopMembership): boolean {
  return (
    membership.status === "active" &&
    membership.cancel_at_period_end === false &&
    !membership.cancels_at &&
    membership.promo_code_id === null &&
    membership.collection_method !== "send_invoice"
  );
}

export async function readWhopPlannedChange(
  membershipId: string,
  userId: string,
): Promise<WhopResult<PlannedChange | null>> {
  const anchor = await findWhopPlanPayment(userId, membershipId);
  const local = plannedChangeSchema.safeParse(anchor?.planned);
  const requested = plannedChangeSchema.safeParse(anchor?.requested);
  if (!local.success && !requested.success) {
    return { ok: true, data: null };
  }
  const membership = await getWhopPlanChangeMembership(membershipId);
  if (!membership.ok) {
    return membership;
  }
  const scheduledVariant = membership.data.scheduled_variant_id;
  if (!scheduledVariant || !canSchedule(membership.data)) {
    return { ok: true, data: null };
  }
  const variant = await getWhopVariant(scheduledVariant);
  if (!variant.ok) {
    return variant;
  }
  const providerQuote = quote(membership.data, variant.data);
  const verified = [local, requested].find(
    (candidate) =>
      candidate.success && candidate.data.quoteKey === providerQuote?.quoteKey,
  );
  return {
    ok: true,
    data: verified?.success ? verified.data : null,
  };
}

async function findWhopPlanPayment(
  userId: string,
  membershipId: string,
  withPlanned = false,
): Promise<{
  id: string;
  status: (typeof paymentTransactions.$inferSelect)["status"];
  planned: (typeof paymentTransactions.$inferSelect)["metadata"];
  requested: (typeof paymentTransactions.$inferSelect)["metadata"];
} | null> {
  const [payment] = await db
    .select({
      id: paymentTransactions.id,
      status: paymentTransactions.status,
      planned: sql<
        (typeof paymentTransactions.$inferSelect)["metadata"]
      >`${paymentTransactions.metadata}->'plannedChange'`,
      requested: sql<
        (typeof paymentTransactions.$inferSelect)["metadata"]
      >`${paymentTransactions.metadata}->'plannedChangeRequested'`,
    })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.userId, userId),
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        eq(paymentTransactions.mode, CheckoutMode.SUBSCRIPTION),
        sql`${paymentTransactions.metadata}->>'subscriptionId' = ${membershipId}`,
        sql`${paymentTransactions.status} in (${PaymentStatus.SUCCEEDED}, ${PaymentStatus.REFUNDED})`,
        withPlanned
          ? sql`${paymentTransactions.metadata} ?| ARRAY['plannedChange', 'plannedChangeRequested']`
          : undefined,
      ),
    )
    .orderBy(desc(paymentTransactions.createdAt))
    .limit(1);
  return payment ?? null;
}

export async function hasWhopChangeAtBoundary(
  userId: string,
  membershipId: string,
  end: Date,
): Promise<boolean> {
  return Boolean(await getWhopChangeAtBoundary(userId, membershipId, end));
}

export async function getWhopChangeAtBoundary(
  userId: string,
  membershipId: string,
  end: Date,
): Promise<PlannedChange | null> {
  const payment = await findWhopPlanPayment(userId, membershipId, true);
  const planned = [payment?.planned, payment?.requested]
    .map((value) => plannedChangeSchema.safeParse(value))
    .find(
      (candidate) =>
        candidate.success &&
        Math.floor(Date.parse(candidate.data.at) / 1000) ===
          Math.floor(end.getTime() / 1000),
    );
  return planned?.success ? planned.data : null;
}

export async function commitWhopPlannedChange(params: {
  userId: string;
  membershipId: string;
  variantId: string;
  change: PlannedChange;
}): Promise<WhopResult<string>> {
  const { userId, membershipId, variantId, change } = params;
  const anchor = await findWhopPlanPayment(userId, membershipId);
  if (!anchor || anchor.status !== PaymentStatus.SUCCEEDED) {
    return {
      ok: false,
      status: 409,
      message: "No settled Whop payment for this plan",
    };
  }
  // Keep the accepted terms even if Whop schedules successfully and the
  // database transaction that would confirm its response is interrupted.
  const [prepared] = await db
    .update(paymentTransactions)
    .set({
      metadata: sql`coalesce(${paymentTransactions.metadata}, '{}'::jsonb) || jsonb_build_object('plannedChangeRequested', ${JSON.stringify(change)}::jsonb)`,
    })
    .where(
      and(
        eq(paymentTransactions.id, anchor.id),
        eq(paymentTransactions.status, PaymentStatus.SUCCEEDED),
        sql`${paymentTransactions.metadata}->>'plannedChangePaymentReversed' IS DISTINCT FROM 'true'`,
      ),
    )
    .returning({ id: paymentTransactions.id });
  if (!prepared) {
    return {
      ok: false,
      status: 409,
      message: "The current payment was reversed",
    };
  }
  return db.transaction<WhopResult<string>>(async (tx) => {
    const [payment] = await tx
      .select({
        status: paymentTransactions.status,
        reversed: sql<boolean>`coalesce(${paymentTransactions.metadata}->>'plannedChangePaymentReversed' = 'true', false)`,
        requestedKey: sql<
          string | null
        >`${paymentTransactions.metadata}->'plannedChangeRequested'->>'quoteKey'`,
      })
      .from(paymentTransactions)
      .where(eq(paymentTransactions.id, anchor.id))
      .for("no key update");
    if (
      payment?.status !== PaymentStatus.SUCCEEDED ||
      payment.reversed ||
      payment.requestedKey !== change.quoteKey
    ) {
      return {
        ok: false,
        status: 409,
        message: "The schedule request was superseded",
      };
    }
    const membership = await getWhopPlanChangeMembership(membershipId);
    if (!membership.ok) {
      return membership;
    }
    if (
      !canSchedule(membership.data) ||
      Date.parse(change.at) <= Date.now() ||
      Date.parse(membership.data.current_period_end ?? "") !==
        Date.parse(change.at)
    ) {
      return {
        ok: false,
        status: 409,
        message: "Whop renewal changed after quotation",
      };
    }
    if (membership.data.scheduled_variant_id !== variantId) {
      const scheduled = await scheduleWhopMembershipVariant(
        membershipId,
        variantId,
      );
      if (!scheduled.ok || scheduled.data.scheduled_variant_id !== variantId) {
        const observed = await getWhopPlanChangeMembership(membershipId);
        if (!observed.ok || observed.data.scheduled_variant_id !== variantId) {
          return scheduled.ok
            ? {
                ok: false,
                status: 409,
                message: "Whop did not confirm the scheduled variant",
              }
            : scheduled;
        }
      }
    }
    await tx
      .update(paymentTransactions)
      .set({
        metadata: sql`(${paymentTransactions.metadata} - 'plannedChangeRequested') || jsonb_build_object('plannedChange', ${JSON.stringify(change)}::jsonb)`,
      })
      .where(eq(paymentTransactions.id, anchor.id));
    const boundary = new Date(change.at);
    // Keep only this paid period's still-available credits through dunning.
    // Schedule before the boundary so both spend and expiry see the same date.
    const grace = new Date(
      boundary.getTime() + STRIPE_PAYMENT_GRACE_HOURS * 3_600_000,
    );
    await tx
      .update(creditPacks)
      .set({
        expiresAt: grace,
        metadata: sql`${creditPacks.metadata} || jsonb_build_object('plannedWhopRenewalBoundary', ${change.at}::text, 'plannedWhopMembershipId', ${membershipId}::text)`,
      })
      .where(
        and(
          eq(creditPacks.expiresAt, boundary),
          sql`${creditPacks.walletId} in (select ${creditWallets.id} from ${creditWallets} where ${creditWallets.userId} = ${userId})`,
          sql`(
          ${creditPacks.metadata}->>'sessionId' = ${subscriptionRenewalSessionKey(membershipId, boundary.getTime())}
          or starts_with(${creditPacks.metadata}->>'sessionId', ${`yearly-month:${membershipId}:`})
        )`,
        ),
      );
    return { ok: true, data: anchor.id };
  });
}

/** End the temporary extension when the paid change lands or is cleared. */
export async function restoreWhopPlanCreditExpiry(
  userId: string,
  membershipId: string,
  boundary: Date,
  writer: Pick<typeof db, "update"> = db,
): Promise<void> {
  const grace = new Date(
    boundary.getTime() + STRIPE_PAYMENT_GRACE_HOURS * 3_600_000,
  );
  await writer
    .update(creditPacks)
    .set({
      expiresAt: boundary,
      metadata: sql`${creditPacks.metadata} - 'plannedWhopRenewalBoundary' - 'plannedWhopMembershipId'`,
    })
    .where(
      and(
        eq(creditPacks.expiresAt, grace),
        sql`${creditPacks.walletId} in (select ${creditWallets.id} from ${creditWallets} where ${creditWallets.userId} = ${userId})`,
        sql`${creditPacks.metadata}->>'plannedWhopRenewalBoundary' = ${boundary.toISOString()}`,
        sql`${creditPacks.metadata}->>'plannedWhopMembershipId' = ${membershipId}`,
      ),
    );
}

export async function clearWhopPlanChangeForCancellation(
  userId: string,
  membershipId: string,
  boundary: Date,
): Promise<WhopResult<void>> {
  if (!(await hasWhopChangeAtBoundary(userId, membershipId, boundary))) {
    return { ok: true, data: undefined };
  }
  const membership = await getWhopPlanChangeMembership(membershipId);
  if (!membership.ok) {
    return membership;
  }
  // An older cancellation delivery must not remove a change from a
  // membership the customer has already resumed.
  if (!membership.data.cancel_at_period_end) {
    return { ok: true, data: undefined };
  }
  if (membership.data.scheduled_variant_id) {
    const cleared = await scheduleWhopMembershipVariant(membershipId, null);
    if (!cleared.ok) {
      return cleared;
    }
  }
  await restoreWhopPlanCreditExpiry(userId, membershipId, boundary);
  return { ok: true, data: undefined };
}

/** A refund or dispute invalidates the plan-change authorization on this payment. */
export async function cancelWhopPlanChangeForReversal(
  transactionId: string,
): Promise<WhopResult<void>> {
  const [payment] = await db
    .update(paymentTransactions)
    .set({
      metadata: sql`coalesce(${paymentTransactions.metadata}, '{}'::jsonb) || '{"plannedChangePaymentReversed":true}'::jsonb`,
    })
    .where(
      and(
        eq(paymentTransactions.id, transactionId),
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        eq(paymentTransactions.mode, CheckoutMode.SUBSCRIPTION),
      ),
    )
    .returning({
      userId: paymentTransactions.userId,
      membershipId: sql<
        string | null
      >`${paymentTransactions.metadata}->>'subscriptionId'`,
      planned: sql<
        (typeof paymentTransactions.$inferSelect)["metadata"]
      >`${paymentTransactions.metadata}->'plannedChange'`,
      requested: sql<
        (typeof paymentTransactions.$inferSelect)["metadata"]
      >`${paymentTransactions.metadata}->'plannedChangeRequested'`,
    });
  const membershipId = payment?.membershipId;
  const userId = payment?.userId;
  const plans = [payment?.planned, payment?.requested]
    .map((value) => plannedChangeSchema.safeParse(value))
    .flatMap((value) => (value.success ? [value.data] : []));
  if (!membershipId || plans.length === 0) {
    return { ok: true, data: undefined };
  }
  if (userId) {
    for (const plan of plans) {
      await restoreWhopPlanCreditExpiry(
        userId,
        membershipId,
        new Date(plan.at),
      );
    }
  }
  const membership = await getWhopPlanChangeMembership(membershipId);
  if (!membership.ok) {
    return membership;
  }
  const { scheduled_variant_id: variantId, status } = membership.data;
  if (
    !variantId ||
    !["active", "trialing", "past_due"].includes(status) ||
    !plans.some(
      (plan) =>
        Date.parse(membership.data.current_period_end ?? "") ===
          Date.parse(plan.at) &&
        plan.quoteKey.startsWith(`${membershipId}:${variantId}:`),
    )
  ) {
    return { ok: true, data: undefined };
  }
  const cleared = await scheduleWhopMembershipVariant(membershipId, null);
  return cleared.ok ? { ok: true, data: undefined } : cleared;
}

/** The tier's price in a currency; null when that has no single answer. */
function productInCurrency(
  tier: SubscriptionTierProductId,
  interval: "month" | "year",
  locale: CountryLanguage,
  currency: string | null | undefined,
): { price: number; currency: string } | null {
  const wanted = currency?.toUpperCase();
  const local = productsRepository.getProduct(tier, locale, interval);
  if (local.currency.toUpperCase() === wanted) {
    return local;
  }
  const definition = productsRepository.getProductDefinitions()[tier];
  const [match, ...others] = Object.values(
    (interval === "year"
      ? definition.yearlyPriceByCountry
      : definition.priceByCountry) ?? {},
  ).filter((entry) => entry.currency.toUpperCase() === wanted);
  return match && others.every((entry) => entry.price === match.price)
    ? match
    : null;
}

export async function quoteWhopPlannedChange(params: {
  membershipId: string;
  targetTier: SubscriptionTierProductId;
  targetInterval: "month" | "year";
  locale: CountryLanguage;
  logger: EndpointLogger;
}): Promise<WhopResult<{ variantId: string; change: PlannedChange } | null>> {
  const membership = await getWhopPlanChangeMembership(params.membershipId);
  if (!membership.ok) {
    return membership;
  }
  const current = membership.data;
  if (!canSchedule(current) || !current.variant_id) {
    return { ok: true, data: null };
  }
  const currentVariant = await getWhopVariant(current.variant_id);
  if (!currentVariant.ok) {
    return currentVariant;
  }
  // The plan keeps the currency it was bought in, whatever page the member is
  // reading: a EUR member on a USD page is quoted the EUR price.
  const product = productInCurrency(
    params.targetTier,
    params.targetInterval,
    params.locale,
    currentVariant.data.currency,
  );
  const amountMinor = product && decimalToMinor(product.price);
  const currentAmount = whopMoneyToMinor(current.renewal_price);
  const currentPeriod = currentVariant.data.billing_period;
  const deadline = Date.parse(current.current_period_end ?? "");
  if (
    !product ||
    !amountMinor ||
    !currentAmount ||
    !currentPeriod ||
    currentVariant.data.adaptive_pricing_enabled !== false ||
    !Number.isFinite(deadline) ||
    deadline <= Date.now() ||
    (amountMinor > currentAmount &&
      deadline - Date.now() < (currentPeriod >= 180 ? 30 : 1) * DAY_MS)
  ) {
    return { ok: true, data: null };
  }
  const offer = await ensureWhopVariant(
    whopVariantSpec({
      productId: params.targetTier,
      interval: params.targetInterval,
      currency: product.currency,
      amountMinor,
    }),
    params.logger,
    { create: false },
  );
  if (!offer.ok) {
    return offer;
  }
  const variantId = offer.data.variantId;
  if (!variantId || variantId === current.variant_id) {
    return { ok: true, data: null };
  }
  const variant = await getWhopVariant(variantId);
  if (!variant.ok) {
    return variant;
  }
  const change = quote(current, variant.data);
  if (
    !change ||
    variant.data.billing_period !== currentPeriod ||
    change.plan !== getPlanForTierProduct(params.targetTier) ||
    change.currency !== product.currency.toUpperCase() ||
    change.amountMinor !== amountMinor
  ) {
    return { ok: true, data: null };
  }
  return { ok: true, data: { variantId, change } };
}

export async function cancelWhopPlannedChange(
  userId: string,
  membershipId: string,
  expected: PlannedChange,
): Promise<WhopResult<void>> {
  const anchor = await findWhopPlanPayment(userId, membershipId, true);
  const boundary = new Date(expected.at);
  const changed: WhopResult<void> = {
    ok: false,
    status: 409,
    message: "The Whop schedule changed",
  };
  if (!anchor || boundary.getTime() <= Date.now()) {
    return changed;
  }
  return db.transaction<WhopResult<void>>(async (tx) => {
    const [payment] = await tx
      .select({
        confirmedKey: sql<
          string | null
        >`${paymentTransactions.metadata}->'plannedChange'->>'quoteKey'`,
        requestedKey: sql<
          string | null
        >`${paymentTransactions.metadata}->'plannedChangeRequested'->>'quoteKey'`,
      })
      .from(paymentTransactions)
      .where(eq(paymentTransactions.id, anchor.id))
      .for("no key update");
    if (
      !payment ||
      (payment.requestedKey ?? payment.confirmedKey) !== expected.quoteKey
    ) {
      return changed;
    }
    const membership = await getWhopPlanChangeMembership(membershipId);
    if (!membership.ok) {
      return membership;
    }
    const { scheduled_variant_id: variant, current_period_end: periodEnd } =
      membership.data;
    if (
      Date.parse(periodEnd ?? "") !== boundary.getTime() ||
      boundary.getTime() <= Date.now() ||
      (variant && !expected.quoteKey.startsWith(`${membershipId}:${variant}:`))
    ) {
      return changed;
    }
    if (variant) {
      const cleared = await scheduleWhopMembershipVariant(membershipId, null);
      if (!cleared.ok) {
        return cleared;
      }
      if (
        cleared.data.scheduled_variant_id !== null ||
        Date.parse(cleared.data.current_period_end ?? "") !== boundary.getTime()
      ) {
        return changed;
      }
    }
    await tx
      .update(paymentTransactions)
      .set({
        metadata: sql`${paymentTransactions.metadata} - 'plannedChange' - 'plannedChangeRequested' - 'plannedChangeConfirmation'`,
      })
      .where(eq(paymentTransactions.id, anchor.id));
    await restoreWhopPlanCreditExpiry(userId, membershipId, boundary, tx);
    return { ok: true, data: undefined };
  });
}

/** Recover a missed payment delivery using the same payment ID and mapping. */
export async function recoverWhopPlannedRenewal(params: {
  membership: WhopMembership;
  userId: string;
  previousEnd: Date;
  locale: CountryLanguage;
  logger: EndpointLogger;
}): Promise<WhopResult<void>> {
  const { membership, userId, previousEnd, locale, logger } = params;
  if (!(await hasWhopChangeAtBoundary(userId, membership.id, previousEnd))) {
    return { ok: true, data: undefined };
  }
  const start = Date.parse(membership.current_period_start ?? "");
  const end = Date.parse(membership.current_period_end ?? "");
  if (!(start >= previousEnd.getTime() && end > start)) {
    return {
      ok: false,
      status: 409,
      message: "Whop renewal has no matching billing period",
    };
  }
  const account = await getWhopAccountId();
  if (!account.ok) {
    return account;
  }
  const payments = await listWhopPayments({
    accountId: account.data,
    membershipId: membership.id,
    paidRenewalsOnly: true,
  });
  if (!payments.ok) {
    return payments;
  }
  const paid = payments.data.data.find((payment) => {
    const paidAt = Date.parse(payment.paid_at ?? "");
    return (
      payment.status === "paid" &&
      payment.substatus === "succeeded" &&
      payment.membership_id === membership.id &&
      payment.account_id === account.data &&
      payment.billing_reason === "subscription_cycle" &&
      payment.variant_id &&
      paidAt >= start &&
      paidAt < end
    );
  });
  const event = paid ? whopPaidRenewalEvent(paid, membership) : null;
  if (!event) {
    return {
      ok: false,
      status: 409,
      message: "Whop renewal has no matching paid payment",
    };
  }
  const { PaymentRepository } = await import("@/payment/repository");
  const recorded = await PaymentRepository.processVerifiedEvent(
    event,
    JSON.stringify(event),
    locale,
    logger,
    PaymentProvider.WHOP,
  );
  return recorded.success
    ? { ok: true, data: undefined }
    : { ok: false, status: 500, message: recorded.message };
}
