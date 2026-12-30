/**
 * Expenses company access
 * Who may read, edit, decide, post and reimburse an expense report, plus the
 * loader that hides other companies' reports (NOT_FOUND).
 *
 * - The employee (a member linked via hr_employees.userId) works on their
 *   own reports; OWNER, ADMIN and ACCOUNTANT on everyone's.
 * - The employee's manager, OWNER or ADMIN approve or refuse, never the
 *   employee themselves.
 * - OWNER, ADMIN and ACCOUNTANT post and reimburse.
 * - VIEWER reads every report and changes nothing.
 */

import "server-only";

import { and, asc, eq, inArray, ne, or, type SQL } from "drizzle-orm";
import { alias, type PgColumn } from "drizzle-orm/pg-core";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  activeCompanyOperationsMembership,
  companies,
  type CompanyMember,
  companyMembers,
} from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { type HrEmployee, hrEmployees } from "@/hr/db";

import { type ExpenseReport, expenseReports } from "../db";
import { ExpenseReportStatus } from "../enum";
import { type ExpensesTranslationKey, scopedTranslation } from "../i18n";

export type ExpensesReader = Pick<typeof db, "select">;
type MemberRole = CompanyMember["role"];
type ErrorType = (typeof ErrorResponseTypes)[keyof typeof ErrorResponseTypes];

const FINANCE_ROLES: readonly string[] = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
  CompanyMemberRole.ACCOUNTANT,
];
const ADMIN_ROLES = [CompanyMemberRole.OWNER, CompanyMemberRole.ADMIN] as const;

/** OWNER, ADMIN, ACCOUNTANT: work on anyone's report, post and reimburse. */
export function isFinance(role: MemberRole): boolean {
  return FINANCE_ROLES.includes(role);
}

/** OWNER, ADMIN: approve anyone's report except their own. */
export function isExpensesAdmin(role: MemberRole): boolean {
  return ADMIN_ROLES.some((candidate) => candidate === role);
}

/** Roles that see every report of the company. */
export function seesAllReports(role: MemberRole): boolean {
  return isFinance(role) || role === CompanyMemberRole.VIEWER;
}

/** From submission on, receipts are the evidence the report is decided and posted on. */
export const RECEIPT_EVIDENCE_STATUSES = [
  ExpenseReportStatus.SUBMITTED,
  ExpenseReportStatus.APPROVED,
  ExpenseReportStatus.POSTED,
  ExpenseReportStatus.PAID,
] as const;

/** Reports that take no new files: booked, paid out or abandoned. */
const RECEIPTS_CLOSED: readonly string[] = [
  ExpenseReportStatus.POSTED,
  ExpenseReportStatus.PAID,
  ExpenseReportStatus.CANCELLED,
];

/** False once the report is posted, paid or cancelled. */
export function reportTakesReceipts(
  report: Pick<ExpenseReport, "status">,
): boolean {
  return !RECEIPTS_CLOSED.includes(report.status);
}

/**
 * True for the company's reports a caller who does not see every report
 * (`seesAllReports` false) may read: their own and those of the employees
 * they manage. The same rule as `reportRights().canRead`, for a column that
 * holds report ids (e.g. an attachment's record id).
 */
export function isOwnOrManagedReport(
  reportIdColumn: PgColumn,
  companyId: string,
  userId: string,
  reader: ExpensesReader = db,
): SQL {
  const employee = alias(hrEmployees, "report_employee");
  const manager = alias(hrEmployees, "report_manager");
  return inArray(
    reportIdColumn,
    reader
      .select({ id: expenseReports.id })
      .from(expenseReports)
      .innerJoin(employee, eq(employee.id, expenseReports.employeeId))
      .leftJoin(manager, eq(manager.id, employee.managerId))
      .where(
        and(
          eq(expenseReports.companyId, companyId),
          or(eq(employee.userId, userId), eq(manager.userId, userId)),
        ),
      ),
  );
}

/** A translated failure from an expenses key. */
export function expensesFail(
  locale: CountryLanguage,
  key: ExpensesTranslationKey,
  errorType: ErrorType,
  params?: Record<string, string | number>,
): ResponseType<never> {
  const { t } = scopedTranslation.scopedT(locale);
  return fail({ message: t(key, params), errorType });
}

/** A failure with an already translated message. */
export function expensesFailWith(
  message: TranslatedKeyType,
  errorType: ErrorType,
): ResponseType<never> {
  return fail({ message, errorType });
}

export function expensesForbidden(
  locale: CountryLanguage,
): ResponseType<never> {
  return expensesFail(
    locale,
    "errors.forbidden.description",
    ErrorResponseTypes.FORBIDDEN,
  );
}

export function expensesNotFound(locale: CountryLanguage): ResponseType<never> {
  return expensesFail(
    locale,
    "errors.notFound.description",
    ErrorResponseTypes.NOT_FOUND,
  );
}

export function expensesServerError(
  locale: CountryLanguage,
): ResponseType<never> {
  return expensesFail(
    locale,
    "errors.server.description",
    ErrorResponseTypes.INTERNAL_ERROR,
  );
}

/** Caller's membership with at least `minimumRole` (null = any role). */
export async function requireExpensesMember(
  userId: string,
  companyId: string,
  minimumRole: MemberRole | null,
  logger: EndpointLogger,
  locale: CountryLanguage,
  reader: ExpensesReader = db,
): Promise<ResponseType<CompanyMember>> {
  const member = await CompanyAuthRepository.requireMember(
    userId,
    companyId,
    minimumRole,
    logger,
    locale,
    reader,
  );
  if (!member.success) {
    return member.errorType === ErrorResponseTypes.FORBIDDEN
      ? expensesForbidden(locale)
      : member;
  }
  return member;
}

/**
 * The company a list works on: the requested one (membership checked) or,
 * without one, the caller's oldest active company.
 */
export async function resolveExpensesCompany(
  userId: string,
  companyId: string | undefined,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<CompanyMember | null>> {
  if (companyId) {
    return requireExpensesMember(userId, companyId, null, logger, locale);
  }
  const [member] = await db
    .select({ companyId: companyMembers.companyId })
    .from(companyMembers)
    .innerJoin(companies, eq(companies.id, companyMembers.companyId))
    .where(
      and(
        eq(companyMembers.userId, userId),
        activeCompanyOperationsMembership(),
        eq(companies.isActive, true),
      ),
    )
    .orderBy(asc(companyMembers.createdAt))
    .limit(1);
  if (!member) {
    return success(null);
  }
  return requireExpensesMember(userId, member.companyId, null, logger, locale);
}

/** The employee of the company linked to this login, if any. */
export async function linkedEmployee(
  reader: ExpensesReader,
  companyId: string,
  userId: string,
): Promise<HrEmployee | undefined> {
  const [row] = await reader
    .select()
    .from(hrEmployees)
    .where(
      and(
        eq(hrEmployees.companyId, companyId),
        eq(hrEmployees.userId, userId),
        // A former employee files no new reports.
        eq(hrEmployees.isActive, true),
      ),
    )
    .limit(1);
  return row;
}

/** True when the employee's manager is linked to this login. */
export async function managesEmployee(
  reader: ExpensesReader,
  employee: Pick<HrEmployee, "managerId">,
  userId: string,
): Promise<boolean> {
  if (!employee.managerId) {
    return false;
  }
  const [manager] = await reader
    .select({ userId: hrEmployees.userId })
    .from(hrEmployees)
    .where(eq(hrEmployees.id, employee.managerId))
    .limit(1);
  return manager?.userId === userId;
}

/** People who can decide this claim under the same company and manager rules. */
export async function expenseApproverNames(
  reader: ExpensesReader,
  companyId: string,
  employee: Pick<HrEmployee, "managerId" | "userId">,
): Promise<string[]> {
  const [manager] = employee.managerId
    ? await reader
        .select({ name: hrEmployees.name, userId: hrEmployees.userId })
        .from(hrEmployees)
        .where(
          and(
            eq(hrEmployees.id, employee.managerId),
            eq(hrEmployees.companyId, companyId),
          ),
        )
        .limit(1)
    : [];
  const eligible = await reader
    .select({ id: companyMembers.userId, name: users.publicName })
    .from(companyMembers)
    .innerJoin(users, eq(users.id, companyMembers.userId))
    .where(
      and(
        eq(companyMembers.companyId, companyId),
        activeCompanyOperationsMembership(),
        ne(companyMembers.role, CompanyMemberRole.VIEWER),
        employee.userId
          ? ne(companyMembers.userId, employee.userId)
          : undefined,
        or(
          inArray(companyMembers.role, ADMIN_ROLES),
          manager?.userId
            ? eq(companyMembers.userId, manager.userId)
            : undefined,
        ),
      ),
    )
    .orderBy(asc(users.publicName));
  const names = eligible.map(({ id, name }) =>
    id === manager?.userId ? manager.name : name,
  );
  return [...new Set(names.filter(Boolean))];
}

export interface ReportRights {
  canRead: boolean;
  /** Edit header and lines (DRAFT or REFUSED). */
  canEdit: boolean;
  canSubmit: boolean;
  /** Approve or refuse (SUBMITTED, manager or OWNER/ADMIN, never oneself). */
  canDecide: boolean;
  canPost: boolean;
  canReimburse: boolean;
  canCancel: boolean;
  /** The caller is the employee of this report. */
  own: boolean;
  /** The caller can write anything at all in this company. */
  canWrite: boolean;
}

const EDITABLE: readonly string[] = [
  ExpenseReportStatus.DRAFT,
  ExpenseReportStatus.REFUSED,
];
const CANCELLABLE: readonly string[] = [
  ExpenseReportStatus.DRAFT,
  ExpenseReportStatus.SUBMITTED,
  ExpenseReportStatus.REFUSED,
  ExpenseReportStatus.APPROVED,
];

/** What the caller may do with a report, from status, role and relation. */
export function reportRights(
  report: Pick<ExpenseReport, "status" | "reimbursableTotal">,
  employee: Pick<HrEmployee, "userId">,
  member: Pick<CompanyMember, "role" | "userId">,
  manages: boolean,
): ReportRights {
  const own = employee.userId !== null && employee.userId === member.userId;
  const writer = member.role !== CompanyMemberRole.VIEWER;
  const finance = isFinance(member.role);
  const worker = (own && writer) || finance;
  const editable = EDITABLE.includes(report.status);
  return {
    canRead: seesAllReports(member.role) || own || manages,
    canEdit: editable && worker,
    canSubmit: editable && worker,
    canDecide:
      report.status === ExpenseReportStatus.SUBMITTED &&
      !own &&
      writer &&
      (isExpensesAdmin(member.role) || manages),
    canPost: report.status === ExpenseReportStatus.APPROVED && finance,
    canReimburse:
      report.status === ExpenseReportStatus.POSTED &&
      finance &&
      Number(report.reimbursableTotal) > 0,
    canCancel: CANCELLABLE.includes(report.status) && worker,
    own,
    canWrite: writer,
  };
}

export interface ReportAccess {
  report: ExpenseReport;
  employee: HrEmployee;
  member: CompanyMember;
  rights: ReportRights;
}

/**
 * Load a report the caller may read. Other companies' reports and reports
 * the caller may not see are NOT_FOUND. `lock` locks the report row.
 */
export async function loadReportAccess(
  reportId: string,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
  reader: ExpensesReader = db,
  lock = false,
): Promise<ResponseType<ReportAccess>> {
  const query = reader
    .select()
    .from(expenseReports)
    .where(eq(expenseReports.id, reportId))
    .limit(1);
  const [report] = lock ? await query.for("update") : await query;
  if (!report) {
    return expensesNotFound(locale);
  }
  const member = await requireExpensesMember(
    userId,
    report.companyId,
    null,
    logger,
    locale,
    reader,
  );
  if (!member.success) {
    return member.errorType === ErrorResponseTypes.FORBIDDEN
      ? expensesNotFound(locale)
      : member;
  }
  const [employee] = await reader
    .select()
    .from(hrEmployees)
    .where(eq(hrEmployees.id, report.employeeId))
    .limit(1);
  if (!employee) {
    return expensesServerError(locale);
  }
  const manages = await managesEmployee(reader, employee, userId);
  const rights = reportRights(report, employee, member.data, manages);
  if (!rights.canRead) {
    return expensesNotFound(locale);
  }
  return success({ report, employee, member: member.data, rights });
}
