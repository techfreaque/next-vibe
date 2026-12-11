/**
 * Purchasing Dashboard Repository
 * Aggregates KPI counts for purchase orders and vendors
 */

import "server-only";

import {
  and,
  asc,
  countDistinct,
  desc,
  eq,
  gte,
  inArray,
  lt,
  lte,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { contactPartners } from "@/contacts/db";
import { getDocumentCompanies } from "@/finance/document-company-scope";
import { paymentBills } from "@/payment/db";
import { BillStatus } from "@/payment/enum";

import { purchaseOrderLines, purchaseOrders } from "../db";
import { PurchaseOrderStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import {
  loadVendorSpend,
  monthPeriod,
  toMoneyTotals,
  yearPeriod,
} from "../vendor/spend";
import type {
  PurchasingDashboardRequestOutput,
  PurchasingDashboardResponseOutput,
} from "./definition";

const paidSum = (rows: readonly { amount: number }[]): number =>
  rows.reduce((sum, row) => sum + row.amount, 0);

export class PurchasingDashboardRepository {
  static async getDashboard(
    userId: string,
    data: PurchasingDashboardRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<PurchasingDashboardResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const companies = await getDocumentCompanies(userId, data.companyId);
      if (data.companyId && !companies.length) {
        return fail({
          message: t("dashboard.get.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const companyIds = companies.map((company) => company.id);
      if (!companyIds.length) {
        return success({
          draftCount: 0,
          confirmedCount: 0,
          awaitingReceiptCount: 0,
          activeVendorCount: 0,
          dueThisWeekCount: 0,
          overdueDeliveryCount: 0,
          moneyByCurrency: [],
          deliveries: [],
          spendPeriodYear: data.year ?? new Date().getUTCFullYear(),
        });
      }

      const now = new Date();
      const today = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
      );
      const nextWeek = new Date(today.getTime() + 7 * 86_400_000);
      const monthStart = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
      );
      const orderScope = inArray(purchaseOrders.companyId, companyIds);
      const openOrder = inArray(purchaseOrders.status, [
        PurchaseOrderStatus.SENT,
        PurchaseOrderStatus.CONFIRMED,
        PurchaseOrderStatus.PARTIALLY_RECEIVED,
      ]);
      const year = data.year ?? now.getUTCFullYear();
      const period = yearPeriod(year);
      const month =
        year === now.getUTCFullYear()
          ? monthPeriod(year, now.getUTCMonth())
          : null;
      const [counts, vendors, openValues, settled, upcoming, spend, bills] =
        await Promise.all([
          db
            .select({
              draft:
                sql<number>`count(*) filter (where ${eq(purchaseOrders.status, PurchaseOrderStatus.DRAFT)})`.mapWith(
                  Number,
                ),
              confirmed:
                sql<number>`count(*) filter (where ${eq(purchaseOrders.status, PurchaseOrderStatus.CONFIRMED)})`.mapWith(
                  Number,
                ),
              awaiting:
                sql<number>`count(*) filter (where ${openOrder})`.mapWith(
                  Number,
                ),
              overdue:
                sql<number>`count(*) filter (where ${openOrder} and ${lt(purchaseOrders.expectedDeliveryDate, today)})`.mapWith(
                  Number,
                ),
              due: sql<number>`count(*) filter (where ${openOrder} and ${gte(purchaseOrders.expectedDeliveryDate, today)} and ${lt(purchaseOrders.expectedDeliveryDate, nextWeek)})`.mapWith(
                Number,
              ),
            })
            .from(purchaseOrders)
            .where(orderScope),
          db
            .select({ count: countDistinct(contactPartners.id) })
            .from(contactPartners)
            .where(
              and(
                inArray(contactPartners.companyId, companyIds),
                eq(contactPartners.isVendor, true),
                eq(contactPartners.isActive, true),
              ),
            ),
          db
            .select({
              currency: purchaseOrders.currency,
              amount:
                sql<number>`coalesce(sum(round(${purchaseOrderLines.lineTotal} * greatest(0, ${purchaseOrderLines.quantity} - ${purchaseOrderLines.quantityReceived}) / nullif(${purchaseOrderLines.quantity},0),4)),0)`.mapWith(
                  Number,
                ),
            })
            .from(purchaseOrders)
            .innerJoin(
              purchaseOrderLines,
              eq(purchaseOrderLines.poId, purchaseOrders.id),
            )
            .where(and(orderScope, openOrder))
            .groupBy(purchaseOrders.currency),
          db
            .select({
              currency: paymentBills.currency,
              amount: sql<number>`sum(${paymentBills.total})`.mapWith(Number),
            })
            .from(paymentBills)
            .where(
              and(
                inArray(paymentBills.companyId, companyIds),
                eq(paymentBills.status, BillStatus.PAID),
                gte(paymentBills.paidAt, monthStart),
                lte(paymentBills.paidAt, now),
              ),
            )
            .groupBy(paymentBills.currency),
          db
            .select({
              id: purchaseOrders.id,
              number: purchaseOrders.poNumber,
              supplier: contactPartners.name,
              expected: purchaseOrders.expectedDeliveryDate,
              currency: purchaseOrders.currency,
              total: purchaseOrders.total,
            })
            .from(purchaseOrders)
            .leftJoin(
              contactPartners,
              and(
                eq(contactPartners.id, purchaseOrders.vendorId),
                eq(contactPartners.companyId, purchaseOrders.companyId),
              ),
            )
            .where(and(orderScope, openOrder))
            .orderBy(
              asc(purchaseOrders.expectedDeliveryDate),
              desc(purchaseOrders.createdAt),
              asc(purchaseOrders.id),
            )
            .limit(6),
          loadVendorSpend({ companyIds, period }),
          db
            .select({
              id: paymentBills.id,
              vendorId: paymentBills.vendorId,
              supplierName: paymentBills.supplierName,
              vendorName: contactPartners.name,
              number: paymentBills.billNumber,
              date: paymentBills.billDate,
              currency: paymentBills.currency,
              total: paymentBills.total,
              status: paymentBills.status,
              yearCount: sql<number>`count(*) over ()`.mapWith(Number),
            })
            .from(paymentBills)
            .leftJoin(
              contactPartners,
              and(
                eq(contactPartners.id, paymentBills.vendorId),
                eq(contactPartners.companyId, paymentBills.companyId),
              ),
            )
            .where(
              and(
                inArray(paymentBills.companyId, companyIds),
                gte(paymentBills.billDate, period.from),
                lt(paymentBills.billDate, period.until),
              ),
            )
            .orderBy(desc(paymentBills.billDate), desc(paymentBills.createdAt))
            .limit(8),
        ]);
      const yearTotals = new Map<string, number>();
      const monthTotals = new Map<string, number>();
      for (const payment of spend.payments) {
        yearTotals.set(
          payment.currency,
          (yearTotals.get(payment.currency) ?? 0) + payment.amount,
        );
        if (
          month &&
          payment.bookedDate >= month.from.toISOString().slice(0, 10) &&
          payment.bookedDate < month.until.toISOString().slice(0, 10)
        ) {
          monthTotals.set(
            payment.currency,
            (monthTotals.get(payment.currency) ?? 0) + payment.amount,
          );
        }
      }
      const vendorNames = new Map(
        (spend.byVendor.size
          ? await db
              .select({
                id: contactPartners.id,
                name: contactPartners.name,
              })
              .from(contactPartners)
              .where(
                and(
                  inArray(contactPartners.companyId, companyIds),
                  eq(contactPartners.isVendor, true),
                  inArray(contactPartners.id, [...spend.byVendor.keys()]),
                ),
              )
          : []
        ).map((row) => [row.id, row.name]),
      );
      const topVendors = [...spend.byVendor.values()]
        .filter((row) => row.paidFromBank.length > 0 || row.billCount > 0)
        .toSorted(
          (a, b) =>
            paidSum(b.paidFromBank) - paidSum(a.paidFromBank) ||
            b.billCount - a.billCount,
        )
        .slice(0, 8)
        .map((row) => ({
          vendorId: row.vendorId,
          name: vendorNames.get(row.vendorId) ?? row.vendorId,
          paid: row.paidFromBank,
          billed: row.billTotals,
          billCount: row.billCount,
          paymentsWithoutBill: row.paymentsWithoutBill,
        }));
      const currencies = [
        ...new Set([
          ...companies.flatMap((company) =>
            company.currency ? [company.currency] : [],
          ),
          ...openValues.map((row) => row.currency),
          ...settled.map((row) => row.currency),
        ]),
      ].toSorted();
      return success({
        draftCount: counts[0]?.draft ?? 0,
        confirmedCount: counts[0]?.confirmed ?? 0,
        awaitingReceiptCount: counts[0]?.awaiting ?? 0,
        activeVendorCount: vendors[0]?.count ?? 0,
        dueThisWeekCount: counts[0]?.due ?? 0,
        overdueDeliveryCount: counts[0]?.overdue ?? 0,
        moneyByCurrency: currencies.map((currency) => ({
          currency,
          openValue:
            openValues.find((row) => row.currency === currency)?.amount ?? 0,
          settledBills:
            settled.find((row) => row.currency === currency)?.amount ?? 0,
        })),
        spendPeriodYear: year,
        spendYear: toMoneyTotals(yearTotals),
        spendMonth: month ? toMoneyTotals(monthTotals) : undefined,
        billCountYear: bills[0]?.yearCount ?? 0,
        bankPaymentCountYear: spend.payments.length,
        paymentsWithoutBillYear: spend.payments.filter((row) => !row.billId)
          .length,
        topVendors,
        recentBills: bills.map((row) => ({
          id: row.id,
          vendorId: row.vendorId,
          supplier: row.vendorName ?? row.supplierName,
          number: row.number,
          date: row.date.toISOString(),
          currency: row.currency,
          total: row.total,
          status: row.status,
        })),
        deliveries: upcoming.map((row) => ({
          ...row,
          expected: row.expected?.toISOString() ?? null,
          overdue: row.expected !== null && row.expected < today,
        })),
      });
    } catch (error) {
      logger.error("Failed to load purchasing dashboard", parseError(error));
      return fail({
        message: t("dashboard.get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
