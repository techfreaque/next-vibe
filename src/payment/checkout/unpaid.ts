/**
 * The buyer's latest checkout that did not go through: opened in the last
 * 24 h, still pending (they came back without paying) or declined, and not
 * followed by any paid checkout. Drives the "payment didn't go through"
 * retry screen on the subscription pages. A Whop payment held in our risk
 * review ("confirming") is reported too, so the return page shows a calm
 * waiting state until it is captured or voided. A Whop delayed payment
 * remains visible across the whole settlement window. Server-only.
 */

import "server-only";

import {
  and,
  desc,
  eq,
  gt,
  inArray,
  isNotNull,
  ne,
  notExists,
  sql,
} from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "next-vibe/database";
import { z } from "zod";

import {
  BillingIntervalDB,
  type BillingIntervalValue,
  SubscriptionPlanDB,
  type SubscriptionPlanValue,
} from "../../subscription/enum";
import { PAY_ONCE_METADATA_KEY } from "../../subscription/one-time-plan";
import { paymentTransactions } from "../db";
import {
  CheckoutMode,
  PaymentProvider,
  type PaymentProviderValue,
  PaymentStatus,
} from "../enum";
import { isNowPaymentsCheckoutLapsed } from "../providers/nowpayments/payment-record";
import {
  findDelayedWhopCheckout,
  isBankDebit,
} from "../providers/whop/delayed-checkout";
import {
  RISK_HOLD_METADATA_KEY,
  RISK_HOLD_PAYMENT_ID_KEY,
  RiskHoldState,
} from "./risk-hold";

/** How far back an unfinished checkout still earns a retry screen. */
export const UNPAID_CHECKOUT_WINDOW_MS = 24 * 60 * 60 * 1000;
/** A pending checkout younger than this may still be in progress. */
export const UNPAID_CHECKOUT_GRACE_MS = 60 * 1000;

export interface UnpaidCheckout {
  /** confirming = card authorized, held in our risk review (seconds). */
  status: "pending" | "failed" | "confirming" | "processing";
  kind: "subscription" | "credits";
  provider: typeof PaymentProviderValue;
  planId?: typeof SubscriptionPlanValue;
  billingInterval?: typeof BillingIntervalValue;
  quantity?: number;
  payOnce?: boolean;
  failureCode?: string;
  /** Whop payment ID (`pay_...`), when linked to this checkout. */
  paymentId?: string;
  bankDebit?: boolean;
  createdAt: string;
}

type CheckoutRow = Pick<
  typeof paymentTransactions.$inferSelect,
  "status" | "provider" | "metadata" | "failureCode" | "createdAt"
> &
  Partial<
    Pick<typeof paymentTransactions.$inferSelect, "providerPaymentIntentId">
  >;

/** The checkout metadata fields the retry screen needs. */
const checkoutMetadataSchema = z.object({
  type: z.string().optional(),
  planId: z.string().optional(),
  billingInterval: z.string().optional(),
  quantity: z.coerce.string().optional(),
  nowpaymentsCancelledAt: z.string().optional().catch(undefined),
  checkoutSessionId: z.string().optional().catch(undefined),
  [PAY_ONCE_METADATA_KEY]: z.literal("true").optional().catch(undefined),
  [RISK_HOLD_METADATA_KEY]: z.string().optional().catch(undefined),
  [RISK_HOLD_PAYMENT_ID_KEY]: z.string().optional().catch(undefined),
});

/** Pure mapping of the latest checkout row (exported for tests). */
export function toUnpaidCheckout(
  row: CheckoutRow | undefined,
  now: Date,
): UnpaidCheckout | null {
  if (!row) {
    return null;
  }
  const age = now.getTime() - row.createdAt.getTime();
  if (age > UNPAID_CHECKOUT_WINDOW_MS) {
    return null;
  }
  const parsed = checkoutMetadataSchema.safeParse(row.metadata);
  const metadata = parsed.success ? parsed.data : {};
  const riskHold = metadata[RISK_HOLD_METADATA_KEY];
  const unsettled =
    row.status === PaymentStatus.PENDING ||
    row.status === PaymentStatus.PROCESSING;
  // Held, or captured but the success path has not settled the row yet.
  const confirming =
    unsettled &&
    (riskHold === RiskHoldState.HELD || riskHold === RiskHoldState.CAPTURED);
  const failed = row.status === PaymentStatus.FAILED;
  // A crypto payment that ran out unpaid still earns the retry screen, unless
  // an admin closed the checkout.
  const lapsed =
    row.status === PaymentStatus.EXPIRED &&
    row.provider === PaymentProvider.NOWPAYMENTS &&
    !metadata.nowpaymentsCancelledAt &&
    isNowPaymentsCheckoutLapsed(row.metadata);
  const pending =
    lapsed ||
    (row.status === PaymentStatus.PENDING && age >= UNPAID_CHECKOUT_GRACE_MS);
  if (!confirming && !failed && !pending) {
    return null;
  }
  return checkoutNotice(
    row,
    metadata,
    confirming ? "confirming" : failed ? "failed" : "pending",
    metadata[RISK_HOLD_PAYMENT_ID_KEY] ??
      (row.provider === PaymentProvider.WHOP
        ? (row.providerPaymentIntentId ?? undefined)
        : undefined),
  );
}

function checkoutNotice(
  row: CheckoutRow,
  metadata: z.infer<typeof checkoutMetadataSchema>,
  status: UnpaidCheckout["status"],
  paymentId: string | undefined,
): UnpaidCheckout | null {
  const type = metadata.type;
  if (type !== "subscription" && type !== "credit_pack") {
    return null;
  }
  const planId = SubscriptionPlanDB.find((plan) => plan === metadata.planId);
  const billingInterval = BillingIntervalDB.find(
    (interval) => interval === metadata.billingInterval,
  );
  const quantity = Number.parseInt(metadata.quantity ?? "", 10);
  return {
    status,
    kind: type === "credit_pack" ? "credits" : "subscription",
    provider: row.provider,
    planId,
    billingInterval,
    quantity: Number.isFinite(quantity) && quantity > 0 ? quantity : undefined,
    payOnce: metadata[PAY_ONCE_METADATA_KEY] === "true" || undefined,
    failureCode: row.failureCode ?? undefined,
    paymentId,
    createdAt: row.createdAt.toISOString(),
  };
}

/**
 * Card payments of this buyer that were refunded. A provider return address
 * that names one is stale: nothing about it is still to be confirmed.
 */
export async function findRefundedPaymentIds(
  userId: string,
): Promise<string[]> {
  const rows = await db
    .select({ paymentId: paymentTransactions.providerPaymentIntentId })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.userId, userId),
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        eq(paymentTransactions.status, PaymentStatus.REFUNDED),
      ),
    );
  return rows.flatMap((row) => (row.paymentId ? [row.paymentId] : []));
}

export async function findUnpaidCheckout(
  userId: string,
  now: Date = new Date(),
): Promise<UnpaidCheckout | null> {
  const since = new Date(now.getTime() - UNPAID_CHECKOUT_WINDOW_MS);
  const delayed = await findDelayedWhopCheckout({ userId, failedSince: since });
  if (delayed) {
    const parsed = checkoutMetadataSchema.safeParse(delayed.checkout.metadata);
    const checkout = checkoutNotice(
      {
        ...delayed.checkout,
        failureCode: delayed.failureCode,
        createdAt: delayed.failedAt ?? delayed.pendingSince,
      },
      parsed.success ? parsed.data : {},
      delayed.failedAt ? "failed" : "processing",
      delayed.paymentId,
    );
    if (checkout) {
      return {
        ...checkout,
        bankDebit: isBankDebit(delayed.paymentMethod),
      };
    }
  }
  const settled = alias(paymentTransactions, "settled_checkout");
  // Whop attempts keep their own ledger rows. Once their checkout succeeds,
  // the retained failed attempts no longer offer a retry for the same link.
  const settledCheckout = db
    .select({ id: settled.id })
    .from(settled)
    .where(
      and(
        eq(settled.userId, userId),
        eq(settled.provider, PaymentProvider.WHOP),
        inArray(settled.status, [
          PaymentStatus.SUCCEEDED,
          PaymentStatus.REFUNDED,
        ]),
        sql`coalesce(${settled.metadata}->>'checkoutSessionId', ${settled.providerSessionId}) = ${paymentTransactions.metadata}->>'checkoutSessionId'`,
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        eq(paymentTransactions.status, PaymentStatus.FAILED),
      ),
    );
  const columns = {
    status: paymentTransactions.status,
    providerPaymentIntentId: paymentTransactions.providerPaymentIntentId,
    provider: paymentTransactions.provider,
    metadata: paymentTransactions.metadata,
    failureCode: paymentTransactions.failureCode,
    createdAt: paymentTransactions.createdAt,
  };
  // Latest checkout the buyer opened (renewals are created paid, setup
  // sessions take no money); a paid one after it means nothing to retry.
  const [latest] = await db
    .select(columns)
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.userId, userId),
        isNotNull(paymentTransactions.providerSessionId),
        ne(paymentTransactions.mode, CheckoutMode.SETUP),
        gt(paymentTransactions.createdAt, since),
        notExists(settledCheckout),
        inArray(sql`${paymentTransactions.metadata}->>'type'`, [
          "subscription",
          "credit_pack",
        ]),
      ),
    )
    .orderBy(desc(paymentTransactions.createdAt))
    .limit(1);
  const reviewed = latest && (await findReviewedAttempt(latest));
  return toUnpaidCheckout(reviewed ?? latest, now);

  /**
   * A second try on the same card page can be declined after our review held
   * the first one. The review's verdict is what the buyer came back with.
   */
  async function findReviewedAttempt(
    declined: CheckoutRow,
  ): Promise<CheckoutRow | undefined> {
    const parsed = checkoutMetadataSchema.safeParse(declined.metadata);
    const session = parsed.success ? parsed.data.checkoutSessionId : undefined;
    if (declined.status !== PaymentStatus.FAILED || !session) {
      return undefined;
    }
    const [held] = await db
      .select(columns)
      .from(paymentTransactions)
      .where(
        and(
          eq(paymentTransactions.userId, userId),
          eq(paymentTransactions.provider, PaymentProvider.WHOP),
          eq(paymentTransactions.providerSessionId, session),
          gt(paymentTransactions.createdAt, since),
          sql`${paymentTransactions.metadata}->>${RISK_HOLD_METADATA_KEY} is not null`,
        ),
      )
      .limit(1);
    return held;
  }
}
