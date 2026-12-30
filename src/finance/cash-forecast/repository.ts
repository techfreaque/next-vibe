/**
 * 30 / 60 / 90-Day Cash Flow Forecast Repository
 * Deterministic single-currency projection combining GL cash, open AR/AP,
 * customer historical payment delays, recurring payments, and net VAT payable.
 */

import "server-only";

import {
  and,
  eq,
  gt,
  gte,
  inArray,
  isNotNull,
  isNull,
  lt,
  lte,
  ne,
  sql,
} from "drizzle-orm";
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
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  JournalEntryStatus,
  JournalSourceType,
  ledgerEntryStatuses,
  LineType,
} from "@/chart-of-accounts/enum";
import {
  accountingDay,
  nextAccountingDay,
} from "@/chart-of-accounts/shared/journal-validation";
import {
  annualOpeningBoundary,
  excludeAnnualClosingJournals,
  excludeAnnualOpeningBridgeLines,
} from "@/chart-of-accounts/year-end/report-ledger";
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { getInvoiceOpenBalanceParts } from "@/finance/document-balance";
import {
  getDocumentAccess,
  getDocumentCompanies,
} from "@/finance/document-company-scope";
import {
  paymentBills,
  paymentInvoices,
  recurringInvoiceSchedules,
} from "@/payment/db";
import { BillStatus, InvoiceStatus } from "@/payment/enum";
import { scopedTranslation as paymentTranslation } from "@/payment/i18n";
import { RecurringStatus } from "@/payment/invoice/recurring/enum";
import {
  billingDay,
  recurringTotalCents,
} from "@/payment/invoice/recurring/shared/schedule-math";
import { subscriptionBillingRows } from "@/subscription/admin/list/billing";
import { addUtcDays, getNextVatDueDate } from "@/tax/calendar/model";
import { getCountryProfile } from "@/tax/compliance/profiles";
import { FilingKind } from "@/tax/filings/enum";
import { filingProfile } from "@/tax/filings/shared/profile";
import { getCompanyTaxRegime } from "@/tax/regime/policy";

import type {
  CashForecastRequestOutput,
  CashForecastResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { cashForecastDashboard } from "./layout";
import {
  computeCashForecast,
  type ExcludedCurrencySummary,
  FORECAST_HORIZON_DAYS,
  type OpenBillForecastInput,
  type OpenInvoiceForecastInput,
  type PaidInvoiceDelaySample,
  type RecurringScheduleForecastInput,
  roundLedgerUnitsToCents,
} from "./model";

async function resolveForecastCompany(
  userId: string,
  companyId?: string,
): Promise<
  | {
      id: string;
      name: string;
      country: string | null;
      currency: string | null;
    }
  | undefined
> {
  if (companyId) {
    const [company] = await db
      .select({
        id: companies.id,
        name: companies.name,
        country: companies.country,
        currency: companies.currency,
      })
      .from(companies)
      .where(eq(companies.id, companyId));
    return company;
  }
  const allowed = await getDocumentCompanies(userId);
  if (allowed.length !== 1) {
    return undefined;
  }
  const single = allowed[0];
  if (!single) {
    return undefined;
  }
  const [company] = await db
    .select({
      id: companies.id,
      name: companies.name,
      country: companies.country,
      currency: companies.currency,
    })
    .from(companies)
    .where(eq(companies.id, single.id));
  return company;
}

const netDebitUnitsExpr = sql<string>`coalesce((
  sum(case
    when ${journalEntryLines.type} = ${LineType.DEBIT} then ${journalEntryLines.amount}
    when ${journalEntryLines.type} = ${LineType.CREDIT} then -${journalEntryLines.amount}
    else 0 end) * 10000
)::numeric(30, 0), 0)`;

export class CashForecastRepository {
  static async openDashboard(
    data: CashForecastRequestOutput,
    logger: EndpointLogger,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
  ): Promise<ResponseType<CashForecastResponseOutput>> {
    const report = await this.getForecast(data, logger, user, locale);
    if (!report.success) {
      return report;
    }
    const {
      reportCompanyId,
      reportCurrency,
      asOfDateResponse,
      usePaymentDelayAdjustmentResponse,
    } = report.data;
    const access = await getDocumentAccess(user.id, {
      companyId: reportCompanyId,
    });
    const from = new Date(asOfDateResponse);
    const dashboard = await SenseDashboardRepository.open({
      actor: { user, locale },
      shipped: cashForecastDashboard,
      title: scopedTranslation.scopedT(locale).t("title"),
      companyId: reportCompanyId,
      canShare: access?.canManage === true,
      sourceParams: {
        forecastCurrency: reportCurrency,
        forecastAdjustDelay: usePaymentDelayAdjustmentResponse,
      },
      defaultSourceParams: { forecastAsOfDate: asOfDateResponse },
      defaultRange: { from, to: nextAccountingDay(from) },
      period: data.period,
      editing: data.editing,
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

  static async getForecast(
    data: CashForecastRequestOutput,
    logger: EndpointLogger,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
  ): Promise<ResponseType<CashForecastResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    if (data.companyId) {
      const auth = await CompanyAuthRepository.requireMember(
        user.id,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }
    }

    try {
      const company = await resolveForecastCompany(user.id, data.companyId);
      if (!company) {
        return fail({
          message: t("widget.selectCompany"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      if (!data.companyId) {
        const auth = await CompanyAuthRepository.requireMember(
          user.id,
          company.id,
          CompanyMemberRole.VIEWER,
          logger,
          locale,
        );
        if (!auth.success) {
          return auth;
        }
      }

      const requestedCurrency = data.currency?.trim().toUpperCase();
      const targetCurrency = (
        requestedCurrency ||
        company.currency ||
        "EUR"
      ).toUpperCase();
      if (!/^[A-Z]{3}$/u.test(targetCurrency)) {
        return fail({
          message: t("errors.validation.description"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const asOfDate = data.asOfDate ?? new Date().toISOString().slice(0, 10);
      const asOfDay = accountingDay(new Date(`${asOfDate}T00:00:00.000Z`));
      const nextAsOfDay = nextAccountingDay(asOfDay);
      const usePaymentDelayAdjustment = data.usePaymentDelayAdjustment ?? true;

      const snapshot = await db.transaction(
        async (tx) => {
          const baseGlConditions = [
            eq(journalEntries.companyId, company.id),
            eq(accountNodes.companyId, company.id),
            inArray(journalEntries.status, ledgerEntryStatuses),
            excludeAnnualClosingJournals(),
            excludeAnnualOpeningBridgeLines(),
            annualOpeningBoundary(company.id, asOfDay),
            lt(journalEntries.date, nextAsOfDay),
          ];

          // 1. Starting GL cash (CASH + BANK) in target currency
          const [cashRow] = await tx
            .select({ netUnits: netDebitUnitsExpr })
            .from(journalEntryLines)
            .innerJoin(
              journalEntries,
              eq(journalEntryLines.journalEntryId, journalEntries.id),
            )
            .innerJoin(
              accountNodes,
              eq(journalEntryLines.accountId, accountNodes.id),
            )
            .where(
              and(
                ...baseGlConditions,
                inArray(accountNodes.subtype, [
                  AccountSubtype.CASH,
                  AccountSubtype.BANK,
                ]),
                eq(journalEntryLines.currency, targetCurrency),
              ),
            );

          // 2. Excluded other-currency GL cash/bank lines
          const otherCurrencyGlRows = await tx
            .select({
              currency: journalEntryLines.currency,
              count: sql<number>`count(*)`.mapWith(Number),
            })
            .from(journalEntryLines)
            .innerJoin(
              journalEntries,
              eq(journalEntryLines.journalEntryId, journalEntries.id),
            )
            .innerJoin(
              accountNodes,
              eq(journalEntryLines.accountId, accountNodes.id),
            )
            .where(
              and(
                ...baseGlConditions,
                inArray(accountNodes.subtype, [
                  AccountSubtype.CASH,
                  AccountSubtype.BANK,
                ]),
                ne(journalEntryLines.currency, targetCurrency),
              ),
            )
            .groupBy(journalEntryLines.currency);

          // 3. Open AR invoices in target currency (authoritative open balance)
          const { payments, credits, paymentJoin, creditJoin, openAmount } =
            getInvoiceOpenBalanceParts(
              tx,
              company.id,
              targetCurrency,
              nextAsOfDay,
            );
          const customerIdExpr = sql<
            string | null
          >`case when jsonb_typeof(${paymentInvoices.metadata}->'customerId') = 'string' then ${paymentInvoices.metadata}->>'customerId' end`;
          const customerNameExpr = sql<
            string | null
          >`coalesce(nullif(${users.publicName}, ''), case when jsonb_typeof(${paymentInvoices.metadata}->'customerName') = 'string' then nullif(trim(${paymentInvoices.metadata}->>'customerName'), '') end)`;

          const openInvoiceRows = await tx
            .select({
              id: paymentInvoices.id,
              invoiceNumber: sql<
                string | null
              >`coalesce(${paymentInvoices.invoiceNumber}, case when ${paymentInvoices.invoiceSequenceNumber} is not null then 'INV-' || ${paymentInvoices.invoiceSequenceNumber} else null end)`,
              customerId: customerIdExpr,
              customerName: customerNameExpr,
              dueDate: paymentInvoices.dueDate,
              openCents: sql<number>`round(${openAmount} * 100)`.mapWith(
                Number,
              ),
            })
            .from(paymentInvoices)
            .leftJoin(users, sql`${users.id}::text = ${customerIdExpr}`)
            .leftJoin(payments, paymentJoin)
            .leftJoin(credits, creditJoin)
            .where(
              and(
                eq(paymentInvoices.companyId, company.id),
                eq(paymentInvoices.status, InvoiceStatus.OPEN),
                gt(paymentInvoices.amount, "0"),
                sql`${paymentInvoices.currency} = ${targetCurrency}`,
              ),
            );

          // 4. Other-currency open AR invoices count
          const otherCurrencyInvoiceRows = await tx
            .select({
              currency: paymentInvoices.currency,
              count: sql<number>`count(*)`.mapWith(Number),
            })
            .from(paymentInvoices)
            .where(
              and(
                eq(paymentInvoices.companyId, company.id),
                eq(paymentInvoices.status, InvoiceStatus.OPEN),
                gt(paymentInvoices.amount, "0"),
                sql`${paymentInvoices.currency} <> ${targetCurrency}`,
              ),
            )
            .groupBy(paymentInvoices.currency);

          // 5. Historical paid invoices for per-customer payment delay adjustment
          const paidInvoiceRows = usePaymentDelayAdjustment
            ? await tx
                .select({
                  customerId: customerIdExpr,
                  customerName: customerNameExpr,
                  dueDate: paymentInvoices.dueDate,
                  paidAt: paymentInvoices.paidAt,
                })
                .from(paymentInvoices)
                .leftJoin(users, sql`${users.id}::text = ${customerIdExpr}`)
                .where(
                  and(
                    eq(paymentInvoices.companyId, company.id),
                    eq(paymentInvoices.status, InvoiceStatus.PAID),
                    gt(paymentInvoices.amount, "0"),
                    isNotNull(paymentInvoices.dueDate),
                    isNotNull(paymentInvoices.paidAt),
                    lt(paymentInvoices.paidAt, nextAsOfDay),
                  ),
                )
            : [];

          // 6. Active recurring invoice schedules in target currency + excluded other currencies
          const recurringRows = await tx
            .select({
              id: recurringInvoiceSchedules.id,
              title: recurringInvoiceSchedules.title,
              customerId: recurringInvoiceSchedules.customerId,
              customerName: recurringInvoiceSchedules.customerName,
              frequency: recurringInvoiceSchedules.frequency,
              nextRunDate: recurringInvoiceSchedules.nextRunDate,
              anchorDay: recurringInvoiceSchedules.anchorDay,
              endDate: recurringInvoiceSchedules.endDate,
              dueDays: recurringInvoiceSchedules.dueDays,
              lineTemplates: recurringInvoiceSchedules.lineTemplates,
            })
            .from(recurringInvoiceSchedules)
            .where(
              and(
                eq(recurringInvoiceSchedules.companyId, company.id),
                eq(recurringInvoiceSchedules.isEnabled, true),
                sql`${recurringInvoiceSchedules.currency} = ${targetCurrency}`,
              ),
            );

          const otherCurrencyScheduleRows = await tx
            .select({
              currency: recurringInvoiceSchedules.currency,
              count: sql<number>`count(*)`.mapWith(Number),
            })
            .from(recurringInvoiceSchedules)
            .where(
              and(
                eq(recurringInvoiceSchedules.companyId, company.id),
                eq(recurringInvoiceSchedules.isEnabled, true),
                sql`${recurringInvoiceSchedules.currency} <> ${targetCurrency}`,
              ),
            )
            .groupBy(recurringInvoiceSchedules.currency);

          // Current provider state can project future receipts, with no customer details.
          const renewalDate = new Date();
          const today = renewalDate.toISOString().slice(0, 10);
          const billing = subscriptionBillingRows(
            tx,
            company.id,
            renewalDate,
          ).as("forecast_subscription_billing");
          const providerRenewals =
            asOfDate < today
              ? []
              : await tx
                  .select({
                    source: billing.source,
                    currency: billing.currency,
                    frequency: billing.frequency,
                    nextRunDate: billing.nextRunDate,
                    endDate: billing.endDate,
                    count: sql<number>`count(*)`.mapWith(Number),
                    grossCents:
                      sql<number>`sum(round(${billing.total} * 100))`.mapWith(
                        Number,
                      ),
                  })
                  .from(billing)
                  .where(
                    and(
                      gte(billing.nextRunDate, today),
                      lte(
                        billing.nextRunDate,
                        addUtcDays(asOfDate, FORECAST_HORIZON_DAYS),
                      ),
                      eq(billing.status, RecurringStatus.ACTIVE),
                      gt(billing.total, 0),
                    ),
                  )
                  .groupBy(
                    billing.source,
                    billing.currency,
                    billing.frequency,
                    billing.nextRunDate,
                    billing.endDate,
                  );

          // 7. Open AP bills (APPROVED & RECEIVED) subtracting posted unreversed AP_PAYMENT GL lines
          const billPayments = tx
            .select({
              billId: journalEntries.sourceId,
              paid: sql<string>`sum(${journalEntryLines.amount})`.as("paid"),
            })
            .from(journalEntries)
            .innerJoin(
              journalEntryLines,
              eq(journalEntryLines.journalEntryId, journalEntries.id),
            )
            .innerJoin(
              accountNodes,
              eq(accountNodes.id, journalEntryLines.accountId),
            )
            .where(
              and(
                eq(journalEntries.companyId, company.id),
                eq(journalEntries.sourceType, JournalSourceType.AP_PAYMENT),
                eq(journalEntries.status, JournalEntryStatus.POSTED),
                isNull(journalEntries.reversalOfId),
                isNull(journalEntries.reversedById),
                lt(journalEntries.date, nextAsOfDay),
                eq(accountNodes.companyId, company.id),
                eq(accountNodes.subtype, AccountSubtype.ACCOUNTS_PAYABLE),
                eq(journalEntryLines.type, LineType.DEBIT),
                sql`${journalEntryLines.currency} = ${targetCurrency}`,
              ),
            )
            .groupBy(journalEntries.sourceId)
            .as("forecast_bill_payments");

          const openBillRows = await tx
            .select({
              id: paymentBills.id,
              billNumber: paymentBills.billNumber,
              supplierName: paymentBills.supplierName,
              status: paymentBills.status,
              billDate: paymentBills.billDate,
              dueDate: paymentBills.dueDate,
              openCents: sql<number>`round(greatest(0, ${paymentBills.total} -
                case when ${paymentBills.status} = ${BillStatus.RECEIVED}
                  then 0 else coalesce(${billPayments.paid}, 0) end) * 100)`.mapWith(
                Number,
              ),
            })
            .from(paymentBills)
            .leftJoin(billPayments, eq(billPayments.billId, paymentBills.id))
            .where(
              and(
                eq(paymentBills.companyId, company.id),
                sql`${paymentBills.currency} = ${targetCurrency}`,
                inArray(paymentBills.status, [
                  BillStatus.APPROVED,
                  BillStatus.RECEIVED,
                ]),
                isNull(paymentBills.paidAt),
                gte(paymentBills.total, 0),
              ),
            );

          const otherCurrencyBillRows = await tx
            .select({
              currency: paymentBills.currency,
              count: sql<number>`count(*)`.mapWith(Number),
            })
            .from(paymentBills)
            .where(
              and(
                eq(paymentBills.companyId, company.id),
                sql`${paymentBills.currency} <> ${targetCurrency}`,
                inArray(paymentBills.status, [
                  BillStatus.APPROVED,
                  BillStatus.RECEIVED,
                ]),
                isNull(paymentBills.paidAt),
                gte(paymentBills.total, 0),
              ),
            )
            .groupBy(paymentBills.currency);

          // 8. Estimated net VAT payable (VAT_PAYABLE - VAT_RECEIVABLE) from GL
          // Net credit on VAT_PAYABLE minus net debit on VAT_RECEIVABLE = -(sum of net debits across both).
          const [vatRow] = await tx
            .select({ netUnits: netDebitUnitsExpr })
            .from(journalEntryLines)
            .innerJoin(
              journalEntries,
              eq(journalEntryLines.journalEntryId, journalEntries.id),
            )
            .innerJoin(
              accountNodes,
              eq(journalEntryLines.accountId, accountNodes.id),
            )
            .where(
              and(
                ...baseGlConditions,
                inArray(accountNodes.subtype, [
                  AccountSubtype.VAT_PAYABLE,
                  AccountSubtype.VAT_RECEIVABLE,
                ]),
                eq(journalEntryLines.currency, targetCurrency),
              ),
            );

          const regimePolicy = await getCompanyTaxRegime(
            tx,
            company.id,
            asOfDay,
          );

          return {
            startingCashUnits: BigInt(cashRow?.netUnits ?? "0"),
            vatNetDebitUnits: BigInt(vatRow?.netUnits ?? "0"),
            regimeCode: regimePolicy.code,
            openInvoiceRows,
            paidInvoiceRows,
            recurringRows,
            providerRenewals,
            openBillRows,
            otherCurrencyGlRows,
            otherCurrencyInvoiceRows,
            otherCurrencyBillRows,
            otherCurrencyScheduleRows,
          };
        },
        { isolationLevel: "repeatable read", accessMode: "read only" },
      );

      const startingCashCents = roundLedgerUnitsToCents(
        snapshot.startingCashUnits,
      );
      const netVatPayableCents = roundLedgerUnitsToCents(
        -snapshot.vatNetDebitUnits,
      );

      const nextVatDueDate =
        getNextVatDueDate({
          country: company.country,
          regime: snapshot.regimeCode,
          asOfDate,
        }) ??
        (netVatPayableCents > 0
          ? getNextVatDueDate({
              country: company.country,
              regime: snapshot.regimeCode,
              asOfDate,
              ignoreRegimeExemption: true,
            })
          : null);

      const profile = getCountryProfile(company.country);
      const vatPortal = filingProfile(
        profile,
        FilingKind.VAT,
        asOfDate,
        asOfDate,
      ).portal;
      const vatAuthorityLabel = vatPortal?.name ?? profile.country;

      const openInvoices: OpenInvoiceForecastInput[] =
        snapshot.openInvoiceRows.map((row) => ({
          id: row.id,
          reference: row.invoiceNumber ?? row.id.slice(0, 8),
          customerId: row.customerId,
          customerName: row.customerName ?? "",
          dueDate: row.dueDate ? row.dueDate.toISOString().slice(0, 10) : null,
          openCents: row.openCents,
        }));

      const paidInvoicesForDelay: PaidInvoiceDelaySample[] = [];
      for (const row of snapshot.paidInvoiceRows) {
        if (!row.dueDate || !row.paidAt) {
          continue;
        }
        paidInvoicesForDelay.push({
          customerId: row.customerId,
          customerName: row.customerName,
          dueDate: row.dueDate.toISOString().slice(0, 10),
          paidAt: row.paidAt.toISOString().slice(0, 10),
        });
      }

      const recurringSchedules: RecurringScheduleForecastInput[] =
        snapshot.recurringRows.map((row) => ({
          id: row.id,
          title: row.title,
          customerId: row.customerId,
          customerName: row.customerName,
          frequency: row.frequency,
          nextRunDate: row.nextRunDate.slice(0, 10),
          anchorDay: row.anchorDay,
          endDate: row.endDate ? row.endDate.slice(0, 10) : null,
          dueDays: row.dueDays,
          grossCents: recurringTotalCents(row.lineTemplates),
          confidence: "scheduled",
        }));

      const openBills: OpenBillForecastInput[] = snapshot.openBillRows.map(
        (row) => ({
          id: row.id,
          reference: row.billNumber ?? row.id.slice(0, 8),
          supplierName: row.supplierName,
          dueDate: (row.dueDate ?? row.billDate).toISOString().slice(0, 10),
          openCents: row.openCents,
          isApproved: row.status === BillStatus.APPROVED,
        }),
      );

      // Merge excluded other-currency counts
      const excludedMap = new Map<string, ExcludedCurrencySummary>();
      const ensureExcluded = (currency: string): ExcludedCurrencySummary => {
        const code = currency.trim().toUpperCase();
        const existing = excludedMap.get(code);
        if (existing) {
          return existing;
        }
        const fresh: ExcludedCurrencySummary = {
          currency: code,
          openInvoicesCount: 0,
          openBillsCount: 0,
          recurringSchedulesCount: 0,
          glLinesCount: 0,
        };
        excludedMap.set(code, fresh);
        return fresh;
      };

      for (const row of snapshot.otherCurrencyInvoiceRows) {
        ensureExcluded(row.currency).openInvoicesCount += row.count;
      }
      for (const row of snapshot.otherCurrencyBillRows) {
        ensureExcluded(row.currency).openBillsCount += row.count;
      }
      for (const row of snapshot.otherCurrencyScheduleRows) {
        ensureExcluded(row.currency).recurringSchedulesCount += row.count;
      }
      const { t: translatePayment } = paymentTranslation.scopedT(locale);
      for (const row of snapshot.providerRenewals) {
        if (!row.nextRunDate || !row.currency) {
          continue;
        }
        if (row.currency !== targetCurrency) {
          ensureExcluded(row.currency).recurringSchedulesCount += row.count;
          continue;
        }
        recurringSchedules.push({
          id: [row.source, row.frequency, row.nextRunDate, row.endDate].join(
            ":",
          ),
          title: translatePayment(row.source),
          customerId: null,
          customerName: "",
          frequency: row.frequency,
          nextRunDate: row.nextRunDate,
          anchorDay: billingDay(row.nextRunDate),
          endDate: row.endDate,
          dueDays: 0,
          grossCents: row.grossCents,
          confidence: "estimated",
        });
      }
      for (const row of snapshot.otherCurrencyGlRows) {
        ensureExcluded(row.currency).glLinesCount += row.count;
      }

      const computed = computeCashForecast({
        asOfDate,
        usePaymentDelayAdjustment,
        startingCashCents,
        openInvoices,
        paidInvoicesForDelay,
        recurringSchedules,
        openBills,
        netVatPayableCents,
        nextVatDueDate,
        vatAuthorityLabel,
        excludedOtherCurrencies: [...excludedMap.values()],
      });

      return success({
        reportCompanyId: company.id,
        reportCompanyName: company.name,
        reportCurrency: targetCurrency,
        asOfDateResponse: computed.asOfDate,
        usePaymentDelayAdjustmentResponse: computed.usePaymentDelayAdjustment,
        startingCash: computed.startingCash,
        estimatedNetVatPayable: computed.estimatedNetVatPayable,
        nextVatDueDate: computed.nextVatDueDate,
        customerDelaysAppliedCount: computed.customerDelaysAppliedCount,
        horizon30: computed.horizon30,
        horizon60: computed.horizon60,
        horizon90: computed.horizon90,
        buckets: computed.buckets,
        excludedOtherCurrencies: computed.excludedOtherCurrencies,
        items: computed.items,
      });
    } catch (error) {
      logger.error("Error computing cash flow forecast", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
