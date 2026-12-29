import "server-only";

import { and, eq, sql } from "drizzle-orm";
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

import { paymentTransactions, paymentWebhooks } from "../../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../../enum";
import { decimalToMinor } from "../../money";
import type {
  PaymentRefundRequestOutput,
  PaymentRefundResponseOutput,
} from "../../refund/definition";
import { canStartRefund, readWhopRefundIntent } from "../../refund/eligibility";
import { scopedTranslation } from "../../refund/i18n";
import { protectiveRefundPayments } from "../../risk/protective-refund/db";
import { isBlockedCardQuarantined } from "../../risk/protective-refund/policy";
import {
  WHOP_PAYMENT_PREFIX,
  whopPaymentData,
} from "../../risk/provider-evidence";
import type { WebhookEvent } from "../types";
import {
  getWhopPayment,
  listWhopPaymentRefunds,
  refundWhopPayment,
  whopNetOfBuyerTax,
  type WhopPayment,
  whopPaymentFields,
  type WhopRefund,
  whopRefundMoney,
} from "./api";
import { getWhopCredentials } from "./config";
import { mapWhopWebhook, whopAdminRefundKey } from "./events";
import { WhopProvider } from "./repository";

const providerTimeout = 12_000;
const refundCurrencyFields = whopPaymentFields.pick({
  id: true,
  currency: true,
  total: true,
  payment_totals: true,
  presentment_total: true,
});

type Transaction = typeof paymentTransactions.$inferSelect;
type RefundIntent = NonNullable<ReturnType<typeof readWhopRefundIntent>>;

interface RefundQuote {
  amount: number;
  currency: string;
  remainingMinor: number;
  allowsPartial: boolean;
  processingFee: number | null;
  feeCurrency: string;
}

function refundTotals(
  payment: Pick<
    WhopPayment,
    "currency" | "total" | "payment_totals" | "presentment_total"
  >,
): {
  settlement: ReturnType<typeof whopRefundMoney>;
  total: ReturnType<typeof whopRefundMoney>;
  sameCurrency: boolean;
} {
  const settlement = whopRefundMoney(payment.total, payment.currency);
  const presentment =
    payment.payment_totals?.presentment_total ?? payment.presentment_total;
  const total = whopRefundMoney(presentment, payment.currency);
  const sameCurrency =
    typeof presentment === "object" &&
    !!presentment?.currency &&
    total !== null &&
    settlement !== null &&
    total.currency === settlement.currency &&
    settlement.currency === payment.currency?.toUpperCase();
  return { settlement, total, sameCurrency };
}

async function allowsPartialFromReceipt(
  reader: Pick<typeof db, "select">,
  paymentId: string,
): Promise<boolean> {
  const [delivery] = await reader
    .select({ payment: whopPaymentData })
    .from(paymentWebhooks)
    .where(
      and(
        eq(
          paymentWebhooks.providerEventId,
          `${WHOP_PAYMENT_PREFIX}${paymentId}`,
        ),
        eq(paymentWebhooks.processed, true),
      ),
    );
  const parsed = refundCurrencyFields.safeParse(delivery?.payment);
  if (!parsed.success || parsed.data.id !== paymentId) {
    return false;
  }
  return refundTotals(parsed.data).sameCurrency;
}

function refundAmounts(payment: WhopPayment): RefundQuote | null {
  const { settlement, total, sameCurrency } = refundTotals(payment);
  if (!total?.minor || !settlement?.minor) {
    return null;
  }
  const refunded = whopRefundMoney(
    payment.presentment_refunded_amount ??
      (total.currency === settlement.currency
        ? payment.refunded_amount
        : undefined),
    total.currency,
  );
  if (
    !refunded ||
    refunded.currency !== total.currency ||
    refunded.minor > total.minor
  ) {
    return null;
  }
  const grossSubtotal = whopRefundMoney(
    payment.subtotal ?? payment.total,
    settlement.currency,
  );
  const tax = whopRefundMoney(payment.tax_amount ?? 0, settlement.currency);
  const subtotal =
    grossSubtotal?.currency === settlement.currency &&
    tax?.currency === settlement.currency
      ? whopNetOfBuyerTax(settlement.minor, grossSubtotal.minor, tax.minor)
      : undefined;
  const proceeds = whopRefundMoney(
    payment.amount_after_fees,
    settlement.currency,
  );
  return {
    amount: total.minor / 100,
    currency: total.currency,
    remainingMinor: total.minor - refunded.minor,
    allowsPartial: sameCurrency,
    processingFee:
      subtotal !== undefined &&
      proceeds?.currency === settlement.currency &&
      proceeds.minor <= subtotal
        ? (subtotal - proceeds.minor) / 100
        : null,
    feeCurrency: settlement.currency,
  };
}

async function readPayment(
  id: string,
  logger: EndpointLogger,
): Promise<WhopPayment | null> {
  const result = await getWhopPayment(id, AbortSignal.timeout(providerTimeout));
  const accountId = getWhopCredentials().accountId;
  if (
    !result.ok ||
    result.data.id !== id ||
    (accountId && result.data.account_id !== accountId)
  ) {
    logger.error("Could not verify Whop payment for refund", {
      paymentId: id,
      status: result.ok ? null : result.status,
    });
    return null;
  }
  return result.data;
}

export async function quoteWhopRefund(
  id: string,
  logger: EndpointLogger,
): Promise<RefundQuote | null> {
  const payment = await readPayment(id, logger);
  const quote = payment && refundAmounts(payment);
  if (!payment?.refundable || !quote?.remainingMinor) {
    return null;
  }
  return {
    ...quote,
    allowsPartial:
      quote.allowsPartial && (await allowsPartialFromReceipt(db, id)),
  };
}

async function findRefund(
  payment: WhopPayment,
  key: string,
  logger: EndpointLogger,
): Promise<{ refund: WhopRefund | null; pending: boolean } | null> {
  const seen = new Set<string>();
  const signal = AbortSignal.timeout(providerTimeout);
  let cursor: string | undefined;
  let pending = false;
  do {
    const page = await listWhopPaymentRefunds(
      payment.id,
      cursor,
      payment.account_id ?? undefined,
      signal,
    );
    if (!page.ok) {
      logger.error("Could not check Whop refund receipts", {
        paymentId: payment.id,
        status: page.status,
      });
      return null;
    }
    for (const refund of page.data.data) {
      if ((refund.payment_id ?? refund.payment?.id) !== payment.id) {
        continue;
      }
      if (whopAdminRefundKey(refund) === key) {
        return { refund, pending };
      }
      pending ||=
        refund.status !== "succeeded" &&
        refund.status !== "failed" &&
        refund.status !== "canceled";
    }
    if (!page.data.page_info?.has_next_page) {
      return { refund: null, pending };
    }
    cursor = page.data.page_info.end_cursor ?? undefined;
    if (!cursor || seen.has(cursor)) {
      logger.error("Whop refund receipt pagination stalled", {
        paymentId: payment.id,
      });
      return null;
    }
    seen.add(cursor);
  } while (cursor);
  return null;
}

const clearIntent = sql`${paymentTransactions.metadata} - 'adminWhopRefund'`;

/** Resolve only the saved local request after Whop's terminal receipt. */
export async function finishWhopAdminRefund(
  paymentId: string,
  key: string,
  refunded: boolean,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<ResponseType<void>> {
  return db.transaction(async (tx) => {
    const [payment] = await tx
      .select({
        id: paymentTransactions.id,
        metadata: paymentTransactions.metadata,
      })
      .from(paymentTransactions)
      .where(
        and(
          eq(paymentTransactions.provider, PaymentProvider.WHOP),
          eq(paymentTransactions.providerPaymentIntentId, paymentId),
        ),
      )
      .for("no key update");
    const intent = payment && readWhopRefundIntent(payment.metadata);
    if (!payment || intent?.key !== key) {
      return success();
    }
    if (refunded && intent.membershipId) {
      const canceled = await new WhopProvider().cancelSubscription(
        intent.membershipId,
        logger,
        locale,
        false,
      );
      if (!canceled.success) {
        return canceled;
      }
    }
    await tx
      .update(paymentTransactions)
      .set({ metadata: clearIntent })
      .where(eq(paymentTransactions.id, payment.id));
    return success();
  });
}

export async function createWhopAdminRefund(
  transaction: Transaction,
  data: PaymentRefundRequestOutput,
  locale: CountryLanguage,
  logger: EndpointLogger,
  applyRefund: (
    event: WebhookEvent,
    body: string,
  ) => Promise<ResponseType<{ received: boolean }>>,
): Promise<ResponseType<PaymentRefundResponseOutput>> {
  const { t } = scopedTranslation.scopedT(locale);
  const conflict = (): ReturnType<typeof fail> =>
    fail({
      message: t("widget.refundChanged"),
      errorType: ErrorResponseTypes.CONFLICT,
    });
  const providerError = (): ReturnType<typeof fail> =>
    fail({
      message: t("widget.whopUnavailable"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  const fullOnly = (): ReturnType<typeof fail> =>
    fail({
      message: t("widget.fullOnly"),
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
  const unclear = (): ReturnType<typeof fail> =>
    fail({
      message: t("widget.whopUnclear"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  const paymentId = transaction.providerPaymentIntentId;
  const amountMinor =
    data.amount === undefined ? undefined : decimalToMinor(data.amount);
  const endSubscription =
    data.cancelSubscription === true &&
    transaction.mode === CheckoutMode.SUBSCRIPTION;
  const reason = data.reason?.trim().slice(0, 500) || null;
  if (
    !paymentId ||
    !canStartRefund({ ...transaction, status: PaymentStatus.SUCCEEDED }) ||
    (data.amount !== undefined &&
      (!amountMinor ||
        !data.confirmationId ||
        !data.expectedRemainingMinor ||
        !data.expectedCurrency))
  ) {
    return fail({
      message: t("post.errors.validation.ineligible"),
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
  }
  const key = `admin-refund-${transaction.id}-${data.confirmationId ?? "full"}`;
  const reviewed = (intent: RefundIntent): boolean =>
    (amountMinor ?? intent.remainingMinor) === intent.amountMinor &&
    (data.expectedRemainingMinor ?? intent.remainingMinor) ===
      intent.remainingMinor &&
    (data.expectedCurrency ?? intent.currency) === intent.currency &&
    Boolean(intent.membershipId) === endSubscription &&
    intent.reason === reason;

  try {
    // Persist the provider key and exact request before making a money call.
    const claimed = await db.transaction(async (tx) => {
      const rows = await tx
        .select({
          row: paymentTransactions,
          attempted: sql<boolean>`coalesce((${paymentTransactions.metadata}->'adminWhopRefundAttempts') ? ${key}, false)`,
        })
        .from(paymentTransactions)
        .where(
          and(
            eq(paymentTransactions.provider, PaymentProvider.WHOP),
            eq(paymentTransactions.providerPaymentIntentId, paymentId),
          ),
        )
        .orderBy(paymentTransactions.id)
        .limit(2)
        .for("no key update");
      const [match] = rows;
      const row = match?.row;
      if (
        rows.length !== 1 ||
        !match ||
        !row ||
        row.id !== transaction.id ||
        isBlockedCardQuarantined(row.metadata) ||
        (row.metadata !== null &&
          typeof row.metadata === "object" &&
          "cardSwitchDuplicate" in row.metadata &&
          row.metadata.cardSwitchDuplicate === true)
      ) {
        return conflict();
      }
      const [protective] = await tx
        .select({ id: protectiveRefundPayments.paymentId })
        .from(protectiveRefundPayments)
        .where(eq(protectiveRefundPayments.paymentId, transaction.id));
      if (protective) {
        return conflict();
      }
      if (
        amountMinor !== undefined &&
        !(await allowsPartialFromReceipt(tx, paymentId))
      ) {
        return fullOnly();
      }
      const pending = readWhopRefundIntent(row.metadata);
      if (pending) {
        return success({ intent: pending, dispatch: false });
      }
      if (match.attempted) {
        return success({ intent: null, dispatch: false });
      }
      const current = await readPayment(paymentId, logger);
      const existing = current && (await findRefund(current, key, logger));
      if (!current || !existing) {
        return providerError();
      }
      if (existing.refund) {
        return success({ intent: null, dispatch: false });
      }
      const quote = refundAmounts(current);
      if (amountMinor !== undefined && quote && !quote.allowsPartial) {
        return fullOnly();
      }
      if (
        !canStartRefund(row) ||
        existing.pending ||
        !quote?.remainingMinor ||
        !current.refundable ||
        (data.expectedRemainingMinor === undefined &&
          quote.remainingMinor !== decimalToMinor(quote.amount)) ||
        (amountMinor !== undefined && amountMinor > quote.remainingMinor) ||
        (endSubscription && !current.membership_id)
      ) {
        return conflict();
      }
      const intent: RefundIntent = {
        key,
        state: "unclear",
        amountMinor: amountMinor ?? quote.remainingMinor,
        remainingMinor: quote.remainingMinor,
        currency: quote.currency,
        membershipId: endSubscription ? (current.membership_id ?? null) : null,
        reason,
        startedAt: Date.now(),
      };
      if (!reviewed(intent)) {
        return conflict();
      }
      await tx
        .update(paymentTransactions)
        .set({
          metadata: sql`coalesce(${paymentTransactions.metadata}, '{}'::jsonb) || jsonb_build_object(
            'adminWhopRefund', ${JSON.stringify(intent)}::jsonb,
            'adminWhopRefundAttempts',
            coalesce(${paymentTransactions.metadata}->'adminWhopRefundAttempts', '{}'::jsonb) || jsonb_build_object(${key}::text, true)
          )`,
        })
        .where(eq(paymentTransactions.id, transaction.id));
      return success({ intent, dispatch: true });
    });
    if (!claimed.success) {
      return claimed;
    }

    const { intent, dispatch } = claimed.data;
    const reconciliationKey = intent?.key ?? key;
    const delivery = await db.transaction(async (tx) => {
      const [row] = await tx
        .select({ metadata: paymentTransactions.metadata })
        .from(paymentTransactions)
        .where(eq(paymentTransactions.id, transaction.id))
        .for("no key update");
      const fresh = await readPayment(paymentId, logger);
      const matched =
        fresh && (await findRefund(fresh, reconciliationKey, logger));
      if (fresh && matched?.refund) {
        return success({ payment: fresh, refund: matched.refund });
      }
      // Only the invocation that committed the claim may dispatch. An absent
      // receipt cannot distinguish a lost answer from an interrupted process.
      if (!dispatch || !intent || !fresh || !matched) {
        return unclear();
      }
      const quote = refundAmounts(fresh);
      if (
        matched.pending ||
        readWhopRefundIntent(row?.metadata ?? null)?.key !== key ||
        !quote ||
        !fresh.refundable ||
        quote.currency !== intent.currency ||
        quote.remainingMinor !== intent.remainingMinor
      ) {
        return unclear();
      }
      if (intent.amountMinor < intent.remainingMinor && !quote.allowsPartial) {
        await tx
          .update(paymentTransactions)
          .set({ metadata: clearIntent })
          .where(eq(paymentTransactions.id, transaction.id));
        return fullOnly();
      }
      const sent = await refundWhopPayment(
        paymentId,
        key,
        {
          amount:
            intent.amountMinor < intent.remainingMinor
              ? intent.amountMinor / 100
              : undefined,
          metadata: {
            admin_refund_id: key,
            ...(intent.reason && { reason: intent.reason }),
          },
        },
        AbortSignal.timeout(providerTimeout),
      );
      if (!sent.ok) {
        logger.error("Whop ordinary refund did not receive confirmation", {
          paymentId,
          status: sent.status,
          error: sent.message,
        });
        if ([400, 401, 403, 404, 422].includes(sent.status)) {
          await tx
            .update(paymentTransactions)
            .set({ metadata: clearIntent })
            .where(eq(paymentTransactions.id, transaction.id));
          return providerError();
        }
        return unclear();
      }
      if (
        sent.data.id !== paymentId ||
        sent.data.account_id !== fresh.account_id
      ) {
        logger.error(
          "Whop ordinary refund response differs from the verified payment",
          {
            paymentId,
          },
        );
        return unclear();
      }
      const receipt = await findRefund(sent.data, key, logger);
      return success({ payment: sent.data, refund: receipt?.refund ?? null });
    });
    if (!delivery.success) {
      return delivery;
    }

    const { payment, refund } = delivery.data;
    const status = refund?.status ?? "unclear";
    if (
      refund &&
      (status === "succeeded" || status === "failed" || status === "canceled")
    ) {
      const envelope = {
        id: refund.id,
        type: "refund.updated",
        account_id: payment.account_id,
        data: refund,
      };
      const mapped = mapWhopWebhook(envelope, {
        payment,
        membership: null,
        refund,
      });
      if (mapped.kind !== "event") {
        return providerError();
      }
      const applied = await applyRefund(mapped.event, JSON.stringify(envelope));
      if (!applied.success) {
        return applied;
      }
      if (status !== "succeeded") {
        return providerError();
      }
    }

    // A later confirmation can reconcile the earlier claim, but must be
    // reviewed again against the resulting balance before any new refund.
    if (intent && (intent.key !== key || !reviewed(intent))) {
      return status === "succeeded" ? conflict() : unclear();
    }
    const quote = refundAmounts(payment);
    const reported =
      whopRefundMoney(
        refund?.presentment_amount ?? refund?.original_amount,
        quote?.currency,
      ) ??
      (quote?.allowsPartial
        ? whopRefundMoney(refund?.amount, quote.currency)
        : null);
    const paidBack = reported?.currency === quote?.currency ? reported : null;
    const createdAt = new Date(
      refund?.provider_created_at ??
        refund?.created_at ??
        intent?.startedAt ??
        Date.now(),
    );
    if (!paidBack && !intent) {
      return providerError();
    }
    return success({
      success: true,
      message: t(
        status === "succeeded"
          ? "success.created"
          : status === "unclear"
            ? "widget.whopUnclear"
            : "widget.whopPending",
      ),
      refund: {
        id: refund?.id ?? key,
        providerRefundId: refund?.id,
        userId: transaction.userId,
        transactionId: transaction.id,
        amount: (paidBack?.minor ?? intent?.amountMinor ?? 0) / 100,
        currency:
          paidBack?.currency ?? intent?.currency ?? transaction.currency,
        status,
        reason: reason ?? t("reason.requestedByCustomer"),
        createdAt,
        updatedAt: new Date(),
      },
    });
  } catch (error) {
    logger.error("Whop ordinary refund failed", {
      paymentId,
      error: parseError(error),
    });
    return providerError();
  }
}
