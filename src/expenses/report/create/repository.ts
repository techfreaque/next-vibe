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
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { hrEmployees } from "@/hr/db";

import { expenseReports } from "../../db";
import { ExpenseReportStatus } from "../../enum";
import {
  expensesFail,
  expensesServerError,
  isFinance,
  linkedEmployee,
  requireExpensesMember,
} from "../../shared/access";
import { summaryResult } from "../../shared/actions";
import { nextReportNumber } from "../../shared/report";
import type {
  ExpenseReportCreateRequestOutput,
  ExpenseReportCreateResponseOutput,
} from "./definition";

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
      return await db.transaction(async (tx) => {
        const [company] = await tx
          .select({ currency: companies.currency })
          .from(companies)
          .where(eq(companies.id, data.companyId))
          .for("update");
        if (!company) {
          return expensesServerError(locale);
        }

        let employeeId: string;
        const mine = await linkedEmployee(tx, data.companyId, userId);
        if (!data.employeeId || data.employeeId === mine?.id) {
          if (!mine) {
            return expensesFail(
              locale,
              "errors.noEmployee",
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }
          employeeId = mine.id;
        } else {
          if (!isFinance(member.data.role)) {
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
          if (!employee) {
            return expensesFail(
              locale,
              "errors.employeeInvalid",
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }
          employeeId = employee.id;
        }

        const reportNumber = await nextReportNumber(
          tx,
          data.companyId,
          new Date().getUTCFullYear(),
        );
        const [created] = await tx
          .insert(expenseReports)
          .values({
            companyId: data.companyId,
            employeeId,
            reportNumber,
            title: data.title,
            status: ExpenseReportStatus.DRAFT,
            currency:
              data.currency ??
              CurrenciesArr.find((code) => code === company.currency) ??
              "EUR",
            createdByUserId: userId,
          })
          .returning({ id: expenseReports.id });
        if (!created) {
          return expensesServerError(locale);
        }
        logger.info("Expense report created", {
          reportId: created.id,
          reportNumber,
        });
        return summaryResult(tx, created.id, locale);
      });
    } catch (error) {
      logger.error("Failed to create expense report", parseError(error));
      return expensesServerError(locale);
    }
  }
}
