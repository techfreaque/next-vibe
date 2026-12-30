import "server-only";

import { and, asc, eq, ne, sql } from "drizzle-orm";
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
} from "../db";
import { scopedTranslation } from "../i18n";
import {
  buildPayrollGlPreview,
  type PayrollBatchTotals,
  payrollEmployerCostCents,
  payrollPeople,
} from "../parser";
import {
  loadCompanyAccounts,
  loadPayrollMapping,
  toMappingAccounts,
} from "../shared";
import type { PayrollBatchRecord } from "./definition";

export class PayrollBatchRepository {
  static async get(
    batchId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PayrollBatchRecord>> {
    const { t } = scopedTranslation.scopedT(locale);
    const missing = fail({
      message: t("errors.notFound.description"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    try {
      const [row] = await db
        .select()
        .from(payrollImportBatches)
        .where(eq(payrollImportBatches.id, batchId))
        .limit(1);
      const access =
        row && (await getDocumentAccess(userId, { companyId: row.companyId }));
      if (!row || !access) {
        return missing;
      }

      const discrepantLines = row.isBalanced
        ? []
        : await db
            .select({
              employeeRef: payrollImportLines.employeeRef,
              lineDiscrepancyCents: payrollImportLines.lineDiscrepancyCents,
            })
            .from(payrollImportLines)
            .where(
              and(
                eq(payrollImportLines.batchId, batchId),
                ne(payrollImportLines.lineDiscrepancyCents, 0),
              ),
            )
            .orderBy(payrollImportLines.employeeRef)
            .limit(20);
      const personLines = access.canManage
        ? await db
            .select({
              employeeRef: payrollImportLines.employeeRef,
              grossCents: payrollImportLines.grossCents,
              employerSocialCents: payrollImportLines.employerSocialCents,
              employerHealthCents: payrollImportLines.employerHealthCents,
              netPayableCents: payrollImportLines.netPayableCents,
            })
            .from(payrollImportLines)
            .where(
              and(
                eq(payrollImportLines.batchId, batchId),
                eq(payrollImportLines.companyId, row.companyId),
              ),
            )
            .orderBy(payrollImportLines.employeeRef)
        : [];
      const payments = await db
        .select({
          id: payrollPayments.id,
          recipient: payrollPayments.recipient,
          amountCents: payrollPayments.amountCents,
          bankLineId: payrollPayments.bankLineId,
          bankBookedDate: bankStatementLines.bookedDate,
          bankCounterparty: sql<
            string | null
          >`coalesce(${bankStatementLines.counterparty}, ${bankStatementLines.description})`,
        })
        .from(payrollPayments)
        .leftJoin(
          bankStatementLines,
          and(
            eq(bankStatementLines.id, payrollPayments.bankLineId),
            eq(bankStatementLines.companyId, row.companyId),
          ),
        )
        .where(eq(payrollPayments.batchId, batchId))
        .orderBy(asc(payrollPayments.recordedAt), asc(payrollPayments.id));
      const employerCostCents = payrollEmployerCostCents({
        grossCents: row.totalGrossCents,
        employerSocialCents: row.totalEmployerSocialCents,
        employerHealthCents: row.totalEmployerHealthCents,
      });
      const totals: PayrollBatchTotals = {
        employeeCount: row.employeeCount,
        totalGrossCents: row.totalGrossCents,
        totalEmployerSocialCents: row.totalEmployerSocialCents,
        totalEmployerHealthCents: row.totalEmployerHealthCents,
        totalEmployeeSocialCents: row.totalEmployeeSocialCents,
        totalEmployeeHealthCents: row.totalEmployeeHealthCents,
        totalIncomeTaxCents: row.totalIncomeTaxCents,
        totalOtherDeductionsCents: row.totalOtherDeductionsCents,
        totalNetPayableCents: row.totalNetPayableCents,
        totalEmployerCostCents: employerCostCents,
        totalDebitsCents: employerCostCents,
        totalCreditsCents:
          row.totalNetPayableCents +
          row.totalIncomeTaxCents +
          row.totalEmployeeSocialCents +
          row.totalEmployerSocialCents +
          row.totalEmployeeHealthCents +
          row.totalEmployerHealthCents +
          row.totalOtherDeductionsCents,
        isBalanced: row.isBalanced,
        discrepancyCents: row.discrepancyCents,
        unbalancedLineCount: 0,
      };
      const mapping = toMappingAccounts(
        await loadPayrollMapping(db, row.companyId),
      );
      const legs =
        row.status === "RECONCILED" && mapping
          ? buildPayrollGlPreview({ totals, mapping }).legs
          : [];
      const accountById = await loadCompanyAccounts(
        db,
        row.companyId,
        legs.map((leg) => leg.accountId),
      );
      return success({
        ...row,
        companyName: access.companyName,
        canManage: access.canManage,
        mappingConfigured: mapping !== null,
        people: payrollPeople(personLines),
        payments: access.canManage ? payments : [],
        paidCents: payments.reduce(
          (total, payment) => total + payment.amountCents,
          0,
        ),
        discrepantLines,
        glPreview: legs.map((leg) => {
          const account = accountById.get(leg.accountId);
          return {
            legKey: leg.legKey,
            side: leg.side,
            accountCode: account?.code ?? null,
            accountName: account?.name ?? null,
            amountCents: leg.amountCents,
          };
        }),
      });
    } catch (error) {
      logger.error("Failed to load payroll batch", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
