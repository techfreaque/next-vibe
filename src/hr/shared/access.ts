/**
 * HR company access
 * Who may read, write and see private employee data, plus loaders that hide
 * other companies' records (NOT_FOUND) and check the caller's company role.
 */

import "server-only";

import { and, asc, eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  activeCompanyOperationsMembership,
  companies,
  type CompanyMember,
  companyMembers,
} from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import {
  type HrDepartment,
  hrDepartments,
  type HrEmployee,
  hrEmployees,
  type HrTimeOffRequest,
  hrTimeOffRequests,
  type HrTimeOffType,
  hrTimeOffTypes,
} from "../db";
import { scopedTranslation } from "../i18n";
import { type Workplace, workplaceOf } from "./country-rules";

export type HrReader = Pick<typeof db, "select">;

/** Serialize writes per employee so two requests can't both pass the checks. */
export async function lockEmployee(
  tx: HrReader,
  employeeId: string,
): Promise<HrEmployee | undefined> {
  const [employee] = await tx
    .select()
    .from(hrEmployees)
    .where(eq(hrEmployees.id, employeeId))
    .for("update");
  return employee;
}
type MemberRole = CompanyMember["role"];

const HR_ADMIN_ROLES: readonly string[] = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
];
const HR_PRIVATE_ROLES: readonly string[] = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
  CompanyMemberRole.ACCOUNTANT,
];

/** OWNER and ADMIN run HR: employees, departments, types, allocations, any approval. */
export function isHrAdmin(role: MemberRole): boolean {
  return HR_ADMIN_ROLES.includes(role);
}

export function canRequestTimeOff(
  employeeUserId: string | null,
  member: CompanyMember,
): boolean {
  return (
    isHrAdmin(member.role) ||
    (employeeUserId === member.userId &&
      member.role !== CompanyMemberRole.VIEWER)
  );
}

/** IBAN and hourly cost: OWNER, ADMIN and ACCOUNTANT only. */
export function canSeePrivate(role: MemberRole): boolean {
  return HR_PRIVATE_ROLES.includes(role);
}

export function hrForbidden(locale: CountryLanguage): ResponseType<never> {
  const { t } = scopedTranslation.scopedT(locale);
  return fail({
    message: t("errors.forbidden.description"),
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
}

export function hrNotFound(locale: CountryLanguage): ResponseType<never> {
  const { t } = scopedTranslation.scopedT(locale);
  return fail({
    message: t("errors.notFound.description"),
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
}

export function hrServerError(locale: CountryLanguage): ResponseType<never> {
  const { t } = scopedTranslation.scopedT(locale);
  return fail({
    message: t("errors.server.description"),
    errorType: ErrorResponseTypes.INTERNAL_ERROR,
  });
}

/** A translated validation failure. */
export function hrInvalid(message: TranslatedKeyType): ResponseType<never> {
  return fail({ message, errorType: ErrorResponseTypes.VALIDATION_ERROR });
}

/** A translated conflict failure. */
export function hrConflict(message: TranslatedKeyType): ResponseType<never> {
  return fail({ message, errorType: ErrorResponseTypes.CONFLICT });
}

/** Caller's membership with at least `minimumRole` (null = any role). */
export async function requireHrMember(
  userId: string,
  companyId: string,
  minimumRole: MemberRole | null,
  logger: EndpointLogger,
  locale: CountryLanguage,
  reader: HrReader = db,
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
      ? hrForbidden(locale)
      : member;
  }
  return member;
}

/**
 * The company a list works on: the requested one (membership checked) or,
 * without one, the caller's oldest active company.
 */
export async function resolveHrCompany(
  userId: string,
  companyId: string | undefined,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<CompanyMember | null>> {
  if (companyId) {
    return requireHrMember(userId, companyId, null, logger, locale);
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
  return requireHrMember(userId, member.companyId, null, logger, locale);
}

/** Load a company-scoped row; other companies' rows are NOT_FOUND. */
async function authorizeRow<TRow extends { companyId: string }>(
  row: TRow | undefined,
  userId: string,
  minimumRole: MemberRole | null,
  logger: EndpointLogger,
  locale: CountryLanguage,
  reader: HrReader,
): Promise<ResponseType<{ row: TRow; member: CompanyMember }>> {
  if (!row) {
    return hrNotFound(locale);
  }
  const member = await requireHrMember(
    userId,
    row.companyId,
    null,
    logger,
    locale,
    reader,
  );
  if (!member.success) {
    return member.errorType === ErrorResponseTypes.FORBIDDEN
      ? hrNotFound(locale)
      : member;
  }
  if (minimumRole !== null) {
    const allowed = await requireHrMember(
      userId,
      row.companyId,
      minimumRole,
      logger,
      locale,
      reader,
    );
    if (!allowed.success) {
      return allowed;
    }
  }
  return success({ row, member: member.data });
}

export async function loadEmployee(
  employeeId: string,
  userId: string,
  minimumRole: MemberRole | null,
  logger: EndpointLogger,
  locale: CountryLanguage,
  reader: HrReader = db,
): Promise<ResponseType<{ row: HrEmployee; member: CompanyMember }>> {
  const [row] = await reader
    .select()
    .from(hrEmployees)
    .where(eq(hrEmployees.id, employeeId))
    .limit(1);
  return authorizeRow(row, userId, minimumRole, logger, locale, reader);
}

export async function loadDepartment(
  departmentId: string,
  userId: string,
  minimumRole: MemberRole | null,
  logger: EndpointLogger,
  locale: CountryLanguage,
  reader: HrReader = db,
): Promise<ResponseType<{ row: HrDepartment; member: CompanyMember }>> {
  const [row] = await reader
    .select()
    .from(hrDepartments)
    .where(eq(hrDepartments.id, departmentId))
    .limit(1);
  return authorizeRow(row, userId, minimumRole, logger, locale, reader);
}

export async function loadTimeOffType(
  typeId: string,
  userId: string,
  minimumRole: MemberRole | null,
  logger: EndpointLogger,
  locale: CountryLanguage,
  reader: HrReader = db,
): Promise<ResponseType<{ row: HrTimeOffType; member: CompanyMember }>> {
  const [row] = await reader
    .select()
    .from(hrTimeOffTypes)
    .where(eq(hrTimeOffTypes.id, typeId))
    .limit(1);
  return authorizeRow(row, userId, minimumRole, logger, locale, reader);
}

export async function loadTimeOffRequest(
  requestId: string,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
  reader: HrReader = db,
): Promise<ResponseType<{ row: HrTimeOffRequest; member: CompanyMember }>> {
  const [row] = await reader
    .select()
    .from(hrTimeOffRequests)
    .where(eq(hrTimeOffRequests.id, requestId))
    .limit(1);
  return authorizeRow(row, userId, null, logger, locale, reader);
}

/** Where an employee works: it decides which public holidays count. */
export async function loadWorkplace(
  reader: HrReader,
  employee: Pick<HrEmployee, "companyId" | "country">,
): Promise<Workplace> {
  const [company] = await reader
    .select({ country: companies.country, region: companies.region })
    .from(companies)
    .where(eq(companies.id, employee.companyId))
    .limit(1);
  return workplaceOf(employee.country, company);
}

/** Employees of the company linked to this login (0 or 1 by the unique key). */
export async function linkedEmployeeIds(
  reader: HrReader,
  companyId: string,
  userId: string,
): Promise<string[]> {
  const rows = await reader
    .select({ id: hrEmployees.id })
    .from(hrEmployees)
    .where(
      and(eq(hrEmployees.companyId, companyId), eq(hrEmployees.userId, userId)),
    );
  return rows.map((row) => row.id);
}

/** Employees whose manager is linked to this login. */
export async function directReportIds(
  reader: HrReader,
  companyId: string,
  userId: string,
): Promise<string[]> {
  const mine = await linkedEmployeeIds(reader, companyId, userId);
  if (mine.length === 0) {
    return [];
  }
  const rows = await reader
    .select({ id: hrEmployees.id })
    .from(hrEmployees)
    .where(
      and(
        eq(hrEmployees.companyId, companyId),
        inArray(hrEmployees.managerId, mine),
      ),
    );
  return rows.map((row) => row.id);
}

/**
 * May this caller decide (approve/refuse) a request of `employee`?
 * The employee's manager or an HR admin, never the employee themselves.
 */
export async function canDecide(
  reader: HrReader,
  employee: Pick<HrEmployee, "userId" | "managerId">,
  member: CompanyMember,
): Promise<"self" | "allowed" | "denied"> {
  if (employee.userId === member.userId) {
    return "self";
  }
  if (isHrAdmin(member.role)) {
    return "allowed";
  }
  if (!employee.managerId) {
    return "denied";
  }
  const [manager] = await reader
    .select({ userId: hrEmployees.userId })
    .from(hrEmployees)
    .where(eq(hrEmployees.id, employee.managerId))
    .limit(1);
  return manager?.userId === member.userId ? "allowed" : "denied";
}

/** Unique-constraint violation by constraint name. */
export function isUniqueViolation(error: Error, constraint: string): boolean {
  const text = `${error.message} ${error.cause instanceof Error ? error.cause.message : ""}`;
  return text.includes(constraint);
}

/** Empty strings clear a stored value; undefined keeps it. */
export function clean(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function cleanOptional(
  value: string | null | undefined,
): string | null | undefined {
  return value === undefined ? undefined : clean(value);
}

/**
 * Balances and requests of an employee: the employee, their direct manager,
 * OWNER, ADMIN and ACCOUNTANT.
 */
export async function canReadTimeOff(
  reader: HrReader,
  employee: Pick<HrEmployee, "userId" | "managerId">,
  member: CompanyMember,
): Promise<boolean> {
  if (canSeePrivate(member.role) || employee.userId === member.userId) {
    return true;
  }
  return (await canDecide(reader, employee, member)) === "allowed";
}
