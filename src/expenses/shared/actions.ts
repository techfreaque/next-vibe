/**
 * Write helpers for expense reports: a locked transaction around one report
 * and the status changes
 *   DRAFT | REFUSED -> SUBMITTED (employee or OWNER/ADMIN/ACCOUNTANT)
 *   SUBMITTED -> APPROVED | REFUSED (manager or OWNER/ADMIN, never oneself)
 *   DRAFT | SUBMITTED | REFUSED | APPROVED -> CANCELLED
 * Posting and reimbursement live in their own repositories.
 */

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { expenseLines, type ExpenseReport, expenseReports } from "../db";
import { ExpenseReportStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import {
  expensesFail,
  expensesServerError,
  loadReportAccess,
  type ReportAccess,
} from "./access";
import { RECEIPT_REQUIRED_ABOVE } from "./definition-shared";
import {
  type ExpenseReportSummary,
  type ExpensesTransaction,
  readReportSummary,
  receiptCount,
  toCents,
} from "./report";

/** Run `work` on one report inside a transaction with the report row locked. */
export async function withReportForWrite<T>(
  reportId: string,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
  action: string,
  work: (
    tx: ExpensesTransaction,
    access: ReportAccess,
  ) => Promise<ResponseType<T>>,
): Promise<ResponseType<T>> {
  try {
    return await db.transaction(async (tx) => {
      const access = await loadReportAccess(
        reportId,
        userId,
        logger,
        locale,
        tx,
        true,
      );
      if (!access.success) {
        return access;
      }
      return await work(tx, access.data);
    });
  } catch (error) {
    logger.error(`Failed to ${action} expense report`, parseError(error));
    return expensesServerError(locale);
  }
}

/** `{ report }` for the response of every action. */
export async function summaryResult(
  tx: ExpensesTransaction,
  reportId: string,
  locale: CountryLanguage,
): Promise<ResponseType<{ report: ExpenseReportSummary }>> {
  const report = await readReportSummary(tx, reportId);
  return report ? success({ report }) : expensesServerError(locale);
}

export function wrongStatus(
  locale: CountryLanguage,
  status: ExpenseReport["status"],
): ResponseType<never> {
  const { t } = scopedTranslation.scopedT(locale);
  return expensesFail(
    locale,
    "errors.wrongStatus",
    ErrorResponseTypes.CONFLICT,
    {
      status: t(status),
    },
  );
}

/**
 * Lines and header may change: the report is DRAFT or REFUSED and the
 * caller is the employee or finance. A REFUSED report goes back to DRAFT.
 */
export async function requireEditable(
  tx: ExpensesTransaction,
  access: ReportAccess,
  locale: CountryLanguage,
): Promise<ResponseType<true>> {
  const { report, rights } = access;
  if (
    report.status !== ExpenseReportStatus.DRAFT &&
    report.status !== ExpenseReportStatus.REFUSED
  ) {
    return expensesFail(
      locale,
      "errors.notEditable",
      ErrorResponseTypes.CONFLICT,
    );
  }
  if (!rights.canEdit) {
    return rights.canWrite
      ? expensesFail(
          locale,
          "errors.notSelfService",
          ErrorResponseTypes.FORBIDDEN,
        )
      : expensesFail(
          locale,
          "errors.forbidden.description",
          ErrorResponseTypes.FORBIDDEN,
        );
  }
  if (report.status === ExpenseReportStatus.REFUSED) {
    await tx
      .update(expenseReports)
      .set({ status: ExpenseReportStatus.DRAFT, updatedAt: new Date() })
      .where(eq(expenseReports.id, report.id));
  }
  return success(true);
}

export type StatusAction = "submit" | "approve" | "refuse" | "cancel";

export async function changeReportStatus(
  action: StatusAction,
  reportId: string,
  reason: string | undefined,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<{ report: ExpenseReportSummary }>> {
  return withReportForWrite(
    reportId,
    userId,
    logger,
    locale,
    action,
    async (tx, access) => {
      const { report, rights } = access;
      const now = new Date();

      if (action === "submit") {
        if (
          report.status !== ExpenseReportStatus.DRAFT &&
          report.status !== ExpenseReportStatus.REFUSED
        ) {
          return wrongStatus(locale, report.status);
        }
        if (!rights.canSubmit) {
          return expensesFail(
            locale,
            rights.canWrite
              ? "errors.notSelfService"
              : "errors.forbidden.description",
            ErrorResponseTypes.FORBIDDEN,
          );
        }
        const lines = await tx
          .select({ amount: expenseLines.amount })
          .from(expenseLines)
          .where(eq(expenseLines.reportId, report.id));
        if (lines.length === 0) {
          return expensesFail(
            locale,
            "errors.noLines",
            ErrorResponseTypes.VALIDATION_ERROR,
          );
        }
        const needsReceipt = lines.some(
          (line) => toCents(line.amount) > RECEIPT_REQUIRED_ABOVE * 100,
        );
        if (
          needsReceipt &&
          (await receiptCount(tx, report.companyId, report.id)) === 0
        ) {
          return expensesFail(
            locale,
            "errors.receiptMissing",
            ErrorResponseTypes.VALIDATION_ERROR,
          );
        }
        await tx
          .update(expenseReports)
          .set({
            status: ExpenseReportStatus.SUBMITTED,
            submittedAt: now,
            refusedReason: null,
            approvedByUserId: null,
            approvedAt: null,
            updatedAt: now,
          })
          .where(eq(expenseReports.id, report.id));
      } else if (action === "approve" || action === "refuse") {
        if (rights.own) {
          return expensesFail(
            locale,
            "errors.selfApproval",
            ErrorResponseTypes.FORBIDDEN,
          );
        }
        if (report.status !== ExpenseReportStatus.SUBMITTED) {
          return wrongStatus(locale, report.status);
        }
        if (!rights.canDecide) {
          return expensesFail(
            locale,
            "errors.notApprover",
            ErrorResponseTypes.FORBIDDEN,
          );
        }
        if (action === "approve") {
          await tx
            .update(expenseReports)
            .set({
              status: ExpenseReportStatus.APPROVED,
              approvedByUserId: userId,
              approvedAt: now,
              updatedAt: now,
            })
            .where(eq(expenseReports.id, report.id));
        } else {
          const why = reason?.trim();
          if (!why) {
            return expensesFail(
              locale,
              "errors.refuseReason",
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }
          await tx
            .update(expenseReports)
            .set({
              status: ExpenseReportStatus.REFUSED,
              refusedReason: why,
              approvedByUserId: null,
              approvedAt: null,
              updatedAt: now,
            })
            .where(eq(expenseReports.id, report.id));
        }
      } else {
        if (!rights.canCancel) {
          return rights.canWrite &&
            (report.status === ExpenseReportStatus.POSTED ||
              report.status === ExpenseReportStatus.PAID ||
              report.status === ExpenseReportStatus.CANCELLED)
            ? wrongStatus(locale, report.status)
            : expensesFail(
                locale,
                rights.canWrite
                  ? "errors.notSelfService"
                  : "errors.forbidden.description",
                ErrorResponseTypes.FORBIDDEN,
              );
        }
        await tx
          .update(expenseReports)
          .set({ status: ExpenseReportStatus.CANCELLED, updatedAt: now })
          .where(eq(expenseReports.id, report.id));
      }

      logger.info("Expense report status changed", {
        reportId: report.id,
        action,
      });
      return summaryResult(tx, report.id, locale);
    },
  );
}
