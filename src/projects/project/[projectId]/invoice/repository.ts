/**
 * Project Invoice Repository
 * Builds the invoice lines from the project's hours and creates ONE draft
 * customer invoice through the invoice create repository (the same code the
 * invoice create endpoint runs; no invoice rows are written here). Then the
 * hours are locked and marked as billed in one transaction. If another run
 * billed some of them meanwhile, the new draft is discarded and nothing is
 * marked.
 */

import "server-only";

import { and, asc, eq, gte, inArray, isNull, lte, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { accountingDimensions } from "@/chart-of-accounts/dimensions/db";
import { companies } from "@/companies/db";
import { hrEmployees } from "@/hr/db";
import { paymentInvoiceLines, paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import { InvoiceVoidRepository } from "@/payment/invoice/[invoiceId]/void/repository";
import { InvoiceCreateRepository } from "@/payment/invoice/create/repository";
import { getCountryProfile, vatRatesOn } from "@/tax/compliance/profiles";
import { getCompanyTaxRegime } from "@/tax/regime/policy";

import { type Project, projectTasks, timesheetEntries } from "../../../db";
import {
  InvoiceGrouping,
  ProjectBillingMode,
  ProjectInvoiceMode,
} from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  canInvoice,
  loadProject,
  projectsConflict,
  projectsForbidden,
  projectsInvalid,
  projectsServerError,
} from "../../../shared/access";
import { hoursOf, money, releaseVoidedEntries } from "../../../shared/billing";
import { isoDay } from "../../../shared/definition-shared";
import type {
  ProjectInvoiceRequestOutput,
  ProjectInvoiceResponseOutput,
} from "./definition";

interface DraftLine {
  description: string;
  quantity: number;
  unitPrice: number;
  entryIds: string[];
}

/**
 * The project's dimension while it is active: every invoice line carries it,
 * so the P&L by dimension shows the project's revenue.
 */
async function activeProjectDimension(
  project: Project,
): Promise<{ dimensionId?: string }> {
  if (!project.dimensionId) {
    return {};
  }
  const [row] = await db
    .select({ id: accountingDimensions.id })
    .from(accountingDimensions)
    .where(
      and(
        eq(accountingDimensions.id, project.dimensionId),
        eq(accountingDimensions.companyId, project.companyId),
        eq(accountingDimensions.isActive, true),
      ),
    )
    .limit(1);
  return row ? { dimensionId: row.id } : {};
}

/** The company's standard VAT rate today; 0 under an exempt regime. */
export async function defaultTaxRate(companyId: string): Promise<number> {
  const today = new Date();
  const regime = await getCompanyTaxRegime(db, companyId, today);
  if (regime.exempt) {
    return 0;
  }
  const [company] = await db
    .select({ country: companies.country })
    .from(companies)
    .where(eq(companies.id, companyId))
    .limit(1);
  const rates = vatRatesOn(getCountryProfile(company?.country), today);
  return (
    rates.find((rate) => rate.isDefault && rate.kind === "standard")?.rate ??
    rates.find((rate) => rate.kind === "standard")?.rate ??
    0
  );
}

export class ProjectInvoiceRepository {
  static async invoiceProject(
    projectId: string,
    data: ProjectInvoiceRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ProjectInvoiceResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await loadProject(projectId, userId, logger, locale);
      if (!access.success) {
        return access;
      }
      const { row: project, member } = access.data;
      if (!canInvoice(member.role)) {
        return projectsForbidden(locale);
      }
      if (!project.partnerId) {
        return projectsInvalid(t("errors.noPartner"));
      }
      if (project.billingMode === ProjectBillingMode.NON_BILLABLE) {
        return projectsConflict(t("errors.notBillable"));
      }
      const taxRate = data.taxRate ?? (await defaultTaxRate(project.companyId));

      if (data.mode === ProjectInvoiceMode.MILESTONE) {
        return await ProjectInvoiceRepository.invoiceMilestone(
          project,
          data,
          taxRate,
          userId,
          logger,
          locale,
        );
      }
      if (project.billingMode !== ProjectBillingMode.TIME_AND_MATERIALS) {
        return projectsConflict(t("errors.fixedPriceUseMilestone"));
      }

      if (
        data.fromDate &&
        data.upToDate &&
        isoDay(data.fromDate) > isoDay(data.upToDate)
      ) {
        return projectsInvalid(t("projectInvoice.widget.invalidPeriod"));
      }

      await releaseVoidedEntries(db, project.companyId);
      const entries = await db
        .select({
          id: timesheetEntries.id,
          hours: timesheetEntries.hours,
          hourlyRate: timesheetEntries.hourlyRate,
          entryDate: timesheetEntries.entryDate,
          description: timesheetEntries.description,
          taskId: timesheetEntries.taskId,
          taskTitle: projectTasks.title,
          employeeId: timesheetEntries.employeeId,
          employeeName: hrEmployees.name,
        })
        .from(timesheetEntries)
        .innerJoin(hrEmployees, eq(hrEmployees.id, timesheetEntries.employeeId))
        .leftJoin(projectTasks, eq(projectTasks.id, timesheetEntries.taskId))
        .where(
          and(
            eq(timesheetEntries.projectId, project.id),
            eq(timesheetEntries.billable, true),
            isNull(timesheetEntries.invoiceId),
            data.fromDate
              ? gte(timesheetEntries.entryDate, isoDay(data.fromDate))
              : undefined,
            data.upToDate
              ? lte(timesheetEntries.entryDate, isoDay(data.upToDate))
              : undefined,
            data.entryIds?.length
              ? inArray(timesheetEntries.id, data.entryIds)
              : undefined,
          ),
        )
        .orderBy(
          asc(timesheetEntries.entryDate),
          asc(timesheetEntries.createdAt),
        );
      if (
        data.entryIds?.length &&
        entries.length !== new Set(data.entryIds).size
      ) {
        return projectsConflict(t("errors.selectionNotBillable"));
      }
      if (entries.length === 0) {
        return projectsConflict(t("errors.nothingToInvoice"));
      }

      // One line per task (or employee) and rate, in first-logged order.
      const lines = new Map<string, DraftLine>();
      for (const entry of entries) {
        const rate =
          entry.hourlyRate === null
            ? project.hourlyRate === null
              ? null
              : Number(project.hourlyRate)
            : Number(entry.hourlyRate);
        if (rate === null) {
          return projectsInvalid(t("errors.noRate"));
        }
        const byEmployee = data.grouping === InvoiceGrouping.PER_EMPLOYEE;
        const subject = byEmployee
          ? entry.employeeName
          : (entry.taskTitle ?? entry.description);
        const key = JSON.stringify([
          byEmployee ? "employee" : entry.taskId ? "task" : "activity",
          byEmployee ? entry.employeeId : (entry.taskId ?? entry.description),
          rate,
        ]);
        const line = lines.get(key) ?? {
          description: `${project.name}: ${subject}`,
          quantity: 0,
          unitPrice: rate,
          entryIds: [],
        };
        line.quantity = hoursOf(line.quantity + Number(entry.hours));
        line.entryIds.push(entry.id);
        lines.set(key, line);
      }
      const drafts = [...lines.values()];
      const lastDay = entries.at(-1)?.entryDate;
      const dimension = await activeProjectDimension(project);

      const created = await InvoiceCreateRepository.createInvoice(
        userId,
        {
          companyId: project.companyId,
          partnerId: project.partnerId,
          currency: project.currency,
          supplyDate: lastDay
            ? new Date(`${lastDay}T00:00:00.000Z`)
            : undefined,
          notes: project.code
            ? `${project.code} · ${project.name}`
            : project.name,
          lineItems: drafts.map((line) => ({
            description: line.description.slice(0, 500),
            quantity: line.quantity,
            unitPrice: line.unitPrice,
            taxRate,
            ...dimension,
          })),
        },
        logger,
        locale,
      );
      if (!created.success) {
        return created;
      }
      const invoiceId = created.data.invoice.id;
      const invoiceLines = await db
        .select({
          id: paymentInvoiceLines.id,
          sortOrder: paymentInvoiceLines.sortOrder,
          taxAmount: paymentInvoiceLines.taxAmount,
          lineTotal: paymentInvoiceLines.lineTotal,
        })
        .from(paymentInvoiceLines)
        .where(eq(paymentInvoiceLines.invoiceId, invoiceId))
        .orderBy(asc(paymentInvoiceLines.sortOrder));
      if (invoiceLines.length !== drafts.length) {
        logger.error("Project invoice lines do not match the draft", {
          invoiceId,
          expected: drafts.length,
          found: invoiceLines.length,
        });
        await ProjectInvoiceRepository.discardDraft(
          invoiceId,
          userId,
          logger,
          locale,
        );
        return projectsServerError(locale);
      }

      const entryIds = entries.map((entry) => entry.id);
      const marked = await db.transaction(async (tx) => {
        // Lock the hours; a parallel run may have billed some of them, and
        // an edit since they were read (hours, rate, billable) would no
        // longer match the draft's lines: then the draft is voided.
        const open = await tx
          .select({
            id: timesheetEntries.id,
            hours: timesheetEntries.hours,
            hourlyRate: timesheetEntries.hourlyRate,
            billable: timesheetEntries.billable,
            projectId: timesheetEntries.projectId,
            entryDate: timesheetEntries.entryDate,
            description: timesheetEntries.description,
            taskId: timesheetEntries.taskId,
            employeeId: timesheetEntries.employeeId,
          })
          .from(timesheetEntries)
          .where(
            and(
              inArray(timesheetEntries.id, entryIds),
              isNull(timesheetEntries.invoiceId),
            ),
          )
          .for("update");
        const unchanged = open.every((row) => {
          const read = entries.find((entry) => entry.id === row.id);
          return (
            read !== undefined &&
            row.billable &&
            row.projectId === project.id &&
            row.entryDate === read.entryDate &&
            row.description === read.description &&
            row.taskId === read.taskId &&
            row.employeeId === read.employeeId &&
            Number(row.hours) === Number(read.hours) &&
            (row.hourlyRate === null ? null : Number(row.hourlyRate)) ===
              (read.hourlyRate === null ? null : Number(read.hourlyRate))
          );
        });
        if (open.length !== entryIds.length || !unchanged) {
          return false;
        }
        const invoicedAt = new Date();
        for (const [index, line] of drafts.entries()) {
          await tx
            .update(timesheetEntries)
            .set({
              invoiceId,
              invoiceLineId: invoiceLines[index]?.id ?? null,
              invoicedAt,
              hourlyRate: String(line.unitPrice),
              updatedAt: invoicedAt,
            })
            .where(inArray(timesheetEntries.id, line.entryIds));
        }
        return true;
      });
      if (!marked) {
        await ProjectInvoiceRepository.discardDraft(
          invoiceId,
          userId,
          logger,
          locale,
        );
        return projectsConflict(t("errors.alreadyInvoiced"));
      }

      const total = money(
        invoiceLines.reduce((sum, line) => sum + line.lineTotal, 0),
      );
      const taxAmount = money(
        invoiceLines.reduce((sum, line) => sum + line.taxAmount, 0),
      );
      logger.info("Project hours invoiced", {
        projectId: project.id,
        invoiceId,
        entries: entries.length,
      });
      return success({
        invoice: {
          invoiceId,
          number: await invoiceNumber(invoiceId),
          mode: ProjectInvoiceMode.HOURS,
          hours: hoursOf(drafts.reduce((sum, line) => sum + line.quantity, 0)),
          periodStart: entries[0]?.entryDate ?? null,
          periodEnd: lastDay ?? null,
          entryCount: entries.length,
          lineCount: drafts.length,
          taxRate,
          netAmount: money(total - taxAmount),
          taxAmount,
          total,
          currency: project.currency,
        },
      });
    } catch (error) {
      logger.error("Failed to invoice project", parseError(error));
      return projectsServerError(locale);
    }
  }

  private static async invoiceMilestone(
    project: Project,
    data: ProjectInvoiceRequestOutput,
    taxRate: number,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ProjectInvoiceResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    if (project.billingMode !== ProjectBillingMode.FIXED_PRICE) {
      return projectsConflict(t("errors.milestoneNeedsFixedPrice"));
    }
    const description = data.milestoneDescription?.trim();
    if (!data.milestoneAmount || !description) {
      return projectsInvalid(t("errors.milestoneRequired"));
    }
    const dimension = await activeProjectDimension(project);
    const created = await InvoiceCreateRepository.createInvoice(
      userId,
      {
        companyId: project.companyId,
        partnerId: project.partnerId ?? undefined,
        currency: project.currency,
        notes: project.code
          ? `${project.code} · ${project.name}`
          : project.name,
        lineItems: [
          {
            description: `${project.name}: ${description}`.slice(0, 500),
            quantity: 1,
            unitPrice: data.milestoneAmount,
            taxRate,
            ...dimension,
          },
        ],
      },
      logger,
      locale,
    );
    if (!created.success) {
      return created;
    }
    const invoiceId = created.data.invoice.id;
    // A milestone invoice has no hours behind it: the project id in its
    // metadata links it to the project (invoice list, profitability).
    await db
      .update(paymentInvoices)
      .set({
        metadata: sql`coalesce(${paymentInvoices.metadata}, '{}'::jsonb) || jsonb_build_object('projectId', ${project.id}::text)`,
      })
      .where(eq(paymentInvoices.id, invoiceId));
    const [line] = await db
      .select({
        taxAmount: paymentInvoiceLines.taxAmount,
        lineTotal: paymentInvoiceLines.lineTotal,
      })
      .from(paymentInvoiceLines)
      .where(eq(paymentInvoiceLines.invoiceId, invoiceId))
      .limit(1);
    const total = money(line?.lineTotal ?? 0);
    const taxAmount = money(line?.taxAmount ?? 0);
    logger.info("Project milestone invoiced", {
      projectId: project.id,
      invoiceId,
    });
    return success({
      invoice: {
        invoiceId,
        number: await invoiceNumber(invoiceId),
        mode: ProjectInvoiceMode.MILESTONE,
        hours: 0,
        periodStart: null,
        periodEnd: null,
        entryCount: 0,
        lineCount: 1,
        taxRate,
        netAmount: money(total - taxAmount),
        taxAmount,
        total,
        currency: project.currency,
      },
    });
  }

  /** Undo a draft that could not be linked to its hours. */
  /**
   * Removes a draft that lost the race for the hours. Drafts carry no
   * posting, so deleting it gives its sequence number back (numbers are
   * max + 1); a draft that is no longer a draft is voided instead.
   */
  private static async discardDraft(
    invoiceId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<void> {
    const deleted = await db
      .delete(paymentInvoices)
      .where(
        and(
          eq(paymentInvoices.id, invoiceId),
          eq(paymentInvoices.status, InvoiceStatus.DRAFT),
          isNull(paymentInvoices.journalEntryId),
        ),
      )
      .returning({ id: paymentInvoices.id });
    if (deleted.length) {
      return;
    }
    const voided = await InvoiceVoidRepository.voidInvoice(
      userId,
      { invoiceId },
      logger,
      locale,
    );
    if (!voided.success) {
      logger.error("Could not void an unlinked project invoice draft", {
        invoiceId,
        message: voided.message,
      });
    }
  }
}

async function invoiceNumber(invoiceId: string): Promise<string> {
  const [row] = await db
    .select({
      number: sql<string>`coalesce(${paymentInvoices.invoiceNumber}, ${paymentInvoices.providerInvoiceId})`,
    })
    .from(paymentInvoices)
    .where(eq(paymentInvoices.id, invoiceId))
    .limit(1);
  return row?.number ?? invoiceId;
}
