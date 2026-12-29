/**
 * Timesheet write rules shared by create, update and delete: whose hours a
 * caller may log, project and task of the same company, at most 24 hours per
 * employee and day, and billed hours stay locked.
 */

import "server-only";

import { and, eq, ne, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";

import type { CompanyMember } from "@/companies/db";
import { ensureAdministratorEmployee } from "@/hr/employee/shared/write";
import { paymentInvoices } from "@/payment/db";

import {
  type Project,
  projects,
  projectTasks,
  timesheetEntries,
} from "../../db";
import { ProjectBillingMode, ProjectStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  canWriteProjects,
  companyEmployee,
  isProjectsAdmin,
  linkedEmployeeId,
  projectsConflict,
  projectsForbidden,
  projectsInvalid,
  type ProjectsReader,
} from "../../shared/access";
import { hoursOf } from "../../shared/billing";

export const MAX_HOURS_PER_DAY = 24;

/**
 * The employee the caller logs for: their own linked employee, or anyone of
 * the company for OWNER and ADMIN.
 */
export async function resolveTimesheetEmployee(
  reader: Parameters<typeof ensureAdministratorEmployee>[0],
  member: CompanyMember,
  requestedEmployeeId: string | undefined,
  locale: CountryLanguage,
): Promise<ResponseType<string>> {
  const { t } = scopedTranslation.scopedT(locale);
  const linked = await linkedEmployeeId(
    reader,
    member.companyId,
    member.userId,
  );
  const own =
    linked ??
    (requestedEmployeeId === undefined
      ? await ensureAdministratorEmployee(reader, member)
      : null);
  const employeeId = requestedEmployeeId ?? own;
  if (!employeeId) {
    return projectsInvalid(t("errors.noLinkedEmployee"));
  }
  if (employeeId !== own && !isProjectsAdmin(member.role)) {
    return projectsForbidden(locale);
  }
  const employee = await companyEmployee(reader, member.companyId, employeeId);
  if (!employee) {
    return projectsInvalid(t("errors.unknownEmployee"));
  }
  if (!employee.isActive) {
    return projectsInvalid(
      t("errors.employeeInactive", { name: employee.name }),
    );
  }
  return success(employee.id);
}

/**
 * An entry's own hourly rate overrides the project rate on the invoice, so
 * only OWNER/ADMIN or the project's manager may set it.
 */
export async function checkEntryRate(
  reader: ProjectsReader,
  member: CompanyMember,
  projectId: string,
  rateGiven: boolean,
  locale: CountryLanguage,
): Promise<ResponseType<true>> {
  if (!rateGiven || isProjectsAdmin(member.role)) {
    return success(true);
  }
  const [project] = await reader
    .select({ managerEmployeeId: projects.managerEmployeeId })
    .from(projects)
    .where(
      and(eq(projects.id, projectId), eq(projects.companyId, member.companyId)),
    )
    .limit(1);
  const own = await linkedEmployeeId(reader, member.companyId, member.userId);
  if (own && project?.managerEmployeeId === own) {
    return success(true);
  }
  const { t } = scopedTranslation.scopedT(locale);
  return fail({
    message: t("errors.rateManagersOnly"),
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
}

/** May the caller change this entry? Own hours, or any for OWNER/ADMIN. */
export async function canChangeEntry(
  reader: ProjectsReader,
  member: CompanyMember,
  employeeId: string,
): Promise<boolean> {
  if (!canWriteProjects(member.role)) {
    return false;
  }
  if (isProjectsAdmin(member.role)) {
    return true;
  }
  const own = await linkedEmployeeId(reader, member.companyId, member.userId);
  return own === employeeId;
}

export function projectAcceptsHours(status: Project["status"]): boolean {
  return status !== ProjectStatus.DONE && status !== ProjectStatus.CANCELLED;
}

/** A project of the company that still takes hours. */
export async function loadOpenProject(
  reader: ProjectsReader,
  companyId: string,
  projectId: string,
  locale: CountryLanguage,
): Promise<ResponseType<Project>> {
  const { t } = scopedTranslation.scopedT(locale);
  const [project] = await reader
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.companyId, companyId)))
    .limit(1);
  if (!project) {
    return projectsInvalid(t("errors.unknownProject"));
  }
  if (!projectAcceptsHours(project.status)) {
    return projectsConflict(t("errors.projectClosed", { name: project.name }));
  }
  return success(project);
}

export async function checkTask(
  reader: ProjectsReader,
  projectId: string,
  taskId: string | null | undefined,
  locale: CountryLanguage,
): Promise<ResponseType<true>> {
  if (!taskId) {
    return success(true);
  }
  const { t } = scopedTranslation.scopedT(locale);
  const [task] = await reader
    .select({ id: projectTasks.id })
    .from(projectTasks)
    .where(
      and(eq(projectTasks.id, taskId), eq(projectTasks.projectId, projectId)),
    )
    .limit(1);
  return task ? success(true) : projectsInvalid(t("errors.unknownTask"));
}

/** At most 24 hours per employee and day, this entry included. */
export async function checkDailyHours(
  reader: ProjectsReader,
  employeeId: string,
  entryDate: string,
  hours: number,
  selfId: string | null,
  locale: CountryLanguage,
): Promise<ResponseType<true>> {
  const { t } = scopedTranslation.scopedT(locale);
  const [row] = await reader
    .select({
      total: sql<string>`coalesce(sum(${timesheetEntries.hours}), 0)`,
    })
    .from(timesheetEntries)
    .where(
      and(
        eq(timesheetEntries.employeeId, employeeId),
        eq(timesheetEntries.entryDate, entryDate),
        selfId ? ne(timesheetEntries.id, selfId) : undefined,
      ),
    );
  const logged = hoursOf(Number(row?.total ?? 0));
  if (hoursOf(logged + hours) > MAX_HOURS_PER_DAY) {
    return projectsConflict(
      t("errors.dayFull", {
        date: entryDate,
        logged: String(logged),
        left: String(hoursOf(Math.max(0, MAX_HOURS_PER_DAY - logged))),
      }),
    );
  }
  return success(true);
}

/** Billed hours are locked: CONFLICT naming the invoice. */
export async function refuseIfInvoiced(
  reader: ProjectsReader,
  invoiceId: string | null,
  locale: CountryLanguage,
): Promise<ResponseType<true>> {
  if (!invoiceId) {
    return success(true);
  }
  const { t } = scopedTranslation.scopedT(locale);
  const [invoice] = await reader
    .select({
      number: sql<string>`coalesce(${paymentInvoices.invoiceNumber}, ${paymentInvoices.providerInvoiceId})`,
    })
    .from(paymentInvoices)
    .where(eq(paymentInvoices.id, invoiceId))
    .limit(1);
  return projectsConflict(
    t("errors.entryInvoiced", { invoice: invoice?.number ?? invoiceId }),
  );
}

/** Billable by default unless the project is not billed at all. */
export function defaultBillable(project: Project): boolean {
  return project.billingMode !== ProjectBillingMode.NON_BILLABLE;
}
