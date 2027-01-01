/**
 * Expense Report Post Repository
 * OWNER/ADMIN/ACCOUNTANT book an APPROVED report in one balanced entry
 * (EXPENSE_REPORT, source = report id) inside an open period. Line
 * dimensions are carried onto their debit lines. A report the company paid
 * in full has nothing to reimburse and is closed (PAID) right away.
 */

import "server-only";

import { and, asc, eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { accountingDimensions } from "@/chart-of-accounts/dimensions/db";
import { AccountSubtype, JournalSourceType } from "@/chart-of-accounts/enum";
import { postJournalEntry } from "@/chart-of-accounts/shared/auto-post";
import {
  companyBookingDay,
  findOpenPeriod,
} from "@/chart-of-accounts/shared/ledger-write";
import { loadTaxAccounts } from "@/chart-of-accounts/shared/tax-accounts";
import { companies } from "@/companies/db";
import { getCompanyTaxRegime } from "@/tax/regime/policy";

import { expenseLines, expenseReports } from "../../../db";
import { ExpensePaidBy, ExpenseReportStatus } from "../../../enum";
import { expensesFail } from "../../../shared/access";
import {
  summaryResult,
  withReportForWrite,
  wrongStatus,
} from "../../../shared/actions";
import { isoDay } from "../../../shared/endpoint-basics";
import {
  buildExpensePosting,
  COMPANY_PAID_SUBTYPES,
  findSubtypeAccount,
  isCompanyAccount,
  writeLineDimensions,
} from "../../../shared/posting";
import { refreshReportTotals } from "../../../shared/report";
import type {
  ExpenseReportPostRequestOutput,
  ExpenseReportPostResponseOutput,
} from "./definition";

export class ExpenseReportPostRepository {
  static async run(
    reportId: string,
    data: ExpenseReportPostRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ExpenseReportPostResponseOutput>> {
    return withReportForWrite(
      reportId,
      userId,
      logger,
      locale,
      "post",
      async (tx, access) => {
        const { report, rights, employee } = access;
        if (report.status !== ExpenseReportStatus.APPROVED) {
          return wrongStatus(locale, report.status);
        }
        if (!rights.canPost) {
          return expensesFail(
            locale,
            "errors.notFinance",
            ErrorResponseTypes.FORBIDDEN,
          );
        }
        const lines = await tx
          .select()
          .from(expenseLines)
          .where(eq(expenseLines.reportId, report.id))
          .orderBy(asc(expenseLines.sortOrder), asc(expenseLines.id));
        if (lines.length === 0) {
          return expensesFail(
            locale,
            "errors.noLines",
            ErrorResponseTypes.VALIDATION_ERROR,
          );
        }
        const totals = await refreshReportTotals(tx, report.id);
        // A dimension archived since the line was added takes no postings.
        const dimensionIds = [
          ...new Set(lines.flatMap((line) => line.dimensionId ?? [])),
        ];
        if (dimensionIds.length > 0) {
          const active = await tx
            .select({ id: accountingDimensions.id })
            .from(accountingDimensions)
            .where(
              and(
                inArray(accountingDimensions.id, dimensionIds),
                eq(accountingDimensions.companyId, report.companyId),
                eq(accountingDimensions.isActive, true),
              ),
            );
          if (active.length !== dimensionIds.length) {
            return expensesFail(
              locale,
              "errors.dimensionInvalid",
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }
        }

        const date =
          data.postingDate ?? (await companyBookingDay(tx, report.companyId));
        if (!(await findOpenPeriod(tx, report.companyId, date))) {
          return expensesFail(
            locale,
            "errors.periodClosed",
            ErrorResponseTypes.CONFLICT,
            { date: isoDay(date) },
          );
        }

        let employeePayableAccountId: string | null = null;
        if (totals.reimbursableCents > 0) {
          employeePayableAccountId = await findSubtypeAccount(
            tx,
            report.companyId,
            AccountSubtype.EMPLOYEE_PAYABLE,
          );
          if (!employeePayableAccountId) {
            return expensesFail(
              locale,
              "errors.employeePayableMissing",
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }
        }

        const companyPaid = lines.some(
          (line) => line.paidBy === ExpensePaidBy.COMPANY,
        );
        if (companyPaid) {
          if (!data.companyPaidAccountId) {
            return expensesFail(
              locale,
              "errors.companyPaidAccountRequired",
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }
          if (
            !(await isCompanyAccount(
              tx,
              report.companyId,
              data.companyPaidAccountId,
              COMPANY_PAID_SUBTYPES,
            ))
          ) {
            return expensesFail(
              locale,
              "errors.companyPaidAccountInvalid",
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }
        }

        const regime = await getCompanyTaxRegime(tx, report.companyId, date);
        // VAT on a receipt in a foreign currency was charged abroad: it is
        // not domestic input VAT and stays in the expense (a foreign refund
        // claim is a separate procedure).
        const [company] = await tx
          .select({ currency: companies.currency })
          .from(companies)
          .where(eq(companies.id, report.companyId))
          .limit(1);
        const domesticReceipts =
          !company?.currency || company.currency === report.currency;
        const taxAccounts = await loadTaxAccounts(tx, report.companyId);
        const posting = buildExpensePosting({
          currency: report.currency,
          lines,
          employeeName: employee.name,
          employeePayableAccountId,
          companyPaidAccountId: companyPaid
            ? (data.companyPaidAccountId ?? null)
            : null,
          inputVatDeductible: !regime.exempt && domesticReceipts,
          taxAccount: taxAccounts?.purchaseTax,
        });
        const journalEntryId = posting
          ? await postJournalEntry(
              {
                companyId: report.companyId,
                date,
                description: `Expense report ${report.reportNumber}: ${employee.name}`,
                sourceType: JournalSourceType.EXPENSE_REPORT,
                sourceId: report.id,
                postedByUserId: userId,
                lines: posting.lines,
                logger,
              },
              tx,
            )
          : null;
        if (!posting || !journalEntryId) {
          return expensesFail(
            locale,
            "errors.posting",
            ErrorResponseTypes.VALIDATION_ERROR,
          );
        }
        await writeLineDimensions(
          tx,
          report.companyId,
          journalEntryId,
          posting.dimensionTargets,
          userId,
        );

        const now = new Date();
        const settled = totals.reimbursableCents === 0;
        await tx
          .update(expenseReports)
          .set({
            status: settled
              ? ExpenseReportStatus.PAID
              : ExpenseReportStatus.POSTED,
            journalEntryId,
            postedAt: now,
            ...(settled ? { paidAt: now } : {}),
            updatedAt: now,
          })
          .where(eq(expenseReports.id, report.id));
        logger.info("Expense report posted", {
          reportId: report.id,
          journalEntryId,
          settled,
        });
        return summaryResult(tx, report.id, locale);
      },
    );
  }
}
