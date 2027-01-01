import "server-only";

import { and, eq, isNotNull, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import {
  type DbTransaction,
  withTransaction,
} from "next-vibe/database/utils/repository-helpers";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { creditGrantAudit } from "@/credits/db";
import { CreditGrantReason } from "@/credits/enum";
import { scopedTranslation } from "@/credits/i18n";
import { claimPaymentGrant, readPaymentGrant } from "@/credits/payment-grant";
import { toLedgerCredits } from "@/credits/precision";
import { CreditRepository } from "@/credits/repository";
import { sendPartialPaymentAdminMail } from "@/leads/growth/conversion-mail/partial";
import {
  getPlanForTierProduct,
  getTierCredits,
  getTierProductForPlan,
} from "@/products/repository-client";
import {
  activateCheckoutSubscription,
  lapsedStripePlanId,
} from "@/subscription/checkout-activation";
import { subscriptions } from "@/subscription/db";
import type { SubscriptionPlanValue } from "@/subscription/enum";
import { BillingInterval, BillingIntervalDB } from "@/subscription/enum";
import {
  nowPaymentsInvoiceGrantId,
  nowPaymentsPeriodEnd,
  subscriptionRenewalSessionKey,
} from "@/subscription/renewal-key";
import { periodGrantExpiry } from "@/subscription/yearly-credits/slots";

import { CustomerNoticeRepository } from "../../customer-notice/repository";
import { paymentTransactions } from "../../db";
import { PaymentProvider, PaymentStatus } from "../../enum";
import { paymentEnv } from "../../env";
import type { WebhookEvent } from "../types";
import {
  nowPaymentsRecordFromEvent,
  type PartialCreditReceipt,
  partialPaymentAmounts,
  readNowPaymentsRecords,
  readPartialCreditReceipts,
} from "./payment-record";

const historicalReceiptSchema = z.tuple([z.string().regex(/^\d+$/u), z.uuid()]);
type Checkout = typeof paymentTransactions.$inferSelect;

const purchaseSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("credit_pack"),
    totalCredits: z.coerce.number<string | number>().int().positive(),
  }),
  z.object({
    type: z.literal("subscription"),
    planId: z.string(),
    billingInterval: z.enum(BillingIntervalDB),
    switchId: z.uuid().optional(),
  }),
]);

function saveReceipt(
  tx: DbTransaction,
  checkout: Checkout,
  paymentId: string,
  receipt: PartialCreditReceipt,
  settledAmount?: string,
): PromiseLike<Checkout[]> {
  return tx
    .update(paymentTransactions)
    .set({
      metadata: sql`coalesce(${paymentTransactions.metadata}, '{}'::jsonb) ||
        jsonb_build_object('nowpaymentsPartialCredits',
          coalesce(${paymentTransactions.metadata}->'nowpaymentsPartialCredits', '{}'::jsonb) ||
          jsonb_build_object(${paymentId}::text, ${JSON.stringify(receipt)}::jsonb))`,
      ...(settledAmount !== undefined && {
        amount: settledAmount,
        providerPaymentIntentId: paymentId,
        status: PaymentStatus.SUCCEEDED,
      }),
      updatedAt: new Date(),
    })
    .where(eq(paymentTransactions.id, checkout.id))
    .returning();
}

/** Reconciliation links reviewed legacy deposits to their existing ledger receipts. */
export async function registerManualPartialCredits(
  configured = paymentEnv.NOWPAYMENTS_MANUAL_PARTIAL_CREDITS,
): Promise<boolean> {
  if (!configured) {
    return true;
  }
  const parsed = z
    .array(historicalReceiptSchema)
    .safeParse(configured.split(",").map((pair) => pair.trim().split(":")));
  if (!parsed.success) {
    return false;
  }
  for (const [paymentId, grantTransactionId] of parsed.data) {
    const linked = await db.transaction(async (tx) => {
      const [checkout] = await tx
        .select()
        .from(paymentTransactions)
        .where(
          and(
            eq(paymentTransactions.provider, PaymentProvider.NOWPAYMENTS),
            sql`${paymentTransactions.metadata}->'nowpayments'->'payments' ? ${paymentId}`,
          ),
        )
        .limit(1)
        .for("no key update");
      if (!checkout?.userId) {
        return false;
      }
      const prior = readPartialCreditReceipts(checkout.metadata)[paymentId];
      if (prior) {
        return prior.grantTransactionId === grantTransactionId;
      }
      const [grant] = await tx
        .select({
          amount: creditGrantAudit.amount,
          packId: creditGrantAudit.packId,
        })
        .from(creditGrantAudit)
        .where(
          and(
            eq(creditGrantAudit.transactionId, grantTransactionId),
            eq(creditGrantAudit.targetUserId, checkout.userId),
            eq(creditGrantAudit.grantReason, CreditGrantReason.COMPENSATION),
          ),
        )
        .limit(1);
      const payment = readNowPaymentsRecords(checkout.metadata)[paymentId];
      if (
        !grant ||
        grant.amount <= 0 ||
        !payment ||
        (payment.status !== "partially_paid" &&
          payment.partialCreditEligible !== false)
      ) {
        return false;
      }
      const claimed =
        grant.packId !== null &&
        (await claimPaymentGrant(tx, {
          paymentTransactionId: checkout.id,
          credits: grant.amount,
          packId: grant.packId,
          transactionId: grantTransactionId,
          grantReason: CreditGrantReason.COMPENSATION,
        }));
      if (!claimed) {
        // Booked already, by hand or by an automatic path: never link twice.
        return false;
      }
      await saveReceipt(tx, checkout, paymentId, {
        credits: grant.amount,
        amounts: payment && partialPaymentAmounts(payment),
        mail: "manual",
        grantTransactionId,
      });
      return true;
    });
    if (!linked) {
      return false;
    }
  }
  return true;
}

/** The invoice amount in proportion to the coins that arrived. */
function partialInvoiceAmount(
  checkout: Checkout,
  amounts: { received: string; expected: string },
): number {
  return (
    Number(checkout.amount) *
    (Number(amounts.received) / Number(amounts.expected))
  );
}

/**
 * A partial payment credited by hand is as final as an automatic one: the
 * checkout then holds what was paid and counts as a sale.
 */
export async function settleManualPartialCredits(): Promise<void> {
  await db.transaction(async (tx) => {
    const checkouts = await tx
      .select()
      .from(paymentTransactions)
      .where(
        and(
          eq(paymentTransactions.provider, PaymentProvider.NOWPAYMENTS),
          eq(paymentTransactions.status, PaymentStatus.PROCESSING),
          sql`${paymentTransactions.metadata} @? '$.nowpaymentsPartialCredits.* ? (@.mail == "manual")'`,
        ),
      )
      .for("no key update");
    for (const checkout of checkouts) {
      const receipts = Object.entries(
        readPartialCreditReceipts(checkout.metadata),
      );
      const [first] = receipts;
      const records = readNowPaymentsRecords(checkout.metadata);
      if (
        !first?.[1].amounts ||
        receipts.length !== 1 ||
        records[first[0]]?.status !== "partially_paid" ||
        Object.values(records).some(({ status }) => status === "finished")
      ) {
        continue;
      }
      await saveReceipt(
        tx,
        checkout,
        first[0],
        first[1],
        partialInvoiceAmount(checkout, first[1].amounts).toFixed(2),
      );
    }
  });
}

/** Call only with the current payment returned by the authenticated provider API. */
export async function settleNowPaymentsPartialCredit(
  event: WebhookEvent,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<"credited" | "unchanged" | "failed"> {
  const payment = nowPaymentsRecordFromEvent(event);
  if (
    payment?.status !== "partially_paid" ||
    !(Number(event.data.metadata?.outcomeAmount) > 0)
  ) {
    return "unchanged";
  }
  const received = partialPaymentAmounts(payment);
  const { settleErpInvoicePartialPayment } =
    await import("../../invoice/shared/online-settlement");
  const invoiceShare = await settleErpInvoicePartialPayment(
    event,
    payment,
    received ? Number(received.received) / Number(received.expected) : null,
    logger,
  );
  if (invoiceShare) {
    return invoiceShare;
  }
  const { t } = scopedTranslation.scopedT(locale);
  const { ProviderSwitchRepository } =
    await import("@/subscription/provider-switch/repository");
  const result = await withTransaction<{
    status: "credited" | "unchanged" | "failed";
    userId?: string;
    sale?: {
      credits: number;
      amount: number;
      plan?: typeof SubscriptionPlanValue;
    };
    cancelOldSwitchId?: string;
    replacedStripe?: { id: string; switchId: string };
  }>(
    logger,
    async (tx) => {
      const [checkout] = await tx
        .select()
        .from(paymentTransactions)
        .where(
          and(
            eq(paymentTransactions.provider, PaymentProvider.NOWPAYMENTS),
            eq(paymentTransactions.providerSessionId, payment.invoiceId),
          ),
        )
        .limit(1)
        .for("no key update");
      if (
        !checkout?.userId ||
        checkout.status !== PaymentStatus.PROCESSING ||
        Object.keys(readPartialCreditReceipts(checkout.metadata)).length > 0
      ) {
        return { status: "unchanged" };
      }
      if (await readPaymentGrant(tx, checkout.id)) {
        // Someone booked this deposit by hand and referenced it.
        return { status: "unchanged" };
      }
      const recorded = readNowPaymentsRecords(checkout.metadata);
      if (
        recorded[payment.paymentId]?.status !== "partially_paid" ||
        recorded[payment.paymentId]?.partialCreditEligible !== true ||
        Object.values(recorded).some(({ status }) => status === "finished")
      ) {
        return { status: "unchanged" };
      }
      const [owner] = await tx
        .select({ isBanned: users.isBanned })
        .from(users)
        .where(eq(users.id, checkout.userId))
        .for("no key update");
      if (!owner || owner.isBanned) {
        return { status: "unchanged" };
      }
      // The local checkout and the current provider quote must agree.
      const invoiceAmount = Number(checkout.amount);
      if (
        event.data.currency?.toUpperCase() !== checkout.currency ||
        event.data.amount_total !== Math.round(invoiceAmount * 100)
      ) {
        return { status: "failed" };
      }
      const amounts = partialPaymentAmounts(payment);
      const purchase = purchaseSchema.safeParse(checkout.metadata);
      if (!amounts || !purchase.success) {
        return { status: "failed" };
      }
      const ratio = Number(amounts.received) / Number(amounts.expected);
      const amountPaid = partialInvoiceAmount(checkout, amounts);
      const productId =
        purchase.data.type === "subscription"
          ? getTierProductForPlan(purchase.data.planId)
          : null;
      const fullCredits =
        purchase.data.type === "credit_pack"
          ? purchase.data.totalCredits
          : productId && getTierCredits(productId);
      if (!fullCredits || !Number.isFinite(amountPaid)) {
        return { status: "failed" };
      }
      const credits = toLedgerCredits(fullCredits * ratio);
      if (credits <= 0) {
        return { status: "failed" };
      }
      const paid = { amount: amountPaid, currency: checkout.currency };
      if (purchase.data.type === "subscription" && productId) {
        const { billingInterval, switchId } = purchase.data;
        // Preserve provider-switch carries through the same paid checkout path.
        const switched = switchId
          ? await ProviderSwitchRepository.applyCheckoutSwitch(
              {
                switchId,
                userId: checkout.userId,
                providerSubscriptionId: payment.invoiceId,
                billingInterval,
              },
              logger,
              tx,
            )
          : null;
        const yearly = billingInterval === BillingInterval.YEARLY;
        const start = switched?.periodStart ?? checkout.createdAt;
        const end = switched?.periodEnd ?? nowPaymentsPeriodEnd(start, yearly);
        const deferred = switched?.grantCreditsNow === false;
        if (!deferred) {
          const grant = await CreditRepository.addUserCredits(
            checkout.userId,
            credits,
            "subscription",
            logger,
            t,
            periodGrantExpiry(yearly, start, end),
            subscriptionRenewalSessionKey(payment.invoiceId, end.getTime()),
            nowPaymentsInvoiceGrantId(payment.invoiceId),
            undefined,
            paid,
            tx,
            checkout.id,
          );
          if (!grant.success || grant.data.paymentCredits !== undefined) {
            // A hand-booked grant can commit after the check above. Undo the
            // plan and the switch too; the next run sees its claim.
            return tx.rollback();
          }
        }
        const [prior] = await tx
          .select({
            provider: subscriptions.provider,
            status: subscriptions.status,
            providerSubscriptionId: subscriptions.providerSubscriptionId,
          })
          .from(subscriptions)
          .where(eq(subscriptions.userId, checkout.userId))
          .limit(1);
        const replacedId = switched ? null : lapsedStripePlanId(prior);
        await activateCheckoutSubscription(tx, {
          userId: checkout.userId,
          planId: getPlanForTierProduct(productId),
          billingInterval,
          productId,
          provider: PaymentProvider.NOWPAYMENTS,
          providerSubscriptionId: payment.invoiceId,
          currentPeriodStart: start,
          currentPeriodEnd: end,
        });
        const replacedSwitchId = replacedId
          ? await ProviderSwitchRepository.recordReplacedStripePlan(
              {
                userId: checkout.userId,
                fromSubscriptionId: replacedId,
                toProvider: PaymentProvider.NOWPAYMENTS,
                toSubscriptionId: payment.invoiceId,
              },
              tx,
            )
          : undefined;
        await saveReceipt(
          tx,
          checkout,
          payment.paymentId,
          {
            credits,
            fullCredits,
            subscription: true,
            deferred,
            amounts,
            mail: "pending",
          },
          amountPaid.toFixed(2),
        );
        return {
          status: "credited",
          userId: checkout.userId,
          sale: {
            credits,
            amount: amountPaid,
            plan: getPlanForTierProduct(productId),
          },
          cancelOldSwitchId: switched?.cancelOld ? switchId : undefined,
          replacedStripe:
            replacedId && replacedSwitchId
              ? { id: replacedId, switchId: replacedSwitchId }
              : undefined,
        };
      }
      const grant = await CreditRepository.addUserCredits(
        checkout.userId,
        credits,
        "permanent",
        logger,
        t,
        undefined,
        payment.invoiceId,
        undefined,
        undefined,
        paid,
        tx,
        checkout.id,
      );
      if (!grant.success) {
        return { status: "failed" };
      }
      if (grant.data.paymentCredits !== undefined) {
        return { status: "unchanged" };
      }
      await saveReceipt(
        tx,
        checkout,
        payment.paymentId,
        {
          credits,
          fullCredits,
          amounts,
          mail: "pending",
        },
        amountPaid.toFixed(2),
      );
      return {
        status: "credited",
        userId: checkout.userId,
        sale: { credits, amount: amountPaid },
      };
    },
    () => ({ status: "failed" }),
  );
  if (result.status === "credited" && result.userId) {
    if (result.cancelOldSwitchId) {
      await ProviderSwitchRepository.stopOldPlan(
        result.cancelOldSwitchId,
        logger,
      );
    }
    if (result.replacedStripe) {
      await ProviderSwitchRepository.stopReplacedStripePlan(
        result.replacedStripe.switchId,
        result.replacedStripe.id,
        logger,
      );
    }
    await CreditRepository.emitUserBalanceUpdate(
      result.userId,
      logger,
      t,
      locale,
    );
    if (result.sale) {
      await sendPartialPaymentAdminMail(
        {
          ...result.sale,
          userId: result.userId,
          invoiceId: payment.invoiceId,
          currency: event.data.currency?.toUpperCase(),
        },
        logger,
      );
    }
    return "credited";
  }
  if (result.status === "failed") {
    logger.error(
      "Could not value or grant a settled NOWPayments underpayment",
      {
        invoiceId: payment.invoiceId,
        paymentId: payment.paymentId,
      },
    );
    return "failed";
  }
  return "unchanged";
}

/**
 * Retry mail independently of the credit transaction. A lease coordinates
 * concurrent reconcile runs and expires after an interrupted send.
 */
export async function sendPendingPartialCreditNotices(
  limit: number,
  logger: EndpointLogger,
): Promise<number> {
  const rows = await db
    .select({ id: paymentTransactions.id })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.provider, PaymentProvider.NOWPAYMENTS),
        isNotNull(paymentTransactions.userId),
        sql`${paymentTransactions.metadata} @? '$.nowpaymentsPartialCredits.* ? (@.mail == "pending")'`,
      ),
    )
    .orderBy(paymentTransactions.updatedAt)
    .limit(limit);
  let failed = 0;
  for (const { id } of rows) {
    const claimUntil = Date.now() + 10 * 60 * 1000;
    const notice = await db.transaction(async (tx) => {
      const [checkout] = await tx
        .select()
        .from(paymentTransactions)
        .where(eq(paymentTransactions.id, id))
        .for("no key update");
      if (!checkout?.userId) {
        return null;
      }
      const next = Object.entries(
        readPartialCreditReceipts(checkout.metadata),
      ).find(
        ([, receipt]) =>
          receipt.mail === "pending" && (receipt.claimUntil ?? 0) <= Date.now(),
      );
      if (!next) {
        return null;
      }
      const [paymentId, receipt] = next;
      await saveReceipt(tx, checkout, paymentId, { ...receipt, claimUntil });
      return { checkout, userId: checkout.userId, paymentId, receipt };
    });
    if (!notice) {
      continue;
    }
    const { checkout, userId, paymentId, receipt } = notice;
    const sent = await CustomerNoticeRepository.sendPartialCryptoCredit(
      userId,
      receipt,
      paymentId,
      logger,
    );
    await db.transaction(async (tx) => {
      const [latest] = await tx
        .select()
        .from(paymentTransactions)
        .where(eq(paymentTransactions.id, checkout.id))
        .for("no key update");
      if (
        latest &&
        readPartialCreditReceipts(latest.metadata)[paymentId]?.claimUntil ===
          claimUntil
      ) {
        await saveReceipt(tx, latest, paymentId, {
          ...receipt,
          claimUntil: undefined,
          mail: sent ? "sent" : "pending",
        });
      }
    });
    failed += sent ? 0 : 1;
  }
  return failed;
}
