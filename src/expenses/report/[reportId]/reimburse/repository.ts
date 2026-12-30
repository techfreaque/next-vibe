/**
 * Expense Report Reimburse Repository
 * OWNER/ADMIN/ACCOUNTANT pay a POSTED report back to the employee:
 * Dr employee payable / Cr bank for the reimbursable total
 * (EXPENSE_REIMBURSEMENT, source = report id). The payable is the account
 * the posting credited; foreign reports clear it at the posting rate and
 * book the realized FX difference.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import { lookupExchangeRate } from "@/chart-of-accounts/exchange-rates/ecb";
import { postJournalEntry } from "@/chart-of-accounts/shared/auto-post";
import { accountingCalendarDay } from "@/chart-of-accounts/shared/calendar-date";
import {
  findOpenPeriod,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import { buildSettlementLines } from "@/payment/settlement";

import { expenseReports } from "../../../db";
import { ExpenseReportStatus } from "../../../enum";
import { expensesFail } from "../../../shared/access";
import {
  summaryResult,
  withReportForWrite,
  wrongStatus,
} from "../../../shared/actions";
import { isoDay } from "../../../shared/endpoint-basics";
import { isCompanyAccount, REIMBURSE_SUBTYPES } from "../../../shared/posting";
import { toCents } from "../../../shared/report";
import type {
  ExpenseReportReimburseRequestOutput,
  ExpenseReportReimburseResponseOutput,
} from "./definition";

export class ExpenseReportReimburseRepository {
  static async run(
    reportId: string,
    data: ExpenseReportReimburseRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ExpenseReportReimburseResponseOutput>> {
    return withReportForWrite(
      reportId,
      userId,
      logger,
      locale,
      "reimburse",
      async (tx, access) => {
        const { report, rights, employee } = access;
        if (report.status !== ExpenseReportStatus.POSTED) {
          return wrongStatus(locale, report.status);
        }
        const cents = toCents(report.reimbursableTotal);
        if (cents <= 0) {
          return expensesFail(
            locale,
            "errors.nothingToReimburse",
            ErrorResponseTypes.CONFLICT,
          );
        }
        if (!rights.canReimburse) {
          return expensesFail(
            locale,
            "errors.notFinance",
            ErrorResponseTypes.FORBIDDEN,
          );
        }
        if (
          data.bankAccountId &&
          !(await isCompanyAccount(
            tx,
            report.companyId,
            data.bankAccountId,
            REIMBURSE_SUBTYPES,
          ))
        ) {
          return expensesFail(
            locale,
            "errors.bankAccountInvalid",
            ErrorResponseTypes.VALIDATION_ERROR,
          );
        }
        if (!report.journalEntryId) {
          return expensesFail(
            locale,
            "errors.posting",
            ErrorResponseTypes.CONFLICT,
          );
        }
        // Pay only against a posting that still stands.
        const [posted] = await tx
          .select({
            date: journalEntries.date,
            status: journalEntries.status,
            reversedById: journalEntries.reversedById,
          })
          .from(journalEntries)
          .where(
            and(
              eq(journalEntries.id, report.journalEntryId),
              eq(journalEntries.companyId, report.companyId),
            ),
          )
          .limit(1);
        if (
          !posted ||
          posted.status !== JournalEntryStatus.POSTED ||
          posted.reversedById
        ) {
          return expensesFail(
            locale,
            "errors.postingReversed",
            ErrorResponseTypes.CONFLICT,
          );
        }
        const [payable] = await tx
          .select({
            accountId: journalEntryLines.accountId,
            exchangeRate: journalEntryLines.exchangeRate,
          })
          .from(journalEntryLines)
          .innerJoin(
            accountNodes,
            eq(accountNodes.id, journalEntryLines.accountId),
          )
          .where(
            and(
              eq(journalEntryLines.journalEntryId, report.journalEntryId),
              eq(journalEntryLines.type, LineType.CREDIT),
              eq(accountNodes.subtype, AccountSubtype.EMPLOYEE_PAYABLE),
              eq(accountNodes.companyId, report.companyId),
            ),
          )
          .limit(1);
        if (!payable) {
          return expensesFail(
            locale,
            "errors.posting",
            ErrorResponseTypes.CONFLICT,
          );
        }

        const date = data.paidAt ?? accountingCalendarDay(new Date());
        if (isoDay(date) < isoDay(posted.date)) {
          return expensesFail(
            locale,
            "errors.paidBeforePosting",
            ErrorResponseTypes.VALIDATION_ERROR,
            { date: isoDay(posted.date) },
          );
        }
        if (!(await findOpenPeriod(tx, report.companyId, date))) {
          return expensesFail(
            locale,
            "errors.periodClosed",
            ErrorResponseTypes.CONFLICT,
            { date: isoDay(date) },
          );
        }
        const company = await lockLedgerCompany(tx, report.companyId);
        const functionalCurrency = (company?.currency ?? "EUR").toUpperCase();
        let historicalRate: number | undefined;
        let settlementRate: number | undefined;
        if (report.currency.toUpperCase() !== functionalCurrency) {
          historicalRate = payable.exchangeRate ?? undefined;
          settlementRate = (
            await lookupExchangeRate(
              tx,
              report.currency,
              functionalCurrency,
              date,
              report.companyId,
            )
          )?.rate;
          if (historicalRate === undefined || settlementRate === undefined) {
            return expensesFail(
              locale,
              "errors.posting",
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }
        }

        // Side "AP" = money goes out: debit the payable, credit bank/cash.
        const units = cents * 100;
        const lines = buildSettlementLines({
          side: "AP",
          currency: report.currency,
          functionalCurrency,
          controlAccountId: payable.accountId,
          bankOrCashSubtype: AccountSubtype.BANK,
          bankOrCashFallbackSubtype: AccountSubtype.CASH,
          bankOrCashAccountId: data.bankAccountId,
          cashUnits: units,
          controlUnits: units,
          historicalRate,
          settlementRate,
        });
        const paymentJournalEntryId = lines
          ? await postJournalEntry(
              {
                companyId: report.companyId,
                date,
                description: `Expense reimbursement ${report.reportNumber}: ${employee.name}`,
                sourceType: JournalSourceType.EXPENSE_REIMBURSEMENT,
                sourceId: report.id,
                postedByUserId: userId,
                lines,
                logger,
              },
              tx,
            )
          : null;
        if (!paymentJournalEntryId) {
          return expensesFail(
            locale,
            "errors.posting",
            ErrorResponseTypes.VALIDATION_ERROR,
          );
        }
        const now = new Date();
        await tx
          .update(expenseReports)
          .set({
            status: ExpenseReportStatus.PAID,
            paymentJournalEntryId,
            paidAt: report.paidAt ?? date,
            updatedAt: now,
          })
          .where(eq(expenseReports.id, report.id));
        logger.info("Expense report reimbursed", {
          reportId: report.id,
          paymentJournalEntryId,
        });
        return summaryResult(tx, report.id, locale);
      },
    );
  }
}
