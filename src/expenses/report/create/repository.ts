/**
 * Expense Report Create Repository
 * Members file reports for their linked employee; OWNER, ADMIN and
 * ACCOUNTANT for any employee of the company. Numbers run per company and
 * year (EXP-YYYY-NNNN) under the company row lock.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import {
  type CountryLanguage,
  CurrenciesArr,
} from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { AttachmentUploadRepository } from "@/documents/attachment/upload/repository";
import { AttachmentRecordType } from "@/documents/enum";
import { hrEmployees } from "@/hr/db";

import { expenseReports } from "../../db";
import { ExpensePaidBy, ExpenseReportStatus } from "../../enum";
import {
  expensesFail,
  expensesServerError,
  isFinance,
  linkedEmployee,
  requireExpensesMember,
} from "../../shared/access";
import { changeReportStatus, summaryResult } from "../../shared/actions";
import { isoDay } from "../../shared/endpoint-basics";
import {
  appendExpenseLine,
  type ExpensesTransaction,
  nextReportNumber,
} from "../../shared/report";
import { loadOrderForStep } from "../../travel/orders/shared/order";
import { openTripReport } from "../../travel/orders/shared/trip-report";
import type {
  ExpenseReportCreateRequestOutput,
  ExpenseReportCreateResponseOutput,
} from "./definition";

/** Your own employee record, or for finance anybody active in the company. */
async function reportEmployee(
  tx: ExpensesTransaction,
  data: ExpenseReportCreateRequestOutput,
  userId: string,
  finance: boolean,
  locale: CountryLanguage,
): Promise<ResponseType<{ id: string }>> {
  const mine = await linkedEmployee(tx, data.companyId, userId);
  if (!data.employeeId || data.employeeId === mine?.id) {
    return mine
      ? success({ id: mine.id })
      : expensesFail(
          locale,
          "errors.noEmployee",
          ErrorResponseTypes.VALIDATION_ERROR,
        );
  }
  if (!finance) {
    return expensesFail(
      locale,
      "errors.notSelfService",
      ErrorResponseTypes.FORBIDDEN,
    );
  }
  const [employee] = await tx
    .select({ id: hrEmployees.id })
    .from(hrEmployees)
    .where(
      and(
        eq(hrEmployees.id, data.employeeId),
        eq(hrEmployees.companyId, data.companyId),
        eq(hrEmployees.isActive, true),
      ),
    )
    .limit(1);
  return employee
    ? success(employee)
    : expensesFail(
        locale,
        "errors.employeeInvalid",
        ErrorResponseTypes.VALIDATION_ERROR,
      );
}

export class ExpenseReportCreateRepository {
  static async createReport(
    data: ExpenseReportCreateRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ExpenseReportCreateResponseOutput>> {
    try {
      const member = await requireExpensesMember(
        userId,
        data.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      if (data.sendForApproval) {
        if (data.amount === undefined) {
          return expensesFail(
            locale,
            "create.widget.amountHelp",
            ErrorResponseTypes.VALIDATION_ERROR,
          );
        }
        if (!data.receiptBase64 || !data.receiptName) {
          return expensesFail(
            locale,
            "create.widget.receiptRequired",
            ErrorResponseTypes.VALIDATION_ERROR,
          );
        }
      }
      const draft = await db.transaction(async (tx) => {
        const [company] = await tx
          .select({ currency: companies.currency })
          .from(companies)
          .where(eq(companies.id, data.companyId))
          .for("update");
        if (!company) {
          return expensesServerError(locale);
        }

        let report: { id: string; reportNumber: string } | undefined;
        if (data.travelOrderId) {
          // The receipt belongs to whoever travels, in the trip's currency,
          // beside the other receipts of the trip.
          const access = await loadOrderForStep(
            tx,
            data.travelOrderId,
            "canAddReceipt",
            userId,
            logger,
            locale,
          );
          if (!access.success) {
            return access;
          }
          const { order } = access.data;
          if (order.companyId !== data.companyId) {
            return expensesFail(
              locale,
              "errors.notFound.description",
              ErrorResponseTypes.NOT_FOUND,
            );
          }
          if (data.currency && data.currency !== order.currency) {
            return expensesFail(
              locale,
              "errors.tripCurrency",
              ErrorResponseTypes.VALIDATION_ERROR,
              { currency: order.currency },
            );
          }
          report = order.expenseReportId
            ? await tx
                .select({
                  id: expenseReports.id,
                  reportNumber: expenseReports.reportNumber,
                })
                .from(expenseReports)
                .where(eq(expenseReports.id, order.expenseReportId))
                .for("update")
                .then(([existing]) => existing)
            : await openTripReport(
                tx,
                order,
                new Date().getUTCFullYear(),
                userId,
              );
        } else {
          const filedFor = await reportEmployee(
            tx,
            data,
            userId,
            isFinance(member.data.role),
            locale,
          );
          if (!filedFor.success) {
            return filedFor;
          }
          const reportNumber = await nextReportNumber(
            tx,
            data.companyId,
            new Date().getUTCFullYear(),
          );
          [report] = await tx
            .insert(expenseReports)
            .values({
              companyId: data.companyId,
              employeeId: filedFor.data.id,
              reportNumber,
              title: data.title,
              status: ExpenseReportStatus.DRAFT,
              currency:
                data.currency ??
                CurrenciesArr.find((code) => code === company.currency) ??
                "EUR",
              createdByUserId: userId,
            })
            .returning({
              id: expenseReports.id,
              reportNumber: expenseReports.reportNumber,
            });
        }
        if (!report) {
          return expensesServerError(locale);
        }
        if (data.amount !== undefined) {
          await appendExpenseLine(tx, report.id, {
            expenseDate: isoDay(data.expenseDate ?? new Date()),
            description: data.title,
            amount: data.amount,
            taxRate: data.taxRate ?? 0,
            paidBy: data.paidBy ?? ExpensePaidBy.EMPLOYEE,
          });
        }
        logger.info("Expense report created", {
          reportId: report.id,
          reportNumber: report.reportNumber,
        });
        return summaryResult(tx, report.id, locale);
      });
      if (!draft.success || !data.receiptBase64 || !data.receiptName) {
        return draft;
      }
      const receipt = await AttachmentUploadRepository.upload(
        userId,
        {
          companyId: data.companyId,
          recordType: AttachmentRecordType.EXPENSE_REPORT,
          recordId: draft.data.report.id,
          filename: data.receiptName,
          mimeType: data.receiptType || "application/octet-stream",
          contentBase64: data.receiptBase64,
        },
        logger,
        locale,
      );
      const submitted =
        receipt.success && data.sendForApproval
          ? await changeReportStatus(
              "submit",
              draft.data.report.id,
              undefined,
              userId,
              logger,
              locale,
            )
          : undefined;
      return success({
        ...(submitted?.success ? submitted.data : draft.data),
        receiptSaved: receipt.success,
        receiptProblem: receipt.success ? undefined : receipt.message,
        sendProblem:
          submitted?.success === false ? submitted.message : undefined,
      });
    } catch (error) {
      logger.error("Failed to create expense report", parseError(error));
      return expensesServerError(locale);
    }
  }
}
