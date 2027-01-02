/**
 * Expense Report List Repository
 * OWNER, ADMIN, ACCOUNTANT and VIEWER see every report of the company;
 * members see their own and their direct reports'. Each row says what the
 * caller may do with it.
 */

import "server-only";

import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  ilike,
  inArray,
  isNull,
  ne,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { documentPage, documentSearchPattern } from "@/finance/document-list";
import { hrEmployees } from "@/hr/db";

import { expenseLines, expenseReports } from "../../db";
import { ExpenseReportScope, ExpenseReportStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  expensesServerError,
  isExpensesAdmin,
  isFinance,
  linkedEmployee,
  reportRights,
  resolveExpensesCompany,
  seesAllReports,
} from "../../shared/access";
import { openRepaymentReportWhere } from "../../shared/open-repayments";
import { fromCents, toCents } from "../../shared/report";
import type {
  ExpenseReportListRequestOutput,
  ExpenseReportListResponseOutput,
} from "./definition";
import { openRepaymentsDashboard } from "./layout";

export class ExpenseReportListRepository {
  /** The reports; what the company still owes people stands above its view. */
  static async open(
    data: ExpenseReportListRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ExpenseReportListResponseOutput>> {
    const list = await this.listReports(data, user.id, logger, locale);
    const companyId = list.success ? list.data.selectedCompanyId : null;
    if (
      !list.success ||
      !companyId ||
      // Saving a layout asks without the filter of the page.
      (data.scope !== ExpenseReportScope.OPEN_REPAYMENTS && !data.editing)
    ) {
      return list;
    }
    const dashboard = await SenseDashboardRepository.open({
      shipped: openRepaymentsDashboard,
      title: scopedTranslation
        .scopedT(locale)
        .t("enums.reportScope.openRepayments"),
      actor: { user, locale },
      companyId,
      canShare: await CompanyAuthRepository.managesCompany(
        user.id,
        companyId,
        logger,
        locale,
      ),
      period: data.period,
      editing: data.editing,
      sourceParams: {
        ...(data.employeeId ? { employeeId: data.employeeId } : {}),
        ...(data.status ? { status: data.status } : {}),
        ...(data.search ? { search: data.search } : {}),
      },
      logger,
    });
    return dashboard.success
      ? success({ ...list.data, ...dashboard.data })
      : dashboard;
  }

  static async listReports(
    data: ExpenseReportListRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ExpenseReportListResponseOutput>> {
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
      const finance = member ? isFinance(member.role) : false;
      const canWrite = Boolean(
        member && member.role !== CompanyMemberRole.VIEWER,
      );
      const ownEmployee =
        member && canWrite
          ? await linkedEmployee(db, member.companyId, userId)
          : undefined;
      const [activeEmployee] =
        member && finance && !ownEmployee
          ? await db
              .select({ id: hrEmployees.id })
              .from(hrEmployees)
              .where(
                and(
                  eq(hrEmployees.companyId, member.companyId),
                  eq(hrEmployees.isActive, true),
                ),
              )
              .limit(1)
          : [];
      const canCreate = Boolean(ownEmployee || activeEmployee);
      const [soleTrader] =
        member && finance && !canCreate
          ? await db
              .select({ id: companies.id })
              .from(companies)
              .where(
                and(
                  eq(companies.id, member.companyId),
                  eq(companies.type, CompanyType.INDIVIDUAL),
                ),
              )
              .limit(1)
          : [];
      const empty = {
        total: 0,
        ...documentPage(0, data.page, data.pageSize),
        selectedCompanyId: member?.companyId ?? null,
        canWrite,
        canMarkPaid: finance,
        canCreate,
        canFileForSelf: Boolean(ownEmployee),
        canFileForOthers: finance && canCreate,
        canRecordBills: Boolean(soleTrader),
        canManageEmployees: Boolean(member && isExpensesAdmin(member.role)),
        reports: [],
      };
      if (!member) {
        return success(empty);
      }
      const companyId = member.companyId;
      const mine = (
        await db
          .select({ id: hrEmployees.id })
          .from(hrEmployees)
          .where(
            and(
              eq(hrEmployees.companyId, companyId),
              eq(hrEmployees.userId, userId),
            ),
          )
      ).map((row) => row.id);
      const reports =
        mine.length > 0
          ? (
              await db
                .select({ id: hrEmployees.id })
                .from(hrEmployees)
                .where(
                  and(
                    eq(hrEmployees.companyId, companyId),
                    inArray(hrEmployees.managerId, mine),
                  ),
                )
            ).map((row) => row.id)
          : [];
      const seesAll = seesAllReports(member.role);
      const admin = isExpensesAdmin(member.role);

      let scopeFilter: SQL | undefined;
      let nothing = false;
      switch (data.scope) {
        case ExpenseReportScope.MINE:
          nothing = mine.length === 0;
          scopeFilter = nothing
            ? undefined
            : inArray(expenseReports.employeeId, mine);
          break;
        case ExpenseReportScope.TO_APPROVE:
          nothing = !admin && reports.length === 0;
          scopeFilter = and(
            eq(expenseReports.status, ExpenseReportStatus.SUBMITTED),
            or(isNull(hrEmployees.userId), ne(hrEmployees.userId, userId)),
            admin || nothing
              ? undefined
              : inArray(expenseReports.employeeId, reports),
          );
          break;
        case ExpenseReportScope.TO_POST:
          nothing = !finance;
          scopeFilter = eq(expenseReports.status, ExpenseReportStatus.APPROVED);
          break;
        case ExpenseReportScope.TO_REIMBURSE:
          nothing = !finance;
          scopeFilter = and(
            eq(expenseReports.status, ExpenseReportStatus.POSTED),
            gt(expenseReports.reimbursableTotal, "0"),
          );
          break;
        default:
          scopeFilter = undefined;
      }
      const visible = [...mine, ...reports];
      if (nothing || (!seesAll && visible.length === 0)) {
        return success(empty);
      }
      const pattern = data.search ? documentSearchPattern(data.search) : null;

      const where =
        data.scope === ExpenseReportScope.OPEN_REPAYMENTS
          ? openRepaymentReportWhere(member, data)
          : and(
              eq(expenseReports.companyId, companyId),
              seesAll ? undefined : inArray(expenseReports.employeeId, visible),
              scopeFilter,
              data.status ? eq(expenseReports.status, data.status) : undefined,
              data.employeeId
                ? eq(expenseReports.employeeId, data.employeeId)
                : undefined,
              pattern
                ? or(
                    ilike(expenseReports.reportNumber, pattern),
                    ilike(expenseReports.title, pattern),
                    ilike(hrEmployees.name, pattern),
                  )
                : undefined,
            );
      const [totalRow] = await db
        .select({ value: count() })
        .from(expenseReports)
        .innerJoin(hrEmployees, eq(hrEmployees.id, expenseReports.employeeId))
        .where(where);
      const total = totalRow?.value ?? 0;
      const pagination = documentPage(total, data.page, data.pageSize);
      const firstDate = sql<
        string | null
      >`(select min(${expenseLines.expenseDate})::text from ${expenseLines} where ${expenseLines.reportId} = ${expenseReports.id})`;
      const rows = await db
        .select({
          report: expenseReports,
          employeeName: hrEmployees.name,
          employeeUserId: hrEmployees.userId,
          employeeManagerId: hrEmployees.managerId,
          firstExpenseDate: firstDate,
        })
        .from(expenseReports)
        .innerJoin(hrEmployees, eq(hrEmployees.id, expenseReports.employeeId))
        .where(where)
        .orderBy(desc(expenseReports.createdAt), asc(expenseReports.id))
        .limit(data.pageSize)
        .offset((pagination.currentPage - 1) * data.pageSize);

      return success({
        ...empty,
        total,
        ...pagination,
        reports: rows.map((row) => {
          const manages =
            row.employeeManagerId !== null &&
            mine.includes(row.employeeManagerId);
          const rights = reportRights(
            row.report,
            { userId: row.employeeUserId },
            member,
            manages,
          );
          return {
            id: row.report.id,
            reportNumber: row.report.reportNumber,
            employeeId: row.report.employeeId,
            employeeName: row.employeeName,
            title: row.report.title,
            firstExpenseDate: row.firstExpenseDate,
            total: fromCents(toCents(row.report.total)),
            reimbursableTotal: fromCents(toCents(row.report.reimbursableTotal)),
            openAmount:
              !row.report.paidAt &&
              (row.report.status === ExpenseReportStatus.SUBMITTED ||
                row.report.status === ExpenseReportStatus.APPROVED ||
                row.report.status === ExpenseReportStatus.POSTED)
                ? fromCents(toCents(row.report.reimbursableTotal))
                : null,
            currency: row.report.currency,
            status: row.report.status,
            canDecide: rights.canDecide,
            canPost: rights.canPost,
            canReimburse: rights.canReimburse,
          };
        }),
      });
    } catch (error) {
      logger.error("Failed to list expense reports", parseError(error));
      return expensesServerError(locale);
    }
  }
}
