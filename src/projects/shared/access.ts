/**
 * Projects company access
 * Role checks and loaders that hide other companies' records (NOT_FOUND).
 * MEMBER and up write projects and tasks; VIEWER only reads. Hours: a member
 * logs their own (linked employee), OWNER and ADMIN log for anyone.
 */

import "server-only";

import { and, asc, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { hashHttpRefusalGroup } from "next-vibe/logger/fingerprint-identity";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  activeCompanyOperationsMembership,
  companies,
  type CompanyMember,
  companyMembers,
} from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { canManageCompanyDocuments } from "@/finance/document-company-scope";
import { hrEmployees } from "@/hr/db";

import {
  type Project,
  projects,
  type ProjectTask,
  projectTasks,
  timesheetEntries,
  type TimesheetEntry,
} from "../db";
import { scopedTranslation } from "../i18n";

export type ProjectsReader = Pick<typeof db, "select">;
type MemberRole = CompanyMember["role"];

const WRITE_ROLES: readonly string[] = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
  CompanyMemberRole.ACCOUNTANT,
  CompanyMemberRole.MEMBER,
];
const ADMIN_ROLES: readonly string[] = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
];
const COST_ROLES: readonly string[] = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
  CompanyMemberRole.ACCOUNTANT,
];

/** Projects and tasks: everyone except VIEWER. */
export function canWriteProjects(role: MemberRole): boolean {
  return WRITE_ROLES.includes(role);
}

/** Log and change anyone's hours. */
export function isProjectsAdmin(role: MemberRole): boolean {
  return ADMIN_ROLES.includes(role);
}

/** Employee cost and profitability: OWNER, ADMIN and ACCOUNTANT. */
export function canSeeCost(role: MemberRole): boolean {
  return COST_ROLES.includes(role);
}

/** Invoices are accounting documents: same roles as invoice create. */
export function canInvoice(role: MemberRole): boolean {
  return canManageCompanyDocuments(role);
}

export function projectsForbidden(
  locale: CountryLanguage,
): ResponseType<never> {
  const { t } = scopedTranslation.scopedT(locale);
  return fail({
    message: t("errors.forbidden.description"),
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
}

export function projectsNotFound(locale: CountryLanguage): ErrorResponseType {
  const { t } = scopedTranslation.scopedT(locale);
  return fail({
    message: t("errors.notFound.description"),
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
}

export function projectsServerError(
  locale: CountryLanguage,
): ResponseType<never> {
  const { t } = scopedTranslation.scopedT(locale);
  return fail({
    message: t("errors.server.description"),
    errorType: ErrorResponseTypes.INTERNAL_ERROR,
  });
}

export function projectsInvalid(
  message: TranslatedKeyType,
): ResponseType<never> {
  return fail({ message, errorType: ErrorResponseTypes.VALIDATION_ERROR });
}

export function projectsConflict(
  message: TranslatedKeyType,
): ResponseType<never> {
  return fail({ message, errorType: ErrorResponseTypes.CONFLICT });
}

/** Caller's membership with at least `minimumRole` (null = any role). */
export async function requireProjectsMember(
  userId: string,
  companyId: string,
  minimumRole: MemberRole | null,
  logger: EndpointLogger,
  locale: CountryLanguage,
  reader: ProjectsReader = db,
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
      ? projectsForbidden(locale)
      : member;
  }
  return member;
}

/**
 * The company a list works on: the requested one (membership checked) or,
 * without one, the caller's oldest active company.
 */
export async function resolveProjectsCompany(
  userId: string,
  companyId: string | undefined,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<CompanyMember | null>> {
  if (companyId) {
    return requireProjectsMember(userId, companyId, null, logger, locale);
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
  return requireProjectsMember(userId, member.companyId, null, logger, locale);
}

/** Company-scoped row: other companies' rows are NOT_FOUND. */
async function authorizeRow<TRow extends { companyId: string }>(
  row: TRow | undefined,
  target: { kind: "project" | "task" | "timesheet-entry"; id: string },
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
  reader: ProjectsReader,
): Promise<ResponseType<{ row: TRow; member: CompanyMember }>> {
  if (!row) {
    return withRouteFailureSource(
      projectsNotFound(locale),
      "handler-result",
      "projects-record-missing",
      {
        recordTargetTag: hashHttpRefusalGroup("projects-record-target", [
          target.kind,
          target.id.toLowerCase(),
        ]),
      },
    );
  }
  const member = await requireProjectsMember(
    userId,
    row.companyId,
    null,
    logger,
    locale,
    reader,
  );
  if (!member.success) {
    return member.errorType === ErrorResponseTypes.FORBIDDEN
      ? withRouteFailureSource(
          projectsNotFound(locale),
          "handler-result",
          "projects-record-company-access-denied",
        )
      : member;
  }
  return success({ row, member: member.data });
}

export async function loadProject(
  projectId: string,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
  reader: ProjectsReader = db,
): Promise<ResponseType<{ row: Project; member: CompanyMember }>> {
  const [row] = await reader
    .select()
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);
  return authorizeRow(
    row,
    { kind: "project", id: projectId },
    userId,
    logger,
    locale,
    reader,
  );
}

export async function loadTask(
  taskId: string,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
  reader: ProjectsReader = db,
  lock?: "update",
): Promise<ResponseType<{ row: ProjectTask; member: CompanyMember }>> {
  const query = reader
    .select()
    .from(projectTasks)
    .where(eq(projectTasks.id, taskId))
    .limit(1);
  const [row] = await (lock ? query.for(lock) : query);
  return authorizeRow(
    row,
    { kind: "task", id: taskId },
    userId,
    logger,
    locale,
    reader,
  );
}

export async function loadEntry(
  entryId: string,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
  reader: ProjectsReader = db,
): Promise<ResponseType<{ row: TimesheetEntry; member: CompanyMember }>> {
  const [row] = await reader
    .select()
    .from(timesheetEntries)
    .where(eq(timesheetEntries.id, entryId))
    .limit(1);
  return authorizeRow(
    row,
    { kind: "timesheet-entry", id: entryId },
    userId,
    logger,
    locale,
    reader,
  );
}

/** The employee of this company linked to the login, if any. */
export async function linkedEmployeeId(
  reader: ProjectsReader,
  companyId: string,
  userId: string,
): Promise<string | null> {
  const [row] = await reader
    .select({ id: hrEmployees.id })
    .from(hrEmployees)
    .where(
      and(eq(hrEmployees.companyId, companyId), eq(hrEmployees.userId, userId)),
    )
    .limit(1);
  return row?.id ?? null;
}

/** An employee of this company (active or not), or null. */
export async function companyEmployee(
  reader: ProjectsReader,
  companyId: string,
  employeeId: string,
): Promise<{ id: string; name: string; isActive: boolean } | null> {
  const [row] = await reader
    .select({
      id: hrEmployees.id,
      name: hrEmployees.name,
      isActive: hrEmployees.isActive,
    })
    .from(hrEmployees)
    .where(
      and(eq(hrEmployees.id, employeeId), eq(hrEmployees.companyId, companyId)),
    )
    .limit(1);
  return row ?? null;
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

export function optionalNumber(
  value: number | null | undefined,
): string | null | undefined {
  return value === undefined
    ? undefined
    : value === null
      ? null
      : String(value);
}

export function numberOrNull(value: string | null): number | null {
  return value === null ? null : Number(value);
}
