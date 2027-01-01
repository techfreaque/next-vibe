/**
 * NOWPayments Reconcile - Repository
 * Server-only.
 */

import "server-only";

import {
  and,
  desc,
  eq,
  gt,
  inArray,
  isNotNull,
  not,
  notExists,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { paymentAccountingCaptureRetries } from "../../../accounting/capture-retry/db";
import { PaymentAccountingCaptureRepository } from "../../../accounting/capture-retry/repository";
import { paymentAccountingPostings } from "../../../accounting/db";
import { paymentTransactions } from "../../../db";
import { PaymentProvider, PaymentStatus } from "../../../enum";
import { isErpInvoiceTransaction } from "../../../invoice/shared/online-payment";
import { PaymentRepository } from "../../../repository";
import {
  registerManualPartialCredits,
  sendPendingPartialCreditNotices,
  settleManualPartialCredits,
  settleNowPaymentsPartialCredit,
} from "../partial-credit";
import { readNowPaymentsRecords } from "../payment-record";
import { NOWPaymentsProvider } from "../repository";
import type {
  NowPaymentsReconcileRequestOutput,
  NowPaymentsReconcileResponseOutput,
} from "./definition";
import type { NowPaymentsReconcileT } from "./i18n";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Unsettled states a late or missed payment can still complete. */
const OPEN_STATUSES = [
  PaymentStatus.PENDING,
  PaymentStatus.PROCESSING,
  PaymentStatus.EXPIRED,
  PaymentStatus.FAILED,
];

export class NowPaymentsReconcileRepository {
  /**
   * Paid checkouts without a sale in the books, of any age. A credited partial
   * payment has no "finished" delivery, and a delivery the capture skipped
   * leaves no retry row, so neither reaches the books on its own.
   */
  private static async bookMissingSales(
    provider: NOWPaymentsProvider,
    limit: number,
    logger: EndpointLogger,
    locale: CountryLanguage,
    signal?: AbortSignal,
  ): Promise<{ checked: number; booked: number; failed: number }> {
    const counts = { checked: 0, booked: 0, failed: 0 };
    if (!(await PaymentAccountingCaptureRepository.captureEnabled())) {
      return counts;
    }
    const retries = paymentAccountingCaptureRetries;
    const rows = await db
      .select({
        id: paymentTransactions.id,
        invoiceId: paymentTransactions.providerSessionId,
        paymentId: paymentTransactions.providerPaymentIntentId,
      })
      .from(paymentTransactions)
      .where(
        and(
          eq(paymentTransactions.provider, PaymentProvider.NOWPAYMENTS),
          eq(paymentTransactions.status, PaymentStatus.SUCCEEDED),
          isNotNull(paymentTransactions.providerSessionId),
          isNotNull(paymentTransactions.providerPaymentIntentId),
          not(isErpInvoiceTransaction),
          notExists(
            db
              .select({ id: paymentAccountingPostings.id })
              .from(paymentAccountingPostings)
              .where(
                and(
                  eq(
                    paymentAccountingPostings.transactionId,
                    paymentTransactions.id,
                  ),
                  eq(paymentAccountingPostings.sourceKind, "sale"),
                ),
              ),
          ),
          // The retry task owns a delivery once it has a row.
          notExists(
            db
              .select({ id: retries.id })
              .from(retries)
              .where(
                and(
                  eq(retries.provider, PaymentProvider.NOWPAYMENTS),
                  sql`split_part(${retries.providerEventId}, '_', 1) = ${paymentTransactions.providerPaymentIntentId}`,
                ),
              ),
          ),
        ),
      )
      .orderBy(desc(paymentTransactions.createdAt))
      .limit(limit);
    for (const row of rows) {
      if (
        signal?.aborted ||
        provider.paymentReadsDown ||
        !row.invoiceId ||
        !row.paymentId
      ) {
        break;
      }
      counts.checked += 1;
      const fetched = await provider.fetchPaymentEvent(
        row.paymentId,
        row.invoiceId,
        logger,
        locale,
        signal,
      );
      if (!fetched.success) {
        counts.failed += 1;
        continue;
      }
      const { event, body } = fetched.data;
      const result = await PaymentAccountingCaptureRepository.captureOnDelivery(
        PaymentProvider.NOWPAYMENTS,
        body,
        // The checkout is settled, also when the provider still says partial.
        { ...event, type: "checkout.session.completed" },
        logger,
        locale,
      );
      if (result.kind === "posted") {
        counts.booked += 1;
        logger.info("Missing crypto sale booked", { transactionId: row.id });
      } else {
        counts.failed += 1;
      }
    }
    return counts;
  }

  static async reconcile(
    data: NowPaymentsReconcileRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
    t: NowPaymentsReconcileT,
    now: Date = new Date(),
    signal?: AbortSignal,
  ): Promise<ResponseType<NowPaymentsReconcileResponseOutput>> {
    const failed = (): ErrorResponseType =>
      fail({
        message: t("post.errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    try {
      const rows = await db
        .select({
          id: paymentTransactions.id,
          status: paymentTransactions.status,
          invoiceId: paymentTransactions.providerSessionId,
          paymentId: paymentTransactions.providerPaymentIntentId,
          metadata: paymentTransactions.metadata,
        })
        .from(paymentTransactions)
        .where(
          and(
            eq(paymentTransactions.provider, PaymentProvider.NOWPAYMENTS),
            inArray(paymentTransactions.status, OPEN_STATUSES),
            isNotNull(paymentTransactions.providerSessionId),
            isNotNull(paymentTransactions.providerPaymentIntentId),
            gt(
              paymentTransactions.createdAt,
              new Date(now.getTime() - data.lookbackDays * DAY_MS),
            ),
          ),
        )
        .orderBy(desc(paymentTransactions.createdAt))
        .limit(data.limit);

      if (data.dryRun) {
        return success({
          checkedCount: rows.length,
          updatedCount: 0,
          failedCount: 0,
          dryRunApplied: true,
        });
      }

      const provider = new NOWPaymentsProvider();
      let updatedCount = 0;
      let failedCount = 0;
      if (signal?.aborted) {
        return failed();
      }
      if (!(await registerManualPartialCredits())) {
        logger.error(
          "Could not link configured NOWPayments manual credit receipts",
        );
        failedCount += 1;
      }
      for (const [index, row] of rows.entries()) {
        if (provider.paymentReadsDown) {
          // The next hourly run reads them again.
          logger.info("NOWPayments is down, the other payments wait", {
            waiting: rows.length - index,
          });
          break;
        }
        if (!row.invoiceId || !row.paymentId) {
          continue;
        }
        const paymentIds = new Set([row.paymentId]);
        for (const [paymentId, payment] of Object.entries(
          readNowPaymentsRecords(row.metadata),
        )) {
          if (payment.status === "partially_paid") {
            paymentIds.add(paymentId);
          }
        }
        let credited = false;
        const verifiedEvents = [];
        for (const paymentId of paymentIds) {
          if (signal?.aborted) {
            return failed();
          }
          const fetched = await provider.fetchPaymentEvent(
            paymentId,
            row.invoiceId,
            logger,
            locale,
            signal,
          );
          if (signal?.aborted) {
            return failed();
          }
          if (!fetched.success) {
            failedCount += 1;
            continue;
          }
          const processed = await PaymentRepository.processVerifiedEvent(
            fetched.data.event,
            fetched.data.body,
            locale,
            logger,
            PaymentProvider.NOWPAYMENTS,
          );
          if (!processed.success) {
            failedCount += 1;
            continue;
          }
          verifiedEvents.push(fetched.data.event);
        }
        // Record all current provider statuses first. A completed payment on
        // this invoice can arrive under a different provider payment ID.
        if (verifiedEvents.length === paymentIds.size) {
          for (const event of verifiedEvents) {
            const partial = await settleNowPaymentsPartialCredit(
              event,
              locale,
              logger,
            );
            failedCount += partial === "failed" ? 1 : 0;
            credited ||= partial === "credited";
          }
        }
        const [after] = await db
          .select({ status: paymentTransactions.status })
          .from(paymentTransactions)
          .where(eq(paymentTransactions.id, row.id))
          .limit(1);
        if (after && after.status !== row.status) {
          updatedCount += 1;
          logger.info("NOWPayments checkout reconciled", {
            transactionId: row.id,
            from: row.status,
            to: after.status,
          });
        } else if (credited) {
          updatedCount += 1;
        }
      }
      if (signal?.aborted) {
        return failed();
      }
      await settleManualPartialCredits();
      const sales = await NowPaymentsReconcileRepository.bookMissingSales(
        provider,
        data.limit,
        logger,
        locale,
        signal,
      );
      updatedCount += sales.booked;
      failedCount += sales.failed;
      if (signal?.aborted) {
        return failed();
      }
      failedCount += await sendPendingPartialCreditNotices(data.limit, logger);
      return success({
        checkedCount: rows.length + sales.checked,
        updatedCount,
        failedCount,
        dryRunApplied: false,
      });
    } catch (error) {
      logger.error(
        "Failed to reconcile NOWPayments payments",
        parseError(error),
      );
      return failed();
    }
  }
}
