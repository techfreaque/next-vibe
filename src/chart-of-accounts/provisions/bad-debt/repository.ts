import "server-only";

import { and, asc, eq, gt, sql } from "drizzle-orm";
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

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { getInvoiceOpenBalanceParts } from "@/finance/document-balance";
import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";

import { canWriteJournal } from "../../journal/templates/access";
import { scopedTranslation } from "../i18n";
import {
  buildBadDebtAgingTiers,
  computeBadDebtAgingSuggestion,
  formatCents,
  todayIsoDate,
} from "../model";
import type { BadDebtRequest, BadDebtResponse } from "./definition";

export class BadDebtRepository {
  /** What to set aside for unpaid invoices. One currency at a time, so sums stay true. */
  static async suggest(
    data: BadDebtRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<BadDebtResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }
      const [company] = await db
        .select({ currency: companies.currency })
        .from(companies)
        .where(
          and(eq(companies.id, data.companyId), eq(companies.isActive, true)),
        );
      if (!company) {
        return fail({
          message: t("errors.forbidden.description"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      const balanceParts = getInvoiceOpenBalanceParts(db, data.companyId);
      const openInvoiceRows = await db
        .select({
          invoiceId: paymentInvoices.id,
          invoiceNumber: sql<
            string | null
          >`coalesce(${paymentInvoices.invoiceNumber}, case when ${paymentInvoices.invoiceSequenceNumber} is not null then 'INV-' || ${paymentInvoices.invoiceSequenceNumber}::text else null end)`,
          counterpartyName: sql<
            string | null
          >`case when jsonb_typeof(${paymentInvoices.metadata}->'customerName') = 'string' then nullif(trim(${paymentInvoices.metadata}->>'customerName'), '') end`,
          dueDate: paymentInvoices.dueDate,
          currency: paymentInvoices.currency,
          openAmountCents:
            sql<number>`round(${balanceParts.openAmount} * 100)`.mapWith(
              Number,
            ),
        })
        .from(paymentInvoices)
        .leftJoin(balanceParts.payments, balanceParts.paymentJoin)
        .leftJoin(balanceParts.credits, balanceParts.creditJoin)
        .where(
          and(
            eq(paymentInvoices.companyId, data.companyId),
            eq(paymentInvoices.status, InvoiceStatus.OPEN),
            gt(paymentInvoices.amount, "0"),
          ),
        )
        .orderBy(asc(paymentInvoices.dueDate), asc(paymentInvoices.id));

      const tiers = buildBadDebtAgingTiers({
        tier91To180RatePercent: data.tier91To180RatePercent,
        tier181To365RatePercent: data.tier181To365RatePercent,
        tierOver365RatePercent: data.tierOver365RatePercent,
      });

      const preview = computeBadDebtAgingSuggestion(
        openInvoiceRows,
        data.asOfDate ?? todayIsoDate(),
        tiers,
        (data.currency ?? company.currency ?? "EUR").toUpperCase(),
      );

      return success({
        scopeCompanyId: data.companyId,
        canWrite: canWriteJournal(auth.data.role),
        date: preview.asOfDate,
        scopeCurrency: preview.currency,
        otherCurrencyCount: preview.excludedOtherCurrencyCount,
        total: preview.invoices.length,
        suggestedAllowanceCents: preview.totalSuggestedAllowanceCents,
        tiers: preview.tiers.map((tier) => ({
          minDaysOverdue: tier.minDaysOverdue,
          maxDaysOverdue: tier.maxDaysOverdue,
          ratePercent: tier.ratePercent,
          invoiceCount: tier.invoiceCount,
          overdueAmountCents: tier.overdueAmountCents,
          suggestedAllowanceCents: tier.suggestedAllowanceCents,
        })),
        invoices: preview.invoices.map((invoice) => ({
          invoiceId: invoice.invoiceId,
          invoiceNumber: invoice.invoiceNumber ?? invoice.invoiceId,
          customer: invoice.counterpartyName,
          dueDate: invoice.dueDate,
          daysOverdue: invoice.daysOverdue,
          ratePercent: invoice.ratePercent,
          rowCurrency: invoice.currency,
          openAmount: formatCents(invoice.openAmountCents),
          suggestedAmount: formatCents(invoice.suggestedAllowanceCents),
        })),
      });
    } catch (error) {
      logger.error("Error suggesting a bad-debt provision", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
