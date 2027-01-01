import "server-only";

import { and, eq, gt, inArray, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import { accountNameSql } from "next-vibe/identity/user/names";
import type { EndpointLogger } from "next-vibe/logger/types";

import { journalEntries } from "@/chart-of-accounts/db";
import { CompanyAuthRepository } from "@/companies/repository";
import { getInvoiceOpenBalanceParts } from "@/finance/document-balance";
import { getDocumentCompanies } from "@/finance/document-company-scope";
import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import { invoiceCustomerKeySql } from "@/payment/invoice/shared/customer-key";
import {
  openInstalments,
  readStoredSchedule,
} from "@/payment/payment-terms/schedule";

import { scopedTranslation } from "../../i18n";
import { nextAccountingDay } from "../../shared/journal-validation";
import type {
  ReceivablesAgingRequestOutput,
  ReceivablesAgingResponseOutput,
} from "./definition";
import { receivablesAgingDashboard } from "./layout";

export class ReceivablesAgingRepository {
  static async openDashboard(
    data: ReceivablesAgingRequestOutput,
    logger: EndpointLogger,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
  ): Promise<ResponseType<ReceivablesAgingResponseOutput>> {
    const report = await this.getReceivablesAging(data, logger, user, locale);
    if (
      !report.success ||
      !report.data.reportCompanyId ||
      !report.data.reportCurrency
    ) {
      return report;
    }
    const { t } = scopedTranslation.scopedT(locale);
    const from = report.data.asOfDateResponse;
    const dashboard = await SenseDashboardRepository.open({
      shipped: receivablesAgingDashboard,
      title: t("receivablesAging.title"),
      actor: { user, locale },
      companyId: report.data.reportCompanyId,
      canShare: await CompanyAuthRepository.managesCompany(
        user.id,
        report.data.reportCompanyId,
        logger,
        locale,
      ),
      defaultRange: { from, to: nextAccountingDay(from) },
      period: data.period,
      editing: data.editing,
      sourceParams: {
        agingCurrency: report.data.reportCurrency,
        agingUsePeriod: true,
        ...(data.recordsPage ? { recordsPage: data.recordsPage } : {}),
        receivablesIncludeCurrent: data.includeCurrent ?? false,
      },
      defaultSourceParams: {
        agingDate: from.toISOString().slice(0, 10),
        ...(data.asOf ? { agingAsOf: data.asOf } : {}),
      },
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

  private static emptyBucket(): {
    items: NonNullable<ReceivablesAgingResponseOutput["bucketsCurrentItems"]>;
    cents: number;
  } {
    return { items: [], cents: 0 };
  }

  static async getReceivablesAging(
    data: ReceivablesAgingRequestOutput,
    logger: EndpointLogger,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
  ): Promise<ResponseType<ReceivablesAgingResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const allowed = await getDocumentCompanies(user.id, data.companyId);
      const company = allowed.length === 1 ? allowed[0] : undefined;
      // A cut-off date ages the balances open at the end of that day from that day.
      const asOfDate = new Date(
        data.asOf ?? data.asOfDate ?? new Date().toISOString().slice(0, 10),
      );
      const cutoff = data.asOf
        ? new Date(asOfDate.getTime() + 86_400_000)
        : undefined;
      const balancesAsOf = data.asOf ?? null;
      if (!company && !data.companyId) {
        return success({
          reportCompanyId: null,
          reportCompanyName: null,
          reportCurrency: null,
          asOfDateResponse: asOfDate,
          balancesAsOf,
          bucketsCurrentItems: [],
          bucketsDays1to30Items: [],
          bucketsDays31to60Items: [],
          bucketsDays61to90Items: [],
          bucketsOver90Items: [],
          totalsCurrent: 0,
          totalsDays1to30: 0,
          totalsDays31to60: 0,
          totalsDays61to90: 0,
          totalsOver90: 0,
          totalsTotal: 0,
        });
      }
      if (!company) {
        return fail({
          message: t("receivablesAging.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const currency = data.currency ?? company.currency;
      if (!currency) {
        return fail({
          message: t("receivablesAging.errors.validation.title"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const { payments, credits, paymentJoin, creditJoin, openAmount } =
        getInvoiceOpenBalanceParts(db, company.id, currency, cutoff);

      const customerId = sql<
        string | null
      >`case when jsonb_typeof(${paymentInvoices.metadata}->'customerId') = 'string' then ${paymentInvoices.metadata}->>'customerId' end`;
      const invoices = await db
        .select({
          invoiceId: paymentInvoices.id,
          invoiceNumber: sql<
            string | null
          >`coalesce(${paymentInvoices.invoiceNumber}, 'INV-' || ${paymentInvoices.invoiceSequenceNumber})`,
          customerId,
          customerKey: invoiceCustomerKeySql(),
          customerName: sql<
            string | null
          >`coalesce(${accountNameSql(users)},case when jsonb_typeof(${paymentInvoices.metadata}->'customerName')='string' then nullif(trim(${paymentInvoices.metadata}->>'customerName'),'') end)`,
          dueDate: paymentInvoices.dueDate,
          total: sql<number>`${paymentInvoices.amount}`.mapWith(Number),
          metadata: paymentInvoices.metadata,
          // Open balances stay in SQL decimal arithmetic until rounded to invoice storage precision.
          cents: sql<number>`${openAmount} * 100`.mapWith(Number),
        })
        .from(paymentInvoices)
        .leftJoin(users, sql`${users.id}::text = ${customerId}`)
        .leftJoin(payments, paymentJoin)
        .leftJoin(credits, creditJoin)
        .where(
          and(
            eq(paymentInvoices.companyId, company.id),
            cutoff
              ? and(
                  inArray(paymentInvoices.status, [
                    InvoiceStatus.OPEN,
                    InvoiceStatus.PAID,
                  ]),
                  // Issued = booked to receivables (the invoice's journal date).
                  sql`coalesce((select ${journalEntries.date} from ${journalEntries} where ${journalEntries.id} = ${paymentInvoices.journalEntryId}), ${paymentInvoices.createdAt}) < ${cutoff.toISOString()}::timestamp`,
                )
              : eq(paymentInvoices.status, InvoiceStatus.OPEN),
            gt(paymentInvoices.amount, "0"),
            sql`${paymentInvoices.currency} = ${currency}`,
          ),
        )
        .orderBy(paymentInvoices.dueDate, paymentInvoices.id);

      const current = ReceivablesAgingRepository.emptyBucket(),
        first = ReceivablesAgingRepository.emptyBucket(),
        second = ReceivablesAgingRepository.emptyBucket(),
        third = ReceivablesAgingRepository.emptyBucket(),
        oldest = ReceivablesAgingRepository.emptyBucket();
      const bucketFor = (dueDate: string | null): typeof current => {
        const days = dueDate
          ? (asOfDate.getTime() - Date.parse(dueDate)) / 86_400_000
          : 0;
        return days <= 0
          ? current
          : days <= 30
            ? first
            : days <= 60
              ? second
              : days <= 90
                ? third
                : oldest;
      };
      for (const { cents, total, metadata, ...invoice } of invoices) {
        if (cents <= 0) {
          continue;
        }
        // Instalment terms: each open instalment ages from its own due date.
        const schedule = readStoredSchedule(metadata);
        const parts = openInstalments(
          schedule,
          total,
          Math.round(cents) / 100,
          invoice.dueDate?.toISOString().slice(0, 10) ?? null,
        );
        for (const part of parts) {
          const partCents = Math.round(part.amount * 100);
          const group = bucketFor(part.dueDate);
          group.items.push({
            ...invoice,
            dueDate:
              schedule && part.dueDate
                ? new Date(`${part.dueDate}T00:00:00Z`)
                : invoice.dueDate,
            amount: partCents / 100,
          });
          group.cents += partCents;
        }
      }

      return success({
        asOfDateResponse: asOfDate,
        balancesAsOf,
        reportCompanyId: company.id,
        reportCompanyName: company.name,
        reportCurrency: currency,
        bucketsCurrentItems: current.items,
        bucketsDays1to30Items: first.items,
        bucketsDays31to60Items: second.items,
        bucketsDays61to90Items: third.items,
        bucketsOver90Items: oldest.items,
        totalsCurrent: current.cents / 100,
        totalsDays1to30: first.cents / 100,
        totalsDays31to60: second.cents / 100,
        totalsDays61to90: third.cents / 100,
        totalsOver90: oldest.cents / 100,
        totalsTotal:
          (current.cents +
            first.cents +
            second.cents +
            third.cents +
            oldest.cents) /
          100,
      });
    } catch (error) {
      logger.error("Error computing receivables aging", parseError(error));
      return fail({
        message: t("receivablesAging.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
