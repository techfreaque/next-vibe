import "server-only";

import { and, eq, gte, inArray, isNull, or, type SQL, sql } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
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
import { sensePeriodRange } from "next-vibe/dataflow/dashboard/schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { journalEntries } from "@/chart-of-accounts/db";
import {
  getBillPaymentsSubquery,
  getVendorCreditRemainingSubquery,
  vendorCreditRemaining,
} from "@/finance/document-balance";
import { getDocumentCompanies } from "@/finance/document-company-scope";
import { paymentBills } from "@/payment/db";
import { BillStatus } from "@/payment/enum";
import { vendorCreditNotes } from "@/payment/vendor-credit/db";
import { VendorCreditStatus } from "@/payment/vendor-credit/enum";

import { CompanyAuthRepository } from "@/companies/repository";
import { isoDay, reportDays } from "../../figures/shared";
import { nextAccountingDay } from "../../shared/journal-validation";
import type { PayablesAgingRequest, PayablesAgingResponse } from "./definition";
import { scopedTranslation } from "./i18n";
import { payablesAgingDashboard } from "./layout";
import { type AgingBucket, billAgingBucket } from "./model";

type Section = PayablesAgingResponse["approved"];
type Totals = Section["totals"];
type Supplier = Section["suppliers"][number];

function emptyTotals(): Totals {
  return {
    current: 0,
    days1to30: 0,
    days31to60: 0,
    days61to90: 0,
    over90: 0,
    undated: 0,
    total: 0,
  };
}

function addCents(totals: Totals, bucket: AgingBucket, amount: number): void {
  totals[bucket] += amount;
  totals.total += amount;
}

/** Booked by the cut-off: the posting's journal date, else the document date. */
function bookedBefore(
  journalEntryId: AnyPgColumn,
  documentDate: AnyPgColumn,
  limit: Date,
): SQL {
  return sql`coalesce((select ${journalEntries.date} from ${journalEntries} where ${journalEntries.id} = ${journalEntryId}), ${documentDate}) < ${limit.toISOString()}::timestamp`;
}

export class PayablesAgingRepository {
  static async openDashboard(
    data: PayablesAgingRequest,
    logger: EndpointLogger,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
  ): Promise<ResponseType<PayablesAgingResponse>> {
    const now = new Date();
    const asOf = data.period
      ? isoDay(reportDays(sensePeriodRange(data.period, now), now).to)
      : data.asOf;
    const report = await this.getPayablesAging(
      { ...data, asOf },
      logger,
      user.id,
      locale,
    );
    if (
      !report.success ||
      !report.data.reportCompanyId ||
      !report.data.reportCurrency
    ) {
      return report;
    }
    const from = new Date(report.data.reportDate);
    const dashboard = await SenseDashboardRepository.open({
      shipped: payablesAgingDashboard,
      title: scopedTranslation.scopedT(locale).t("title"),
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
        ...(data.period && asOf ? { agingAsOf: asOf } : {}),
        ...(data.recordsPage ? { recordsPage: data.recordsPage } : {}),
      },
      defaultSourceParams: {
        agingDate: report.data.reportDate,
        ...(asOf ? { agingAsOf: asOf } : {}),
      },
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

  static async getPayablesAging(
    data: PayablesAgingRequest,
    logger: EndpointLogger,
    userId: string,
    locale: CountryLanguage,
  ): Promise<ResponseType<PayablesAgingResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    // A cut-off date ages what was owed at the end of that day from that day.
    const reportDate =
      data.asOf ?? data.agingDate ?? new Date().toISOString().slice(0, 10);
    const balancesAsOf = data.asOf ?? null;
    const cutoff = data.asOf
      ? new Date(Date.parse(data.asOf) + 86_400_000)
      : undefined;
    try {
      const companies = await getDocumentCompanies(userId, data.companyId);
      const company = companies.length === 1 ? companies[0] : undefined;
      if (!company) {
        return data.companyId
          ? fail({
              message: t("errors.forbidden.description"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            })
          : success({
              reportCompanyId: null,
              reportCompanyName: null,
              reportCurrency: null,
              reportDate,
              balancesAsOf,
              approved: { suppliers: [], totals: emptyTotals() },
              received: { suppliers: [], totals: emptyTotals() },
              disputed: { suppliers: [], totals: emptyTotals() },
            });
      }

      const currency = data.currency ?? company.currency;
      if (!currency || !/^[A-Z]{3}$/.test(currency)) {
        return fail({
          message: t("errors.validation.description"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const payments = getBillPaymentsSubquery(
        db,
        company.id,
        currency,
        cutoff,
      );
      const bills = await db
        .select({
          id: paymentBills.id,
          supplier: paymentBills.supplierName,
          supplierVat: paymentBills.supplierVatNumber,
          status: paymentBills.status,
          billNumber: paymentBills.billNumber,
          billDate: paymentBills.billDate,
          dueDate: paymentBills.dueDate,
          amount: sql<number>`round(greatest(0, ${paymentBills.total} -
            case when ${paymentBills.status} = ${BillStatus.RECEIVED}
                 then 0 else coalesce(${payments.paid}, 0) end) * 100)`.mapWith(
            Number,
          ),
        })
        .from(paymentBills)
        .leftJoin(
          payments,
          and(
            sql`${payments.billId} = ${paymentBills.id}`,
            sql`${payments.currency} = ${paymentBills.currency}`,
          ),
        )
        .where(
          and(
            eq(paymentBills.companyId, company.id),
            sql`${paymentBills.currency} = ${currency}`,
            ...(cutoff
              ? [
                  // Only bills booked to payables by the cut-off; paid ones
                  // stay open if the payment came later.
                  inArray(paymentBills.status, [
                    BillStatus.APPROVED,
                    BillStatus.PAID,
                  ]),
                  bookedBefore(
                    paymentBills.journalEntryId,
                    paymentBills.billDate,
                    cutoff,
                  ),
                ]
              : [
                  inArray(paymentBills.status, [
                    BillStatus.APPROVED,
                    BillStatus.RECEIVED,
                    BillStatus.DISPUTED,
                  ]),
                  isNull(paymentBills.paidAt),
                ]),
            gte(paymentBills.total, 0),
          ),
        )
        .orderBy(paymentBills.dueDate, paymentBills.billDate, paymentBills.id);

      // Posted supplier credit not yet used on a bill or refunded lowers what
      // is owed: it shows as a negative row so aging ties to payables.
      const used = getVendorCreditRemainingSubquery(db, company.id, cutoff);
      const credits = await db
        .select({
          id: vendorCreditNotes.id,
          supplier: vendorCreditNotes.supplierName,
          supplierVat: vendorCreditNotes.supplierVatNumber,
          number: vendorCreditNotes.creditNoteNumber,
          issueDate: vendorCreditNotes.issueDate,
          amount:
            sql<number>`round(${vendorCreditRemaining(used)} * 100)`.mapWith(
              Number,
            ),
        })
        .from(vendorCreditNotes)
        .leftJoin(used, sql`${used.creditNoteId} = ${vendorCreditNotes.id}`)
        .where(
          and(
            eq(vendorCreditNotes.companyId, company.id),
            sql`${vendorCreditNotes.currency} = ${currency}`,
            cutoff
              ? and(
                  or(
                    eq(vendorCreditNotes.status, VendorCreditStatus.POSTED),
                    and(
                      eq(vendorCreditNotes.status, VendorCreditStatus.VOIDED),
                      gte(vendorCreditNotes.voidedAt, cutoff),
                    ),
                  ),
                  bookedBefore(
                    vendorCreditNotes.journalEntryId,
                    vendorCreditNotes.issueDate,
                    cutoff,
                  ),
                )
              : eq(vendorCreditNotes.status, VendorCreditStatus.POSTED),
            sql`${vendorCreditRemaining(used)} > 0`,
          ),
        )
        .orderBy(vendorCreditNotes.issueDate, vendorCreditNotes.id);

      const approved = {
        suppliers: new Map<string, Supplier>(),
        totals: emptyTotals(),
      };
      const received = {
        suppliers: new Map<string, Supplier>(),
        totals: emptyTotals(),
      };
      const disputed = {
        suppliers: new Map<string, Supplier>(),
        totals: emptyTotals(),
      };
      const agingDay = Date.parse(reportDate);
      for (const bill of bills) {
        if (
          (bill.status === BillStatus.APPROVED ||
            bill.status === BillStatus.PAID) &&
          bill.amount === 0
        ) {
          continue;
        }
        const section =
          bill.status === BillStatus.APPROVED || bill.status === BillStatus.PAID
            ? approved
            : bill.status === BillStatus.DISPUTED
              ? disputed
              : received;
        const name = bill.supplier.trim().replace(/\s+/gu, " ");
        const vat =
          bill.supplierVat?.replace(/[\s.-]+/gu, "").toUpperCase() || null;
        const key = vat
          ? `vat:${vat}`
          : name
            ? `name:${name.toLowerCase()}`
            : `bill:${bill.id}`;
        const supplier = section.suppliers.get(key) ?? {
          key,
          supplier: name,
          supplierVat: vat,
          totals: emptyTotals(),
          bills: [],
        };
        const bucket = billAgingBucket(bill.dueDate, agingDay);
        supplier.bills.push({
          id: bill.id,
          billNumber: bill.billNumber,
          billDate: bill.billDate.toISOString().slice(0, 10),
          dueDate: bill.dueDate?.toISOString().slice(0, 10) ?? null,
          amountCents: bill.amount,
        });
        addCents(supplier.totals, bucket, bill.amount);
        addCents(section.totals, bucket, bill.amount);
        section.suppliers.set(key, supplier);
      }
      for (const credit of credits) {
        const name = credit.supplier.trim().replace(/\s+/gu, " ");
        const vat =
          credit.supplierVat?.replace(/[\s.-]+/gu, "").toUpperCase() || null;
        const key = vat
          ? `vat:${vat}`
          : name
            ? `name:${name.toLowerCase()}`
            : `credit:${credit.id}`;
        const supplier = approved.suppliers.get(key) ?? {
          key,
          supplier: name,
          supplierVat: vat,
          totals: emptyTotals(),
          bills: [],
        };
        supplier.bills.push({
          id: credit.id,
          billNumber: credit.number,
          billDate: credit.issueDate.toISOString().slice(0, 10),
          dueDate: null,
          amountCents: -credit.amount,
        });
        addCents(supplier.totals, "current", -credit.amount);
        addCents(approved.totals, "current", -credit.amount);
        approved.suppliers.set(key, supplier);
      }
      if (
        !Number.isSafeInteger(approved.totals.total) ||
        !Number.isSafeInteger(received.totals.total) ||
        !Number.isSafeInteger(disputed.totals.total)
      ) {
        return fail({
          message: t("errors.server.description"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }

      const sortSuppliers = (groups: Map<string, Supplier>): Supplier[] =>
        [...groups.values()].toSorted(
          (a, b) =>
            b.totals.total - a.totals.total ||
            a.supplier.localeCompare(b.supplier, locale) ||
            a.key.localeCompare(b.key),
        );
      return success({
        reportCompanyId: company.id,
        reportCompanyName: company.name,
        reportCurrency: currency,
        reportDate,
        balancesAsOf,
        approved: {
          suppliers: sortSuppliers(approved.suppliers),
          totals: approved.totals,
        },
        received: {
          suppliers: sortSuppliers(received.suppliers),
          totals: received.totals,
        },
        disputed: {
          suppliers: sortSuppliers(disputed.suppliers),
          totals: disputed.totals,
        },
      });
    } catch (error) {
      logger.error(
        "Error computing supplier payables aging",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
