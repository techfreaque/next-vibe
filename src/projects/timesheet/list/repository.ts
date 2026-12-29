/**
 * Timesheet List Repository
 * Every member reads the hours of the company. Voided invoices release their
 * hours first, so "to invoice" is always current.
 */

import "server-only";

import {
  and,
  count,
  desc,
  eq,
  gte,
  ilike,
  isNotNull,
  isNull,
  lte,
  or,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { documentPage, documentSearchPattern } from "@/finance/document-list";
import { hrEmployees } from "@/hr/db";
import { paymentInvoices } from "@/payment/db";

import { projects, projectTasks, timesheetEntries } from "../../db";
import {
  ProjectsScope,
  TimesheetBillingState,
  type TimesheetBillingStateValue,
  TimesheetPeriod,
  type TimesheetPeriodValue,
} from "../../enum";
import {
  canWriteProjects,
  isProjectsAdmin,
  linkedEmployeeId,
  numberOrNull,
  projectsServerError,
  resolveProjectsCompany,
} from "../../shared/access";
import { hoursOf, releaseVoidedEntries } from "../../shared/billing";
import { isoDay } from "../../shared/definition-shared";
import { projectAcceptsHours } from "../shared/write";
import type {
  TimesheetListRequestOutput,
  TimesheetListResponseOutput,
} from "./definition";

const DAY_MS = 86_400_000;

/** First and last day of a period (weeks start on Monday, UTC days). */
export function periodRange(
  period: typeof TimesheetPeriodValue,
  today: Date = new Date(),
): { from: string; to: string } | null {
  const day = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
  );
  const monday = new Date(day.getTime() - ((day.getUTCDay() + 6) % 7) * DAY_MS);
  switch (period) {
    case TimesheetPeriod.THIS_WEEK:
      return {
        from: isoDay(monday),
        to: isoDay(new Date(monday.getTime() + 6 * DAY_MS)),
      };
    case TimesheetPeriod.LAST_WEEK:
      return {
        from: isoDay(new Date(monday.getTime() - 7 * DAY_MS)),
        to: isoDay(new Date(monday.getTime() - DAY_MS)),
      };
    case TimesheetPeriod.THIS_MONTH:
      return {
        from: isoDay(
          new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), 1)),
        ),
        to: isoDay(
          new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth() + 1, 0)),
        ),
      };
    default:
      return null;
  }
}

function billingStateOf(row: {
  billable: boolean;
  invoiceId: string | null;
}): typeof TimesheetBillingStateValue {
  if (row.invoiceId) {
    return TimesheetBillingState.INVOICED;
  }
  return row.billable
    ? TimesheetBillingState.TO_INVOICE
    : TimesheetBillingState.NON_BILLABLE;
}

export class TimesheetListRepository {
  static async listEntries(
    data: TimesheetListRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TimesheetListResponseOutput>> {
    try {
      const resolved = await resolveProjectsCompany(
        userId,
        data.companyId,
        logger,
        locale,
      );
      if (!resolved.success) {
        return resolved;
      }
      const member = resolved.data;
      const range = periodRange(data.period);
      if (!member) {
        return success({
          total: 0,
          ...documentPage(0, data.page, data.pageSize),
          selectedCompanyId: null,
          canWrite: false,
          totalHours: 0,
          periodStart: range?.from ?? null,
          entries: [],
        });
      }
      const companyId = member.companyId;
      await releaseVoidedEntries(db, companyId);
      const own = await linkedEmployeeId(db, companyId, userId);
      const pattern = data.search
        ? documentSearchPattern(data.search)
        : undefined;
      const where = and(
        eq(timesheetEntries.companyId, companyId),
        data.scope === ProjectsScope.MINE
          ? own
            ? eq(timesheetEntries.employeeId, own)
            : sql`false`
          : undefined,
        range
          ? and(
              gte(timesheetEntries.entryDate, range.from),
              lte(timesheetEntries.entryDate, range.to),
            )
          : undefined,
        data.billingState === TimesheetBillingState.TO_INVOICE
          ? and(
              eq(timesheetEntries.billable, true),
              isNull(timesheetEntries.invoiceId),
            )
          : data.billingState === TimesheetBillingState.INVOICED
            ? isNotNull(timesheetEntries.invoiceId)
            : data.billingState === TimesheetBillingState.NON_BILLABLE
              ? and(
                  eq(timesheetEntries.billable, false),
                  isNull(timesheetEntries.invoiceId),
                )
              : undefined,
        data.projectId
          ? eq(timesheetEntries.projectId, data.projectId)
          : undefined,
        data.employeeId
          ? eq(timesheetEntries.employeeId, data.employeeId)
          : undefined,
        pattern
          ? or(
              ilike(timesheetEntries.description, pattern),
              ilike(projects.name, pattern),
              ilike(hrEmployees.name, pattern),
            )
          : undefined,
      );
      const [totals] = await db
        .select({
          value: count(),
          hours: sql<string>`coalesce(sum(${timesheetEntries.hours}), 0)`,
        })
        .from(timesheetEntries)
        .innerJoin(projects, eq(projects.id, timesheetEntries.projectId))
        .innerJoin(hrEmployees, eq(hrEmployees.id, timesheetEntries.employeeId))
        .where(where);
      const total = totals?.value ?? 0;
      const pagination = documentPage(total, data.page, data.pageSize);
      const rows = await db
        .select({
          id: timesheetEntries.id,
          entryDate: timesheetEntries.entryDate,
          employeeId: timesheetEntries.employeeId,
          employeeName: hrEmployees.name,
          projectId: timesheetEntries.projectId,
          projectName: projects.name,
          projectStatus: projects.status,
          taskId: timesheetEntries.taskId,
          taskTitle: projectTasks.title,
          description: timesheetEntries.description,
          hours: timesheetEntries.hours,
          billable: timesheetEntries.billable,
          hourlyRate: timesheetEntries.hourlyRate,
          invoiceId: timesheetEntries.invoiceId,
          invoiceNumber: sql<
            string | null
          >`coalesce(${paymentInvoices.invoiceNumber}, ${paymentInvoices.providerInvoiceId})`,
        })
        .from(timesheetEntries)
        .innerJoin(projects, eq(projects.id, timesheetEntries.projectId))
        .innerJoin(hrEmployees, eq(hrEmployees.id, timesheetEntries.employeeId))
        .leftJoin(projectTasks, eq(projectTasks.id, timesheetEntries.taskId))
        .leftJoin(
          paymentInvoices,
          eq(paymentInvoices.id, timesheetEntries.invoiceId),
        )
        .where(where)
        .orderBy(
          desc(timesheetEntries.entryDate),
          desc(timesheetEntries.createdAt),
          desc(timesheetEntries.id),
        )
        .limit(data.pageSize)
        .offset((pagination.currentPage - 1) * data.pageSize);
      const admin = isProjectsAdmin(member.role);
      const writer = canWriteProjects(member.role);

      return success({
        total,
        ...pagination,
        selectedCompanyId: companyId,
        canWrite: writer,
        totalHours: hoursOf(Number(totals?.hours ?? 0)),
        periodStart: range?.from ?? null,
        entries: rows.map(({ projectStatus, ...row }) => ({
          ...row,
          hours: Number(row.hours),
          hourlyRate: numberOrNull(row.hourlyRate),
          billingState: billingStateOf(row),
          canChange:
            writer &&
            row.invoiceId === null &&
            projectAcceptsHours(projectStatus) &&
            (admin || row.employeeId === own),
        })),
      });
    } catch (error) {
      logger.error("Failed to list hours", parseError(error));
      return projectsServerError(locale);
    }
  }
}
