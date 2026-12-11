/**
 * Vendor Get Repository
 * Retrieves a single vendor by ID
 */

import "server-only";

import { and, desc, eq, inArray, sql } from "drizzle-orm";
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

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";
import { paymentBills } from "@/payment/db";
import { taxRates } from "@/tax/db";

import { purchaseOrders } from "../../../db";
import { PurchaseOrderStatus } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { loadVendorSpend, yearPeriod } from "../../spend";
import type { VendorGetResponseOutput } from "./definition";

export class VendorGetRepository {
  static async getVendor(
    vendorId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<VendorGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const [vendor] = await db
        .select()
        .from(contactPartners)
        .where(
          and(
            eq(contactPartners.id, vendorId),
            eq(contactPartners.isVendor, true),
          ),
        )
        .limit(1);

      if (!vendor) {
        return fail({
          message: t("vendorGet.get.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const authResult = await CompanyAuthRepository.requireMember(
        userId,
        vendor.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!authResult.success) {
        return fail({
          message: t("vendorGet.get.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      const year = new Date().getUTCFullYear();
      // Lists reach back to the start of last year; totals are this year.
      const listPeriod = {
        from: yearPeriod(year - 1).from,
        until: yearPeriod(year).until,
      };
      const [[company], [orders], [taxRate], spend, bills, yearSpend] =
        await Promise.all([
          db
            .select({ name: companies.name })
            .from(companies)
            .where(eq(companies.id, vendor.companyId)),
          db
            .select({
              orderCount: sql<number>`count(*)::int`,
              receivingCount: sql<number>`count(*) filter (where ${inArray(purchaseOrders.status, [PurchaseOrderStatus.SENT, PurchaseOrderStatus.CONFIRMED, PurchaseOrderStatus.PARTIALLY_RECEIVED])})::int`,
            })
            .from(purchaseOrders)
            .where(
              and(
                eq(purchaseOrders.companyId, vendor.companyId),
                eq(purchaseOrders.vendorId, vendor.id),
              ),
            ),
          vendor.defaultTaxRateId
            ? db
                .select({ name: taxRates.name })
                .from(taxRates)
                .where(
                  and(
                    eq(taxRates.id, vendor.defaultTaxRateId),
                    eq(taxRates.companyId, vendor.companyId),
                  ),
                )
            : Promise.resolve([]),
          loadVendorSpend({
            companyIds: [vendor.companyId],
            period: listPeriod,
            vendorId: vendor.id,
          }),
          db
            .select({
              id: paymentBills.id,
              number: paymentBills.billNumber,
              date: paymentBills.billDate,
              currency: paymentBills.currency,
              total: paymentBills.total,
              status: paymentBills.status,
            })
            .from(paymentBills)
            .where(
              and(
                eq(paymentBills.companyId, vendor.companyId),
                eq(paymentBills.vendorId, vendor.id),
              ),
            )
            .orderBy(desc(paymentBills.billDate), desc(paymentBills.createdAt))
            .limit(100),
          loadVendorSpend({
            companyIds: [vendor.companyId],
            period: yearPeriod(year),
            vendorId: vendor.id,
          }),
        ]);
      const summary = yearSpend.byVendor.get(vendor.id);

      return success({
        result: {
          id: vendor.id,
          companyId: vendor.companyId,
          companyName: company?.name,
          orderCount: orders?.orderCount ?? 0,
          receivingCount: orders?.receivingCount ?? 0,
          spendYear: year,
          billCountYear: summary?.billCount ?? 0,
          billTotalsYear: summary?.billTotals ?? [],
          paidFromBankYear: summary?.paidFromBank ?? [],
          paymentsWithoutBillYear: summary?.paymentsWithoutBill ?? 0,
          bills: bills.map((row) => ({
            id: row.id,
            number: row.number,
            date: row.date.toISOString(),
            currency: row.currency,
            total: row.total,
            status: row.status,
          })),
          bankPayments: spend.payments
            .toSorted((a, b) => b.bookedDate.localeCompare(a.bookedDate))
            .slice(0, 100)
            .map((row) => ({
              id: row.id,
              bookedDate: row.bookedDate,
              amount: row.amount,
              currency: row.currency,
              text: [row.counterparty, row.description]
                .filter(Boolean)
                .join(" · "),
              billId: row.billId,
            })),
          name: vendor.name,
          code: vendor.code,
          email: vendor.email,
          phone: vendor.phone,
          website: vendor.website,
          vatNumber: vendor.vatNumber,
          taxId: vendor.taxId,
          addressLine1: vendor.addressLine1,
          addressLine2: vendor.addressLine2,
          city: vendor.city,
          region: vendor.region,
          postalCode: vendor.postalCode,
          country: vendor.country,
          defaultCurrency: vendor.defaultCurrency ?? "EUR",
          defaultPaymentTermsDays: vendor.vendorPaymentTermsDays,
          reverseChargeServices: vendor.reverseChargeServices,
          bankCounterpartyNames: vendor.bankCounterpartyNames,
          defaultTaxRateId: vendor.defaultTaxRateId,
          defaultTaxRateName: taxRate?.name ?? null,
          isActive: vendor.isActive,
          notes: vendor.notes,
          createdAt: vendor.createdAt,
          updatedAt: vendor.updatedAt,
        },
      });
    } catch (error) {
      logger.error("Failed to get vendor", parseError(error));
      return fail({
        message: t("vendorGet.get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
