/**
 * Timesheet write rules shared by create, update and delete: whose hours a
 * caller may log, project and task of the same company, begin, end and breaks
 * that fit together, at most 24 hours per employee and day, and billed hours
 * stay locked.
 */

import "server-only";

import { and, eq, inArray, ne, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";

import type { CompanyMember } from "@/companies/db";
import { ensureAdministratorEmployee } from "@/hr/employee/shared/write";
import {
  clockTime,
  hoursFromMinutes,
  type Shift,
  shiftsOverlap,
  workedMinutes,
} from "@/hr/shared/working-time";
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

const DAY_MS = 86_400_000;

/** A calendar day `offset` days away, both "YYYY-MM-DD". */
export function shiftDay(day: string, offset: number): string {
  return new Date(Date.parse(day) + offset * DAY_MS).toISOString().slice(0, 10);
}

/** The time columns of an entry as it will be stored. */
export interface WorkTime {
  hours: number;
  startTime: string | null;
  endTime: string | null;
  breakMinutes: number;
}

/**
 * Hours as entered, or as they follow from begin, end and break. `stored` is
 * the entry being corrected: a field left out keeps its value.
 */
export function resolveWorkTime(
  input: {
    hours?: number;
    startTime?: string | null;
    endTime?: string | null;
    breakMinutes?: number;
  },
  stored: WorkTime | null,
  locale: CountryLanguage,
): ResponseType<WorkTime> {
  const { t } = scopedTranslation.scopedT(locale);
  const startTime = clockTime(
    input.startTime === undefined ? stored?.startTime : input.startTime,
  );
  const endTime = clockTime(
    input.endTime === undefined ? stored?.endTime : input.endTime,
  );
  const given = input.hours === undefined ? undefined : hoursOf(input.hours);
  if (!startTime && !endTime) {
    const hours = given ?? stored?.hours;
    if (hours === undefined) {
      return projectsInvalid(t("errors.hoursOrTimes"));
    }
    return input.breakMinutes
      ? projectsInvalid(t("errors.breakWithoutTimes"))
      : success({ hours, startTime, endTime, breakMinutes: 0 });
  }
  if (!startTime || !endTime) {
    return projectsInvalid(t("errors.startAndEnd"));
  }
  const breakMinutes = input.breakMinutes ?? stored?.breakMinutes ?? 0;
  const minutes = workedMinutes({ startTime, endTime, breakMinutes });
  if (startTime === endTime || minutes < 1) {
    return projectsInvalid(t("errors.noTimeWorked"));
  }
  const hours = hoursFromMinutes(minutes);
  // Hours that only repeat the stored ones came along with the form.
  if (given !== undefined && given !== hours && given !== stored?.hours) {
    return projectsInvalid(
      t("errors.hoursDiffer", { hours: String(hours), given: String(given) }),
    );
  }
  return success({ hours, startTime, endTime, breakMinutes });
}

/** Nobody works twice at once: timed entries of an employee never overlap. */
export async function checkOverlap(
  reader: ProjectsReader,
  employeeId: string,
  entryDate: string,
  time: WorkTime,
  selfId: string | null,
  locale: CountryLanguage,
): Promise<ResponseType<true>> {
  const { startTime, endTime, breakMinutes } = time;
  if (!startTime || !endTime) {
    return success(true);
  }
  const own: Shift = { startTime, endTime, breakMinutes };
  const rows = await reader
    .select({
      entryDate: timesheetEntries.entryDate,
      startTime: timesheetEntries.startTime,
      endTime: timesheetEntries.endTime,
    })
    .from(timesheetEntries)
    .where(
      and(
        eq(timesheetEntries.employeeId, employeeId),
        inArray(timesheetEntries.entryDate, [
          shiftDay(entryDate, -1),
          entryDate,
          shiftDay(entryDate, 1),
        ]),
        selfId ? ne(timesheetEntries.id, selfId) : undefined,
      ),
    );
  for (const row of rows) {
    const start = clockTime(row.startTime);
    const end = clockTime(row.endTime);
    const offset = (Date.parse(row.entryDate) - Date.parse(entryDate)) / DAY_MS;
    if (
      start &&
      end &&
      shiftsOverlap(
        own,
        { startTime: start, endTime: end, breakMinutes: 0 },
        offset,
      )
    ) {
      const { t } = scopedTranslation.scopedT(locale);
      return projectsConflict(
        t("errors.timesOverlap", { date: row.entryDate, start, end }),
      );
    }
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
