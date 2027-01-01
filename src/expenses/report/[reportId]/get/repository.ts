/**
 * Expense Report Get Repository
 * The employee, their manager and OWNER/ADMIN/ACCOUNTANT/VIEWER read a
 * report; other companies' reports are NOT_FOUND.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { ExpenseReportStatus } from "../../../enum";
import {
  expenseApproverNames,
  expensesServerError,
  isExpensesAdmin,
  loadReportAccess,
} from "../../../shared/access";
import { readReportView } from "../../../shared/report";
import { TravelOrderStatus } from "../../../travel/enum";
import {
  allowanceOf,
  tripOfReport,
} from "../../../travel/orders/shared/trip-report";
import type { ExpenseReportGetResponseOutput } from "./definition";

export class ExpenseReportGetRepository {
  static async getReport(
    reportId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ExpenseReportGetResponseOutput>> {
    try {
      const access = await loadReportAccess(reportId, userId, logger, locale);
      if (!access.success) {
        return access;
      }
      const { employee, rights, report } = access.data;
      const view = await readReportView(db, report.id, employee, rights);
      if (!view) {
        return expensesServerError(locale);
      }
      const approvers =
        report.status === ExpenseReportStatus.SUBMITTED
          ? await expenseApproverNames(db, report.companyId, employee)
          : undefined;
      const trip = await tripOfReport(db, report.id);
      return success({
        ...view,
        trip: trip
          ? {
              id: trip.id,
              destination: trip.destination,
              settled: trip.status === TravelOrderStatus.SETTLED,
            }
          : null,
        lines: view.lines.map((line) => ({
          ...line,
          allowance: trip ? allowanceOf(trip, line.description) : null,
        })),
        approverNames: approvers?.names,
        hasEligibleApprover: approvers?.hasEligibleApprover,
        canManageApprovers: isExpensesAdmin(access.data.member.role),
      });
    } catch (error) {
      logger.error("Failed to load expense report", parseError(error));
      return expensesServerError(locale);
    }
  }
}
