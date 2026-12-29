import "server-only";

import { and, desc, eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { canManageCompanyDocuments } from "@/finance/document-company-scope";
import { companyPaymentSettings, paymentInvoices } from "@/payment/db";

import { scopedTranslation } from "../../i18n";
import { openRecurringSchedule } from "../../shared/access";
import { recurringDelivery, recurringStatus } from "../../shared/schedule";
import { recurringTotalCents } from "../../shared/schedule-math";
import type { RecurringGetResponse } from "./definition";

const SHOWN_INVOICES = 24;

export class RecurringGetRepository {
  static async getSchedule(
    scheduleId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RecurringGetResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const opened = await openRecurringSchedule(
      scheduleId,
      userId,
      CompanyMemberRole.VIEWER,
      logger,
      locale,
    );
    if (!opened.success) {
      return opened;
    }
    const { schedule, member } = opened.data;
    const { companyId } = schedule;
    try {
      const [[settings], invoices] = await Promise.all([
        db
          .select({ on: companyPaymentSettings.recurringInvoicesEnabled })
          .from(companyPaymentSettings)
          .where(eq(companyPaymentSettings.companyId, companyId))
          .limit(1),
        db
          .select({
            id: paymentInvoices.id,
            invoiceNumber: paymentInvoices.invoiceNumber,
            createdAt: paymentInvoices.createdAt,
            amount: paymentInvoices.amount,
            currency: paymentInvoices.currency,
            status: paymentInvoices.status,
          })
          .from(paymentInvoices)
          .where(
            and(
              eq(paymentInvoices.companyId, companyId),
              sql`${paymentInvoices.metadata}->>'recurringScheduleId' = ${scheduleId}`,
            ),
          )
          .orderBy(desc(paymentInvoices.createdAt))
          .limit(SHOWN_INVOICES),
      ]);
      return success({
        schedule: {
          id: schedule.id,
          companyId,
          title: schedule.title,
          partnerId: schedule.partnerId,
          customerName: schedule.customerName,
          customerEmail: schedule.customerEmail,
          frequency: schedule.frequency,
          nextRunDate: schedule.nextRunDate,
          anchorDay: schedule.anchorDay,
          endDate: schedule.endDate,
          delivery: recurringDelivery(schedule),
          dueDays: schedule.dueDays,
          currency: schedule.currency,
          vatTreatment: schedule.vatTreatment,
          notes: schedule.notes,
          total: recurringTotalCents(schedule.lineTemplates) / 100,
          status: recurringStatus(schedule),
        },
        lines: schedule.lineTemplates.map((line) => ({
          ...line,
          productId: line.productId ?? null,
        })),
        invoices: invoices.map((invoice) => ({
          ...invoice,
          createdAt: invoice.createdAt.toISOString(),
        })),
        canManage: canManageCompanyDocuments(member.role),
        companyEnabled: settings?.on ?? false,
      });
    } catch (error) {
      logger.error("Failed to read the recurring invoice", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
