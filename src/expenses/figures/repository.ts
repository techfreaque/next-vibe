import "server-only";

import { asc, count, eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  moneyColumns,
  moneyFigure,
  numberColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import type { SenseLink } from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { hrEmployees } from "@/hr/db";

import { expenseReports } from "../db";
import { ExpenseReportScope } from "../enum";
import { scopedTranslation } from "../i18n";
import { EXPENSE_REPORTS_ALIAS } from "../report/list/constants";
import {
  expensesServerError,
  isFinance,
  resolveExpensesCompany,
} from "../shared/access";
import { openRepaymentReportWhere } from "../shared/open-repayments";
import { fromCents } from "../shared/report";
import { MARK_REPAYMENT_PAID_ALIAS } from "./constants";
import type {
  ExpenseFiguresRequest,
  ExpenseFiguresResponse,
} from "./definition";

export class ExpenseFiguresRepository {
  static async read(
    data: ExpenseFiguresRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ExpenseFiguresResponse>> {
    try {
      const resolved = await resolveExpensesCompany(
        userId,
        data.companyId,
        logger,
        locale,
      );
      if (!resolved.success) {
        return resolved;
      }
      const member = resolved.data;
      if (
        !member ||
        !wantsFigure(
          data.figures,
          "openRepaymentsTotal",
          "openRepaymentsByEmployee",
        )
      ) {
        return success({});
      }
      const companyId = member.companyId;
      const [rows, [company]] = await Promise.all([
        db
          .select({
            employeeId: hrEmployees.id,
            employee: hrEmployees.name,
            currency: expenseReports.currency,
            count: count(),
            // The individual report amounts are payable at cent precision.
            cents:
              sql`sum(round(${expenseReports.reimbursableTotal} * 100))`.mapWith(
                Number,
              ),
          })
          .from(expenseReports)
          .innerJoin(hrEmployees, eq(hrEmployees.id, expenseReports.employeeId))
          .where(openRepaymentReportWhere(member, data))
          .groupBy(hrEmployees.id, hrEmployees.name, expenseReports.currency)
          .orderBy(
            asc(hrEmployees.name),
            asc(hrEmployees.id),
            asc(expenseReports.currency),
          ),
        db
          .select({ currency: companies.currency })
          .from(companies)
          .where(eq(companies.id, companyId))
          .limit(1),
      ]);
      const centsByCurrency = new Map<string, number>();
      for (const { currency, cents } of rows) {
        centsByCurrency.set(
          currency,
          (centsByCurrency.get(currency) ?? 0) + cents,
        );
      }

      const { t } = scopedTranslation.scopedT(locale);
      const filters = {
        ...(data.status ? { status: data.status } : {}),
        ...(data.search ? { search: data.search } : {}),
      };
      const link: SenseLink = {
        tool: EXPENSE_REPORTS_ALIAS,
        label: t("enums.reportScope.openRepayments"),
        data: {
          companyId,
          scope: ExpenseReportScope.OPEN_REPAYMENTS,
          ...(data.employeeId ? { employeeId: data.employeeId } : {}),
          ...filters,
        },
      };
      const canMarkPaid = isFinance(member.role);
      return success({
        openRepaymentsTotal: moneyFigure(
          [...centsByCurrency].map(([currency, cents]) => ({
            currency,
            amount: fromCents(cents),
          })),
          (company?.currency ?? "EUR").toUpperCase(),
          { link },
        ),
        openRepaymentsByEmployee: {
          kind: "records",
          columns: [
            textColumn("employee", t("response.employeeName")),
            ...moneyColumns("amount", t("response.openAmount")),
            numberColumn("count", t("response.count")),
          ],
          rows: rows.slice(0, 1000).map(({ employeeId, cents, ...row }) => ({
            key: `${employeeId}:${row.currency}`,
            cells: { ...row, amount: fromCents(cents) },
            link: { ...link, data: { ...link.data, employeeId } },
            ...(canMarkPaid
              ? {
                  actions: [
                    {
                      tool: MARK_REPAYMENT_PAID_ALIAS,
                      label: t("repayment.mark"),
                      data: {
                        companyId,
                        employeeId,
                        currency: row.currency,
                        expectedAmount: fromCents(cents),
                        ...filters,
                      },
                    },
                  ],
                }
              : {}),
          })),
          filteredTotal: rows.length,
          nextCursor: null,
          ...(rows.length === 0
            ? { note: t("widget.nothingToReimburse") }
            : {}),
        },
      });
    } catch (error) {
      logger.error("Failed to read expense figures", parseError(error));
      return expensesServerError(locale);
    }
  }
}
