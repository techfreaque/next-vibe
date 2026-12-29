/**
 * Expire Pending Payments - Repository
 * Server-only.
 */

import "server-only";

import { and, count, eq, lt } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { paymentTransactions } from "../db";
import { PaymentStatus } from "../enum";
import { voidAbandonedCheckoutDrafts } from "../invoice/shared/checkout-drafts";
import type {
  PaymentExpirePendingRequestOutput,
  PaymentExpirePendingResponseOutput,
} from "./definition";
import type { PaymentExpirePendingT } from "./i18n";

const HOUR_MS = 60 * 60 * 1000;

export class PaymentExpirePendingRepository {
  static async expire(
    data: PaymentExpirePendingRequestOutput,
    logger: EndpointLogger,
    t: PaymentExpirePendingT,
    now: Date = new Date(),
  ): Promise<ResponseType<PaymentExpirePendingResponseOutput>> {
    const cutoff = new Date(now.getTime() - data.olderThanHours * HOUR_MS);
    // PROCESSING stays: a delayed method (bank transfer, PayPal) still settles.
    const stale = and(
      eq(paymentTransactions.status, PaymentStatus.PENDING),
      lt(paymentTransactions.createdAt, cutoff),
    );
    try {
      if (data.dryRun) {
        const [row] = await db
          .select({ value: count() })
          .from(paymentTransactions)
          .where(stale);
        return success({
          expiredCount: row?.value ?? 0,
          dryRunApplied: true,
        });
      }
      const expired = await db.transaction(async (tx) => {
        const rows = await tx
          .update(paymentTransactions)
          .set({ status: PaymentStatus.EXPIRED, updatedAt: now })
          .where(stale)
          .returning({
            id: paymentTransactions.id,
            checkoutId: paymentTransactions.providerSessionId,
          });
        // Their checkout drafts never become invoices
        const voided = await voidAbandonedCheckoutDrafts(
          tx,
          rows.flatMap((row) => (row.checkoutId ? [row.checkoutId] : [])),
          now,
        );
        return { rows, voided };
      });
      if (expired.rows.length > 0) {
        logger.info("Expired stale pending payments", {
          count: expired.rows.length,
          voidedDrafts: expired.voided.length,
          olderThanHours: data.olderThanHours,
        });
      }
      return success({
        expiredCount: expired.rows.length,
        dryRunApplied: false,
      });
    } catch (error) {
      logger.error("Failed to expire pending payments", parseError(error));
      return fail({
        message: t("post.errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
