/**
 * Project Record Repository
 * Every member reads the project and its counts. Profitability (employee
 * cost) only for OWNER, ADMIN and ACCOUNTANT.
 */

import "server-only";

import { and, count, desc, eq, inArray, isNotNull, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { contactPartners } from "@/contacts/db";
import { hrEmployees } from "@/hr/db";
import { paymentInvoices } from "@/payment/db";

import { projects, projectTasks, timesheetEntries } from "../../../db";
import { ProjectTaskStatus } from "../../../enum";
import {
  canInvoice,
  canSeeCost,
  canWriteProjects,
  loadProject,
  numberOrNull,
  projectsServerError,
} from "../../../shared/access";
import {
  figuresFor,
  hoursOf,
  money,
  projectFigures,
  projectInvoiceIds,
  projectRevenue,
  releaseVoidedEntries,
} from "../../../shared/billing";
import { projectOverdue } from "../../../shared/deadline";
import type { ProjectGetResponseOutput } from "./definition";

const CLOSED_TASK_STATUSES = [
  ProjectTaskStatus.DONE,
  ProjectTaskStatus.CANCELLED,
];

export class ProjectGetRepository {
  static async getProject(
    projectId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ProjectGetResponseOutput>> {
    try {
      const access = await loadProject(projectId, userId, logger, locale);
      if (!access.success) {
        return access;
      }
      const { row: project, member } = access.data;
      await releaseVoidedEntries(db, project.companyId);
      const [partner] = project.partnerId
        ? await db
            .select({ name: contactPartners.name })
            .from(contactPartners)
            .where(eq(contactPartners.id, project.partnerId))
            .limit(1)
        : [];
      const [manager] = project.managerEmployeeId
        ? await db
            .select({ name: hrEmployees.name })
            .from(hrEmployees)
            .where(eq(hrEmployees.id, project.managerEmployeeId))
            .limit(1)
        : [];
      const [schedule] = await db
        .select({ overdue: projectOverdue })
        .from(projects)
        .where(eq(projects.id, project.id));
      const [tasks] = await db
        .select({
          total: count(),
          open: sql<number>`count(*) filter (where ${projectTasks.status} not in (${sql.join(
            CLOSED_TASK_STATUSES.map((status) => sql`${status}`),
            sql`, `,
          )}))`.mapWith(Number),
        })
        .from(projectTasks)
        .where(eq(projectTasks.projectId, project.id));
      const figure = figuresFor(
        await projectFigures(db, project.companyId, [project.id]),
        project.id,
      );
      const billed = await db
        .select({
          invoiceId: timesheetEntries.invoiceId,
          hours: sql<string>`sum(${timesheetEntries.hours})`,
          periodStart: sql<string>`min(${timesheetEntries.entryDate})`,
          periodEnd: sql<string>`max(${timesheetEntries.entryDate})`,
        })
        .from(timesheetEntries)
        .where(
          and(
            eq(timesheetEntries.projectId, project.id),
            isNotNull(timesheetEntries.invoiceId),
          ),
        )
        .groupBy(timesheetEntries.invoiceId);
      // Hours invoices and milestone invoices of the project.
      const invoiceIds = await projectInvoiceIds(
        db,
        project.companyId,
        project.id,
      );
      const invoiceRows = invoiceIds.length
        ? await db
            .select({
              invoiceId: paymentInvoices.id,
              number: sql<string>`coalesce(${paymentInvoices.invoiceNumber}, ${paymentInvoices.providerInvoiceId})`,
              status: paymentInvoices.status,
              createdAt: paymentInvoices.createdAt,
            })
            .from(paymentInvoices)
            .where(inArray(paymentInvoices.id, invoiceIds))
            .orderBy(desc(paymentInvoices.createdAt))
        : [];
      // Revenue and employee cost both in the company currency.
      const earned = canSeeCost(member.role)
        ? await projectRevenue(db, project.companyId, project.id)
        : null;
      if (earned && earned.unconvertedDocuments > 0) {
        logger.warn("Project revenue left out documents without a rate", {
          projectId: project.id,
          documents: earned.unconvertedDocuments,
        });
      }
      const entriesByInvoice = new Map(
        billed.map((row) => [row.invoiceId, row]),
      );

      return success({
        id: project.id,
        companyId: project.companyId,
        name: project.name,
        code: project.code,
        status: project.status,
        partnerId: project.partnerId,
        partnerName: partner?.name ?? null,
        managerEmployeeId: project.managerEmployeeId,
        managerName: manager?.name ?? null,
        billingMode: project.billingMode,
        hourlyRate: numberOrNull(project.hourlyRate),
        fixedPrice: numberOrNull(project.fixedPrice),
        currency: project.currency,
        budgetHours: numberOrNull(project.budgetHours),
        dimensionId: project.dimensionId,
        startDate: project.startDate,
        endDate: project.endDate,
        overdue: schedule?.overdue ?? false,
        description: project.description,
        canWrite: canWriteProjects(member.role),
        canInvoice: canInvoice(member.role),
        tasksOpen: tasks?.open ?? 0,
        tasksTotal: tasks?.total ?? 0,
        hoursLogged: figure.hoursLogged,
        billableHours: figure.billableHours,
        toInvoiceHours: figure.toInvoiceHours,
        toInvoiceAmount: figure.toInvoiceAmount,
        invoicedHours: figure.invoicedHours,
        invoicedAmount: figure.invoicedAmount,
        invoices: invoiceRows.map((invoice) => {
          const linked = entriesByInvoice.get(invoice.invoiceId);
          return {
            invoiceId: invoice.invoiceId,
            number: invoice.number,
            status: invoice.status,
            hours: linked ? hoursOf(Number(linked.hours)) : 0,
            periodStart: linked?.periodStart ?? null,
            periodEnd: linked?.periodEnd ?? null,
            createdAt: invoice.createdAt.toISOString(),
          };
        }),
        profitability: earned
          ? {
              revenue: earned.revenue,
              cost: figure.costAmount,
              margin: money(earned.revenue - figure.costAmount),
              currency: earned.currency,
              costUnknownHours: figure.costUnknownHours,
            }
          : undefined,
      });
    } catch (error) {
      logger.error("Failed to read project", parseError(error));
      return projectsServerError(locale);
    }
  }
}
