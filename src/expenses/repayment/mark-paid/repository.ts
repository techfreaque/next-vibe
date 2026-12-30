import "server-only";

import { and, asc, eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { hrEmployees } from "@/hr/db";

import { expenseReports } from "../../db";
import {
  expensesFail,
  expensesForbidden,
  expensesServerError,
  isFinance,
  requireExpensesMember,
} from "../../shared/access";
import { openRepaymentReportWhere } from "../../shared/open-repayments";
import { toCents } from "../../shared/report";
import type {
  MarkExpenseRepaymentRequest,
  MarkExpenseRepaymentResponse,
} from "./definition";

export async function markExpenseRepaymentPaid(
  data: MarkExpenseRepaymentRequest,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<MarkExpenseRepaymentResponse>> {
  try {
    return await db.transaction(async (tx) => {
      const member = await requireExpensesMember(
        userId,
        data.companyId,
        null,
        logger,
        locale,
        tx,
      );
      if (!member.success) {
        return member;
      }
      if (!isFinance(member.data.role)) {
        return expensesForbidden(locale);
      }

      // Lock the same reports that make up this row before checking the amount.
      const reports = await tx
        .select({
          id: expenseReports.id,
          reimbursableTotal: expenseReports.reimbursableTotal,
          employeeName: hrEmployees.name,
        })
        .from(expenseReports)
        .innerJoin(hrEmployees, eq(hrEmployees.id, expenseReports.employeeId))
        .where(
          and(
            openRepaymentReportWhere(member.data, data),
            eq(expenseReports.currency, data.currency),
          ),
        )
        .orderBy(asc(expenseReports.id))
        .for("update", { of: expenseReports });
      const first = reports[0];
      const cents = reports.reduce(
        (sum, report) => sum + toCents(report.reimbursableTotal),
        0,
      );
      if (!first || cents !== toCents(data.expectedAmount)) {
        return expensesFail(
          locale,
          "repayment.changed",
          ErrorResponseTypes.CONFLICT,
        );
      }

      const now = new Date();
      await tx
        .update(expenseReports)
        .set({ paidAt: now, updatedAt: now })
        .where(
          inArray(
            expenseReports.id,
            reports.map(({ id }) => id),
          ),
        );
      return success({ employeeName: first.employeeName });
    });
  } catch (error) {
    logger.error("Failed to mark employee expenses paid", parseError(error));
    return expensesServerError(locale);
  }
}
