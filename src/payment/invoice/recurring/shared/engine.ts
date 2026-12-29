/**
 * Writes the invoices of every recurring invoice that is due. Runs only where
 * both the company and the recurring invoice are switched on.
 */

import "server-only";

import { randomUUID } from "node:crypto";

import { and, asc, eq, lte } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { lockLedgerCompany } from "@/chart-of-accounts/shared/ledger-write";
import { resolveDocumentCustomer } from "@/contacts/partner/shared/document-customer";
import { nextCompanyInvoiceSequence } from "@/finance/document-number";
import {
  companyPaymentSettings,
  paymentInvoiceLines,
  paymentInvoices,
  recurringInvoiceSchedules,
} from "@/payment/db";
import { DocumentDeliveryService } from "@/payment/document-delivery/service";
import { InvoiceStatus } from "@/payment/enum";
import { InvoiceSendRepository } from "@/payment/invoice/[invoiceId]/send/repository";

import { recordRecurringMailIntent } from "../../../document-delivery/mail-state";
import { prepareInvoiceDraft } from "../../shared/draft";
import { scopedTranslation } from "../i18n";
import { advanceRecurringDate, todayIso } from "./schedule-math";

const DAY_MS = 86_400_000;

export interface RecurringRunItem {
  scheduleId: string;
  companyId: string;
  title: string;
  runDate: string;
  nextRunDate: string;
  invoiceId: string | null;
  invoiceNumber: string | null;
  status: "preview" | "created" | "issued" | "skipped_ended" | "failed";
  error?: string;
}

export interface RecurringRunSummary {
  preview: boolean;
  processedCount: number;
  issuedCount: number;
  failedCount: number;
  items: RecurringRunItem[];
}

type Schedule = typeof recurringInvoiceSchedules.$inferSelect;

/** Writes the draft and moves the schedule on. Null: another run was faster. */
async function writeInvoice(
  sched: Schedule,
  nextDate: string,
  actorId: string,
  locale: CountryLanguage,
): Promise<ResponseType<{
  invoiceId: string;
  invoiceNumber: string;
  customer: { name: string; email: string | null };
}> | null> {
  const { t } = scopedTranslation.scopedT(locale);
  return db.transaction(async (tx) => {
    // Company first, like every other document: it also guards the number.
    const company = await lockLedgerCompany(tx, sched.companyId);
    const [due] = await tx
      .select({ id: recurringInvoiceSchedules.id })
      .from(recurringInvoiceSchedules)
      .where(
        and(
          eq(recurringInvoiceSchedules.id, sched.id),
          eq(recurringInvoiceSchedules.isEnabled, true),
          eq(recurringInvoiceSchedules.nextRunDate, sched.nextRunDate),
        ),
      )
      .limit(1)
      .for("update");
    if (!due) {
      return null;
    }
    const customer = sched.partnerId
      ? await resolveDocumentCustomer(tx, sched.partnerId, sched.companyId)
      : null;
    if (!customer) {
      return fail({
        message: t("errors.customerMissing"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const runDate = new Date(`${sched.nextRunDate}T00:00:00Z`);
    const draft = await prepareInvoiceDraft(tx, {
      companyId: sched.companyId,
      companyCurrency: company?.currency,
      userId: actorId,
      callerRoles: [],
      data: {
        partnerId: customer.id,
        currency: sched.currency,
        vatTreatment: sched.vatTreatment ?? undefined,
        supplyDate: runDate,
        dueDate: new Date(runDate.getTime() + sched.dueDays * DAY_MS),
        notes: sched.notes ?? undefined,
        lineItems: sched.lineTemplates.map((line) => ({
          ...line,
          productId: line.productId ?? undefined,
        })),
      },
      locale,
    });
    if (!draft.success) {
      return draft;
    }
    const { values, lines } = draft.data;
    const invoiceId = randomUUID();
    const sequence = await nextCompanyInvoiceSequence(tx, sched.companyId);
    const invoiceNumber = `INV-${sched.nextRunDate.slice(0, 4)}-${String(sequence).padStart(4, "0")}`;
    await tx.insert(paymentInvoices).values({
      ...values,
      id: invoiceId,
      userId: actorId,
      companyId: sched.companyId,
      providerInvoiceId: `rec-${invoiceId}`,
      invoiceNumber,
      invoiceSequenceNumber: sequence,
      status: InvoiceStatus.DRAFT,
      metadata: { ...values.metadata, recurringScheduleId: sched.id },
    });
    await tx
      .insert(paymentInvoiceLines)
      .values(lines.map((line) => ({ ...line, invoiceId })));
    if (sched.autoIssue && sched.autoSendEmail && customer.email) {
      await recordRecurringMailIntent(
        tx,
        invoiceId,
        invoiceNumber,
        customer.email,
        customer.name,
        locale,
      );
    }
    await tx
      .update(recurringInvoiceSchedules)
      .set({
        lastRunAt: new Date(),
        lastInvoiceId: invoiceId,
        nextRunDate: nextDate,
        isEnabled: !(sched.endDate && nextDate > sched.endDate),
        updatedAt: new Date(),
      })
      .where(eq(recurringInvoiceSchedules.id, sched.id));
    return success({
      invoiceId,
      invoiceNumber,
      customer: { name: customer.name, email: customer.email },
    });
  });
}

export async function runDueRecurringInvoices(params: {
  companyId?: string;
  asOfDate?: string;
  dryRun: boolean;
  actorUserId?: string;
  logger: EndpointLogger;
  locale?: CountryLanguage;
}): Promise<RecurringRunSummary> {
  const locale = params.locale ?? defaultLocale;
  const dueUntil = params.asOfDate ?? todayIso();

  const dueRows = await db
    .select({
      schedule: recurringInvoiceSchedules,
      companyEnabled: companyPaymentSettings.recurringInvoicesEnabled,
    })
    .from(recurringInvoiceSchedules)
    .innerJoin(
      companyPaymentSettings,
      eq(companyPaymentSettings.companyId, recurringInvoiceSchedules.companyId),
    )
    .where(
      and(
        eq(companyPaymentSettings.recurringInvoicesEnabled, true),
        eq(recurringInvoiceSchedules.isEnabled, true),
        lte(recurringInvoiceSchedules.nextRunDate, dueUntil),
        params.companyId
          ? eq(recurringInvoiceSchedules.companyId, params.companyId)
          : undefined,
      ),
    )
    .orderBy(asc(recurringInvoiceSchedules.nextRunDate));

  const items: RecurringRunItem[] = [];
  let issuedCount = 0;
  let failedCount = 0;

  for (const row of dueRows) {
    const sched = row.schedule;
    if (sched.endDate && sched.nextRunDate > sched.endDate) {
      if (!params.dryRun) {
        await db
          .update(recurringInvoiceSchedules)
          .set({ isEnabled: false, updatedAt: new Date() })
          .where(eq(recurringInvoiceSchedules.id, sched.id));
      }
      items.push({
        scheduleId: sched.id,
        companyId: sched.companyId,
        title: sched.title,
        runDate: sched.nextRunDate,
        nextRunDate: sched.nextRunDate,
        invoiceId: null,
        invoiceNumber: null,
        status: "skipped_ended",
      });
      continue;
    }

    const nextDate = advanceRecurringDate(
      sched.nextRunDate,
      sched.frequency,
      sched.anchorDay,
    );

    if (params.dryRun) {
      items.push({
        scheduleId: sched.id,
        companyId: sched.companyId,
        title: sched.title,
        runDate: sched.nextRunDate,
        nextRunDate: nextDate,
        invoiceId: null,
        invoiceNumber: null,
        status: "preview",
      });
      continue;
    }

    const actorId = params.actorUserId ?? sched.createdByUserId;
    if (!actorId) {
      failedCount += 1;
      items.push({
        scheduleId: sched.id,
        companyId: sched.companyId,
        title: sched.title,
        runDate: sched.nextRunDate,
        nextRunDate: nextDate,
        invoiceId: null,
        invoiceNumber: null,
        status: "failed",
        error: scopedTranslation.scopedT(locale).t("errors.noActor"),
      });
      continue;
    }

    // The schedule moves on together with its invoice, before anything is
    // issued or mailed: a run that overlaps, or follows a process that died in
    // the middle, finds the date taken and never bills the customer again.
    const written = await writeInvoice(sched, nextDate, actorId, locale);
    if (written === null) {
      continue;
    }
    if (!written.success) {
      failedCount += 1;
      params.logger.error("Recurring invoice could not be written", {
        scheduleId: sched.id,
        reason: written.message,
      });
      items.push({
        scheduleId: sched.id,
        companyId: sched.companyId,
        title: sched.title,
        runDate: sched.nextRunDate,
        nextRunDate: sched.nextRunDate,
        invoiceId: null,
        invoiceNumber: null,
        status: "failed",
        error: written.message,
      });
      continue;
    }
    const { invoiceId, invoiceNumber, customer } = written.data;

    let status: RecurringRunItem["status"] = "created";
    let errMsg: string | undefined;

    if (sched.autoIssue) {
      const issued = await InvoiceSendRepository.sendInvoice(
        actorId,
        { invoiceId },
        params.logger,
        locale,
      );
      if (issued.success) {
        status = "issued";
        issuedCount += 1;
        if (sched.autoSendEmail && !customer.email) {
          errMsg = scopedTranslation
            .scopedT(locale)
            .t("errors.customerEmail", { name: customer.name });
        }
        if (sched.autoSendEmail && customer.email) {
          const mailed = await DocumentDeliveryService.sendDocumentEmail({
            documentType: "invoice",
            documentId: invoiceId,
            recipientEmail: customer.email,
            recipientName: customer.name,
            userId: actorId,
            locale,
            logger: params.logger,
          });
          // The invoice is issued either way; a refused or failed mail is
          // reported on the run item instead of disappearing.
          if (!mailed.success) {
            errMsg = mailed.message;
          }
        }
      } else {
        status = "failed";
        failedCount += 1;
        errMsg = issued.message;
      }
    }

    items.push({
      scheduleId: sched.id,
      companyId: sched.companyId,
      title: sched.title,
      runDate: sched.nextRunDate,
      nextRunDate: nextDate,
      invoiceId,
      invoiceNumber,
      status,
      error: errMsg,
    });
  }

  return {
    preview: params.dryRun,
    processedCount: items.length,
    issuedCount,
    failedCount,
    items,
  };
}
