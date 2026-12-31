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
import { openCollectionSummary } from "next-vibe/dataflow/dashboard/collection-summary";
import {
  moneyColumns,
  numberColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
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
import definition, { BAD_DEBT_ALIAS } from "./definition";

export class BadDebtRepository {
  /** The list and the summary people can arrange above it. */
  static async open(
    data: BadDebtRequest,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<BadDebtResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    return await openCollectionSummary({
      read: () => this.suggest(data, user.id, logger, locale),
      responseSchema: definition.GET.responseSchema,
      request: data,
      alias: BAD_DEBT_ALIAS,
      title: t("badDebt.title"),
      actor: { user, locale },
      companyId: (list) => list.scopeCompanyId,
      canShare: ({ scopeCompanyId: companyId }) =>
        CompanyAuthRepository.managesCompany(
          user.id,
          companyId,
          logger,
          locale,
        ),
      sourceParams: {
        ...(data.asOfDate === undefined ? {} : { asOfDate: data.asOfDate }),
        ...(data.currency === undefined ? {} : { currency: data.currency }),
        ...(data.tier91To180RatePercent === undefined
          ? {}
          : { tier91To180RatePercent: data.tier91To180RatePercent }),
        ...(data.tier181To365RatePercent === undefined
          ? {}
          : { tier181To365RatePercent: data.tier181To365RatePercent }),
        ...(data.tierOver365RatePercent === undefined
          ? {}
          : { tierOver365RatePercent: data.tierOver365RatePercent }),
      },
      logger,
      result: ({ tiers, total, scopeCurrency }) => {
        const rows = total === 0 ? [] : tiers;
        return {
          kind: "records",
          columns: [
            textColumn("tier", t("fields.agingTier")),
            numberColumn("rate", t("fields.ratePercent"), { kind: "ratio" }),
            ...moneyColumns("overdue", t("fields.overdueAmount")),
            {
              ...numberColumn("suggested", t("fields.suggestedAllowance")),
              currencyColumn: "currency",
            },
          ],
          rows: rows.map((tier) => ({
            key: String(tier.minDaysOverdue),
            cells: {
              tier:
                tier.maxDaysOverdue === null
                  ? t("fields.daysOver", { days: tier.minDaysOverdue - 1 })
                  : t("fields.dayRange", {
                      from: tier.minDaysOverdue,
                      to: tier.maxDaysOverdue,
                    }),
              rate: tier.ratePercent / 100,
              overdue: formatCents(tier.overdueAmountCents),
              currency: scopeCurrency,
              suggested: formatCents(tier.suggestedAllowanceCents),
            },
          })),
          filteredTotal: rows.length,
          nextCursor: null,
        };
      },
    });
  }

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
