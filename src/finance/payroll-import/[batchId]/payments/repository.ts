import "server-only";

import { and, eq, gte, sql } from "drizzle-orm";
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

import { bankStatementLines } from "@/finance/bank/db";
import { getDocumentAccess } from "@/finance/document-company-scope";

import {
  payrollImportBatches,
  payrollImportLines,
  payrollPayments,
} from "../../db";
import { scopedTranslation } from "../../i18n";
import {
  parseMajorToCents,
  PAYROLL_PERSON_PREFIX,
  payrollPaymentAmounts,
} from "../../parser";
import { remainingPayrollPayment } from "./balance";
import type definition from "./definition";

export class PayrollPaymentsRepository {
  static async save(
    batchId: string,
    data: (typeof definition.POST)["types"]["RequestOutput"],
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<
    ResponseType<(typeof definition.POST)["types"]["ResponseOutput"]>
  > {
    const { t } = scopedTranslation.scopedT(locale);
    const missing = fail({
      message: t("errors.notFound.description"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    const conflict = fail({
      message: t("payments.conflict"),
      errorType: ErrorResponseTypes.CONFLICT,
    });
    const saved = success({ savedBatchId: batchId });

    try {
      const [scope] = await db
        .select({ companyId: payrollImportBatches.companyId })
        .from(payrollImportBatches)
        .where(eq(payrollImportBatches.id, batchId));
      if (
        !scope ||
        !(await getDocumentAccess(userId, { companyId: scope.companyId }))
          ?.canManage
      ) {
        return missing;
      }
      return await db.transaction(async (tx) => {
        // Serialize payments and reversals against the same batch.
        const [batch] = await tx
          .select()
          .from(payrollImportBatches)
          .where(
            and(
              eq(payrollImportBatches.id, batchId),
              eq(payrollImportBatches.companyId, scope.companyId),
            ),
          )
          .for("update");
        if (!batch) {
          return missing;
        }
        const byId = and(
          eq(payrollPayments.id, data.paymentId),
          eq(payrollPayments.batchId, batchId),
        );
        if (data.undo) {
          await tx.delete(payrollPayments).where(byId);
          return saved;
        }
        const { recipient, amountCents, bankLineId } = data;
        if (
          !recipient ||
          !amountCents ||
          !batch.isBalanced ||
          batch.status === "REVERSED"
        ) {
          return conflict;
        }
        const payments = await tx
          .select()
          .from(payrollPayments)
          .where(eq(payrollPayments.batchId, batchId));
        const prior = payments.find((payment) => payment.id === data.paymentId);
        if (prior) {
          return prior.recipient === recipient &&
            prior.amountCents === amountCents &&
            prior.bankLineId === (bankLineId ?? null)
            ? saved
            : conflict;
        }
        const amounts = payrollPaymentAmounts(batch);
        const person = recipient.startsWith(PAYROLL_PERSON_PREFIX);
        const [personTotal] = person
          ? await tx
              .select({
                cents:
                  sql<number>`coalesce(sum(${payrollImportLines.netPayableCents}), 0)`.mapWith(
                    Number,
                  ),
              })
              .from(payrollImportLines)
              .where(
                and(
                  eq(payrollImportLines.batchId, batchId),
                  eq(payrollImportLines.companyId, batch.companyId),
                  eq(
                    payrollImportLines.employeeRef,
                    recipient.slice(PAYROLL_PERSON_PREFIX.length),
                  ),
                ),
              )
          : [];
        const due =
          Object.entries(amounts).find(([key]) => key === recipient)?.[1] ??
          personTotal?.cents ??
          0;
        if (
          amountCents >
          remainingPayrollPayment(
            recipient,
            due,
            amounts.NET_WAGES_PAYABLE,
            payments,
          )
        ) {
          return conflict;
        }
        if (bankLineId) {
          const [line] = await tx
            .select({ amount: bankStatementLines.amount })
            .from(bankStatementLines)
            .where(
              and(
                eq(bankStatementLines.id, bankLineId),
                eq(bankStatementLines.companyId, batch.companyId),
                eq(bankStatementLines.currency, batch.currency),
                gte(bankStatementLines.bookedDate, `${batch.payrollPeriod}-01`),
              ),
            );
          if (
            !line ||
            parseMajorToCents(-Number(line.amount)) !== amountCents
          ) {
            return conflict;
          }
        }
        const [inserted] = await tx
          .insert(payrollPayments)
          .values({
            id: data.paymentId,
            batchId,
            recipient,
            amountCents,
            bankLineId,
            recordedByUserId: userId,
          })
          .onConflictDoNothing()
          .returning({ id: payrollPayments.id });
        return inserted ? saved : conflict;
      });
    } catch (error) {
      logger.error("Failed to record payroll payment", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
