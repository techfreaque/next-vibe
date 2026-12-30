import "server-only";

import { and, eq, isNull, ne, sql } from "drizzle-orm";
import { coreClientEnv } from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import {
  getTierProductForPlan,
  ProductIds,
} from "@/products/repository-client";
import {
  BillingInterval,
  BillingIntervalDB,
  SubscriptionPlanDB,
} from "@/subscription/enum";

import { paymentTransactions } from "../../db";
import { PaymentProvider, PaymentStatus } from "../../enum";
import { decimalToMinor } from "../../money";
import { checkBuyerCheckoutAvailable } from "../availability";
import type { CheckoutSessionResult, WebhookData } from "../types";
import {
  getWhopMembership,
  getWhopPayment,
  refundWhopPayment,
  voidWhopPayment,
} from "./api";
import {
  checkPendingBankDebit,
  findDelayedWhopCheckout,
  isBankDebit,
  pendingBankDebitError,
} from "./delayed-checkout";
import { scopedTranslation } from "./i18n";
import { WhopProvider } from "./repository";

const switchMetadata = z.object({
  cardSwitchAnchor: z.uuid().optional(),
  cardSwitchWinner: z.string().optional(),
  cardSwitchWinnerMembership: z.string().optional(),
});
const originalMetadata = z.object({
  type: z.enum(["subscription", "credit_pack"]),
  planId: z.enum(SubscriptionPlanDB).optional(),
  billingInterval: z.enum(BillingIntervalDB).optional(),
  payOnce: z.string().optional(),
  quantity: z.string().optional(),
  totalCredits: z.string().optional(),
});

type PaymentRow = typeof paymentTransactions.$inferSelect;

export async function switchDelayedWhopCheckout(
  userId: string,
  paymentId: string,
  locale: CountryLanguage,
  logger: EndpointLogger,
  checkoutIp?: string,
): Promise<ResponseType<CheckoutSessionResult>> {
  const { t } = scopedTranslation.scopedT(locale);
  const delayed = await findDelayedWhopCheckout({ userId, paymentId });
  const parsed = originalMetadata.safeParse(delayed?.checkout.metadata);
  const metadata = parsed.success ? parsed.data : null;
  const productId =
    metadata?.type === "credit_pack"
      ? ProductIds.CREDIT_PACK
      : metadata?.planId && getTierProductForPlan(metadata.planId);
  const amountMinor = delayed && decimalToMinor(delayed.checkout.amount);
  if (!delayed || !metadata || !productId || !amountMinor) {
    return fail({
      message: t("errors.checkoutFailed", { error: paymentId }),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  if (isBankDebit(delayed.paymentMethod)) {
    return pendingBankDebitError(locale);
  }
  const item =
    metadata.type === "credit_pack"
      ? { productId }
      : metadata.planId
        ? {
            planId: metadata.planId,
            billingInterval:
              metadata.billingInterval ?? BillingInterval.MONTHLY,
          }
        : null;
  const pending = item
    ? await checkPendingBankDebit(userId, item, locale)
    : undefined;
  if (pending) {
    return pending;
  }
  const unavailable = await checkBuyerCheckoutAvailable(
    userId,
    PaymentProvider.WHOP,
    locale,
    logger,
  );
  if (unavailable) {
    return unavailable;
  }
  const anchor = delayed.checkout.id;
  // Mark the original before opening the replacement. If settlement already
  // claimed the debit, the buyer has no reason to open another checkout.
  const [marked] = await db
    .update(paymentTransactions)
    .set({
      metadata: sql`${paymentTransactions.metadata} || jsonb_build_object('cardSwitchAnchor', ${anchor}::text)`,
    })
    .where(
      and(
        eq(paymentTransactions.id, anchor),
        eq(paymentTransactions.userId, userId),
        isNull(paymentTransactions.providerPaymentIntentId),
      ),
    )
    .returning({ id: paymentTransactions.id });
  if (!marked) {
    return fail({
      message: t("errors.checkoutFailed", { error: paymentId }),
      errorType: ErrorResponseTypes.CONFLICT,
    });
  }

  const kind = metadata.type === "credit_pack" ? "credits" : "subscription";
  const interval =
    kind === "credits"
      ? "one_time"
      : metadata.billingInterval === BillingInterval.YEARLY
        ? "year"
        : "month";
  const returnUrl = `${coreClientEnv.NEXT_PUBLIC_APP_URL}/${locale}/subscription/overview?type=${kind}`;
  const opened = await new WhopProvider().createCheckoutSession(
    {
      userId,
      checkoutIp,
      productId,
      interval,
      country: getCountryFromLocale(locale),
      locale,
      successUrl: `${returnUrl}&payment=success`,
      cancelUrl: `${returnUrl}&payment=canceled`,
      metadata: {
        type: metadata.type,
        userId,
        interval,
        cardSwitchAnchor: anchor,
        ...(metadata.planId && { planId: metadata.planId }),
        ...(metadata.billingInterval && {
          billingInterval: metadata.billingInterval,
        }),
        ...(metadata.payOnce && { payOnce: metadata.payOnce }),
        ...(metadata.quantity && { quantity: metadata.quantity }),
        ...(metadata.totalCredits && { totalCredits: metadata.totalCredits }),
      },
      cardOnlyPrice: { amountMinor, currency: delayed.checkout.currency },
    },
    userId,
    logger,
    `card-switch-${paymentId}`,
    locale,
  );
  if (!opened.success) {
    return opened;
  }

  // Whop may reject a void once the debit is submitted. The linked checkouts
  // then allow one grant and automatically refund any additional settlement.
  const payment = await getWhopPayment(paymentId);
  if (payment.ok && payment.data.voidable) {
    const voided = await voidWhopPayment(
      paymentId,
      `card-switch-void-${paymentId}`,
    );
    if (!voided.ok) {
      logger.info("Whop debit could not be voided during card switch", {
        paymentId,
        status: voided.status,
      });
    }
  }
  return opened;
}

/** Serialize the two admitted payments on the original checkout's row. */
export async function claimWhopCardSwitch(
  transaction: PaymentRow,
  paymentId: string,
  membershipId: string | undefined,
): Promise<{ winner: boolean; membershipId?: string } | null> {
  const parsed = switchMetadata.safeParse(transaction.metadata);
  const anchorId = parsed.success ? parsed.data.cardSwitchAnchor : undefined;
  if (!anchorId || !transaction.userId) {
    return null;
  }
  return db.transaction(async (tx) => {
    const [anchor] = await tx
      .select({ metadata: paymentTransactions.metadata })
      .from(paymentTransactions)
      .where(
        and(
          eq(paymentTransactions.id, anchorId),
          eq(paymentTransactions.userId, transaction.userId ?? ""),
          eq(paymentTransactions.provider, PaymentProvider.WHOP),
        ),
      )
      .for("no key update");
    const current = switchMetadata.safeParse(anchor?.metadata);
    if (!current.success || current.data.cardSwitchAnchor !== anchorId) {
      return null;
    }
    if (current.data.cardSwitchWinner) {
      return {
        winner: current.data.cardSwitchWinner === paymentId,
        membershipId: current.data.cardSwitchWinnerMembership,
      };
    }
    await tx
      .update(paymentTransactions)
      .set({
        metadata: sql`${paymentTransactions.metadata} || ${JSON.stringify({
          cardSwitchWinner: paymentId,
          cardSwitchWinnerMembership: membershipId,
        })}::jsonb`,
      })
      .where(eq(paymentTransactions.id, anchorId));
    return { winner: true, membershipId };
  });
}

export async function refundWhopCardSwitchPayment(params: {
  transaction: PaymentRow;
  paymentId: string;
  settlement: Pick<PaymentRow, "amount" | "currency"> | undefined;
  losingMembershipId: WebhookData["subscription"];
  winningMembershipId: string | undefined;
  locale: CountryLanguage;
  logger: EndpointLogger;
}): Promise<ResponseType<void>> {
  const {
    transaction,
    paymentId,
    settlement,
    losingMembershipId,
    winningMembershipId,
    locale,
    logger,
  } = params;
  const { t } = scopedTranslation.scopedT(locale);
  // Record the actual charge so refund webhooks and accounting can match it.
  // It earned no entitlement; never associate it with the winning membership.
  await db
    .update(paymentTransactions)
    .set({
      ...settlement,
      status: PaymentStatus.SUCCEEDED,
      metadata: sql`COALESCE(${paymentTransactions.metadata}, '{}'::jsonb) || '{"cardSwitchDuplicate":true}'::jsonb`,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(paymentTransactions.id, transaction.id),
        ne(paymentTransactions.status, PaymentStatus.REFUNDED),
      ),
    );

  if (transaction.status !== PaymentStatus.REFUNDED) {
    const current = await getWhopPayment(paymentId);
    if (
      !current.ok ||
      !["refunded", "auto_refunded"].includes(current.data.substatus ?? "")
    ) {
      const refund = await refundWhopPayment(
        paymentId,
        `card-switch-refund-${paymentId}`,
        {
          metadata: { card_switch_duplicate: "true" },
        },
      );
      if (!refund.ok) {
        logger.error("Whop card switch duplicate refund failed", {
          paymentId,
          status: refund.status,
          error: refund.message,
        });
        return fail({
          message: t("errors.checkoutFailed", { error: refund.message }),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }
    }
  }
  if (losingMembershipId && losingMembershipId !== winningMembershipId) {
    const membership = await getWhopMembership(losingMembershipId);
    if (
      !membership.ok ||
      !["canceled", "expired", "completed"].includes(membership.data.status)
    ) {
      return new WhopProvider().cancelSubscription(
        losingMembershipId,
        logger,
        locale,
        false,
      );
    }
  }
  return success();
}
