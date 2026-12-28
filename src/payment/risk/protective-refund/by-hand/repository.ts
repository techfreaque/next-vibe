/**
 * Books a refund an admin sent from the crypto wallet. NOWPayments has no
 * refund call, so a protective case cannot carry it out: this records what was
 * sent, revokes the credits and closes the case the way a provider refund
 * does. Sends no money.
 */

import "server-only";

import { and, eq, inArray, ne, sql } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { paymentRefunds, paymentTransactions } from "../../../db";
import { PaymentProvider } from "../../../enum";
import { decimalToMinor } from "../../../money";
import {
  manuallyBookableRefundStatuses,
  protectiveRefundPayments,
} from "../db";
import { reconcileProtectiveRefund } from "../engine";
import type { ProtectiveRefundT } from "../i18n";
import { maybeSendCompletedProtectiveRefund } from "../send-mail";
import type {
  RefundedByHandRequest,
  RefundedByHandResponse,
} from "./definition";

export async function recordRefundByHand(
  { paymentId, amount, reference }: RefundedByHandRequest,
  actor: JwtPrivatePayloadType,
  logger: EndpointLogger,
  t: ProtectiveRefundT,
): Promise<ResponseType<RefundedByHandResponse>> {
  const refuse = (
    message: Parameters<ProtectiveRefundT>[0],
  ): ResponseType<RefundedByHandResponse> =>
    fail({ message: t(message), errorType: ErrorResponseTypes.CONFLICT });
  try {
    const amountMinor = decimalToMinor(amount);
    if (!amountMinor) {
      return refuse("byHand.tooMuch");
    }

    const claim = await db.transaction(async (tx) => {
      // A reference can be claimed before reconciliation writes its refund row.
      await tx.execute(
        sql`select pg_advisory_xact_lock(hashtext(${`crypto-refund:${reference}`}))`,
      );
      const [payment] = await tx
        .select({
          amount: paymentTransactions.amount,
          currency: paymentTransactions.currency,
          receipts: protectiveRefundPayments.receipts,
        })
        .from(protectiveRefundPayments)
        .innerJoin(
          paymentTransactions,
          eq(paymentTransactions.id, protectiveRefundPayments.paymentId),
        )
        .where(
          and(
            eq(protectiveRefundPayments.paymentId, paymentId),
            eq(paymentTransactions.provider, PaymentProvider.NOWPAYMENTS),
          ),
        );
      if (!payment) {
        return fail({
          message: t("byHand.notOpen"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      if (amountMinor > (decimalToMinor(payment.amount) ?? 0)) {
        return fail({
          message: t("byHand.tooMuch"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const prior = payment.receipts?.find(
        (receipt) => receipt.refundId === reference,
      );
      if (prior?.recordedBy && prior.amountMinor === amountMinor) {
        return success({
          currency: payment.currency,
          adminId: prior.recordedBy,
        });
      }
      const [claimed] = await tx
        .select({ id: protectiveRefundPayments.paymentId })
        .from(protectiveRefundPayments)
        .where(
          and(
            ne(protectiveRefundPayments.paymentId, paymentId),
            sql`${protectiveRefundPayments.receipts}::jsonb @> ${JSON.stringify([{ refundId: reference }])}::jsonb`,
          ),
        )
        .limit(1);
      const [usedElsewhere] = await tx
        .select({ id: paymentRefunds.id })
        .from(paymentRefunds)
        .where(
          and(
            eq(paymentRefunds.providerRefundId, reference),
            ne(paymentRefunds.transactionId, paymentId),
          ),
        )
        .limit(1);
      if (claimed || usedElsewhere) {
        return fail({
          message: t("byHand.referenceUsed"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const [booked] = await tx
        .update(protectiveRefundPayments)
        .set({
          status: "confirmed",
          confirmedAmountMinor: amountMinor,
          confirmedCurrency: payment.currency,
          receipts: [
            {
              refundId: reference,
              amountMinor,
              currency: payment.currency,
              refundedAt: new Date().toISOString(),
              recordedBy: actor.id,
            },
          ],
        })
        .where(
          and(
            eq(protectiveRefundPayments.paymentId, paymentId),
            inArray(
              protectiveRefundPayments.status,
              manuallyBookableRefundStatuses,
            ),
          ),
        )
        .returning({ paymentId: protectiveRefundPayments.paymentId });
      if (!booked) {
        return fail({
          message: t("byHand.notOpen"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      return success({ currency: payment.currency, adminId: actor.id });
    });
    if (!claim.success) {
      return claim;
    }
    const { currency, adminId } = claim.data;
    const [admin] = await db
      .select({ name: users.publicName })
      .from(users)
      .where(eq(users.id, adminId));
    const result = await reconcileProtectiveRefund(paymentId, logger);
    if (result) {
      await maybeSendCompletedProtectiveRefund(result, logger);
    }
    logger.info("Protective refund recorded by hand", {
      paymentId,
      amountMinor,
      currency,
      recordedBy: adminId,
    });
    return success({
      bookedAmount: amount,
      currency,
      bookedReference: reference,
      recordedBy: admin?.name ?? adminId,
      complete: result?.complete ?? false,
    });
  } catch (error) {
    logger.error("Refund sent by hand could not be recorded", {
      paymentId,
      error: parseError(error),
    });
    return fail({
      message: t("byHand.notSaved"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}
