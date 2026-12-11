/**
 * Voids a supplier bill that never reached the ledger (DRAFT or RECEIVED):
 * a bill entered twice, for the wrong order or with wrong lines that a
 * PO link keeps from being edited. The row stays as VOIDED with who, when
 * and why; it no longer counts as billed, so the order quantities are free
 * for the correct bill. Approved bills are corrected with a supplier credit
 * note instead.
 */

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

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { bankStatementLines } from "@/finance/bank/db";
import { getBillPaymentsSubquery } from "@/finance/document-balance";
import { refreshPurchaseOrderBilling } from "@/purchasing/order/three-way-match";

import { paymentBills } from "../../../db";
import { BillStatus } from "../../../enum";
import type { BillVoidRequest, BillVoidResponse } from "./definition";
import { scopedTranslation } from "./i18n";

export class BillVoidRepository {
  static async voidBill(
    billId: string,
    data: BillVoidRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<BillVoidResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const reason = data.reason.trim();
    if (!reason || reason.length > 500) {
      return fail({
        message: t("errors.validation.description"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    try {
      const [observed] = await db
        .select({ companyId: paymentBills.companyId })
        .from(paymentBills)
        .where(eq(paymentBills.id, billId));
      const companyId = observed?.companyId;
      if (!companyId) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }

      return await db.transaction(async (tx) => {
        const [bill] = await tx
          .select({
            status: paymentBills.status,
            journalEntryId: paymentBills.journalEntryId,
            purchaseOrderId: paymentBills.purchaseOrderId,
            currency: paymentBills.currency,
          })
          .from(paymentBills)
          .where(
            and(
              eq(paymentBills.id, billId),
              eq(paymentBills.companyId, companyId),
            ),
          )
          .for("update");
        if (!bill) {
          return fail({
            message: t("errors.notFound.description"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        if (
          (bill.status !== BillStatus.DRAFT &&
            bill.status !== BillStatus.RECEIVED) ||
          bill.journalEntryId
        ) {
          return fail({
            message: t("notVoidable"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        // Money matched to the bill (payment, split, supplier credit or a
        // bank line holding it as its document) must be undone first.
        const payments = getBillPaymentsSubquery(tx, companyId, bill.currency);
        const [paid] = await tx
          .select({ paid: payments.paid })
          .from(payments)
          .where(sql`${payments.billId} = ${billId}`);
        const [bankLink] = await tx
          .select({ id: bankStatementLines.id })
          .from(bankStatementLines)
          .where(
            and(
              eq(bankStatementLines.companyId, companyId),
              eq(bankStatementLines.supplierBillId, billId),
            ),
          )
          .limit(1);
        if (Number(paid?.paid ?? 0) !== 0 || bankLink) {
          return fail({
            message: t("hasPayments"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        const voidedAt = new Date();
        await tx
          .update(paymentBills)
          .set({
            status: BillStatus.VOIDED,
            updatedAt: voidedAt,
            metadata: sql`coalesce(${paymentBills.metadata}, '{}'::jsonb) || ${JSON.stringify(
              {
                voided: {
                  at: voidedAt.toISOString(),
                  byUserId: userId,
                  reason,
                },
              },
            )}::jsonb`,
          })
          .where(eq(paymentBills.id, billId));

        if (bill.purchaseOrderId) {
          await refreshPurchaseOrderBilling(tx, {
            companyId,
            poId: bill.purchaseOrderId,
          });
        }

        logger.info("AP bill voided", {
          billId,
          companyId,
          from: bill.status,
          purchaseOrderId: bill.purchaseOrderId,
        });
        return success({ status: BillStatus.VOIDED, voidedAt });
      });
    } catch (error) {
      logger.error("Failed to void AP bill", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
