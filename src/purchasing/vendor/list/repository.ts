/**
 * Vendor List Repository
 * Lists vendors for a company (or all user's companies when companyId is absent)
 */

import "server-only";

import { and, eq, inArray } from "drizzle-orm";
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

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { purchasingVendors } from "../../db";
import { scopedTranslation } from "../../i18n";
import { backfillVendorPartners } from "../partner-sync";
import { loadVendorSpend, type MoneyTotal, yearPeriod } from "../spend";
import type { VendorListGetRequestOutput } from "./definition";

interface VendorRow {
  id: string;
  name: string;
  code: string | null;
  email: string | null;
  vatNumber: string | null;
  defaultCurrency: string;
  defaultPaymentTermsDays: number | null;
  isActive: boolean;
  createdAt: Date;
}

type VendorWithSpend = VendorRow & {
  billCount: number;
  billTotals: MoneyTotal[];
  paidFromBank: MoneyTotal[];
  paymentsWithoutBill: number;
  lastBillDate: Date | null;
};

/** Bills and bank payments of the year, read from the books' own tables. */
async function withSpend(
  vendors: VendorRow[],
  companyIds: string[],
  year: number,
): Promise<VendorWithSpend[]> {
  const { byVendor } = await loadVendorSpend({
    companyIds,
    period: yearPeriod(year),
  });
  return vendors.map((vendor) => {
    const spend = byVendor.get(vendor.id);
    return {
      ...vendor,
      billCount: spend?.billCount ?? 0,
      billTotals: spend?.billTotals ?? [],
      paidFromBank: spend?.paidFromBank ?? [],
      paymentsWithoutBill: spend?.paymentsWithoutBill ?? 0,
      lastBillDate: spend?.lastBillDate ?? null,
    };
  });
}

export class VendorListRepository {
  static async listVendors(
    data: VendorListGetRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<
    ResponseType<{
      vendors: VendorWithSpend[];
      spendYear: number;
    }>
  > {
    const { t } = scopedTranslation.scopedT(locale);
    const year = data.year ?? new Date().getUTCFullYear();

    try {
      if (data.companyId) {
        // Single company — verify membership
        const authResult = await CompanyAuthRepository.requireMember(
          userId,
          data.companyId,
          CompanyMemberRole.VIEWER,
          logger,
          locale,
        );
        if (!authResult.success) {
          return authResult;
        }
        // One-off, idempotent: link older vendors to the contact master.
        await backfillVendorPartners([data.companyId], logger);

        const vendors = await db
          .select({
            id: purchasingVendors.id,
            name: purchasingVendors.name,
            code: purchasingVendors.code,
            email: purchasingVendors.email,
            vatNumber: purchasingVendors.vatNumber,
            defaultCurrency: purchasingVendors.defaultCurrency,
            defaultPaymentTermsDays: purchasingVendors.defaultPaymentTermsDays,
            isActive: purchasingVendors.isActive,
            createdAt: purchasingVendors.createdAt,
          })
          .from(purchasingVendors)
          .where(eq(purchasingVendors.companyId, data.companyId));

        return success({
          vendors: await withSpend(vendors, [data.companyId], year),
          spendYear: year,
        });
      }

      // No companyId — return vendors for all companies the user is a member of
      const memberRows = await db
        .select({ companyId: companyMembers.companyId })
        .from(companyMembers)
        .innerJoin(companies, eq(companies.id, companyMembers.companyId))
        .where(
          and(
            eq(companyMembers.userId, userId),
            eq(companyMembers.isActive, true),
            // Deactivated companies stay out of "all my companies" lists.
            eq(companies.isActive, true),
          ),
        );

      const companyIds = memberRows.map((r) => r.companyId);
      if (companyIds.length === 0) {
        return success({ vendors: [], spendYear: year });
      }
      await backfillVendorPartners(companyIds, logger);

      const vendors = await db
        .select({
          id: purchasingVendors.id,
          name: purchasingVendors.name,
          code: purchasingVendors.code,
          email: purchasingVendors.email,
          vatNumber: purchasingVendors.vatNumber,
          defaultCurrency: purchasingVendors.defaultCurrency,
          defaultPaymentTermsDays: purchasingVendors.defaultPaymentTermsDays,
          isActive: purchasingVendors.isActive,
          createdAt: purchasingVendors.createdAt,
        })
        .from(purchasingVendors)
        .where(inArray(purchasingVendors.companyId, companyIds));

      return success({
        vendors: await withSpend(vendors, companyIds, year),
        spendYear: year,
      });
    } catch (error) {
      logger.error("Failed to list vendors", parseError(error));
      return fail({
        message: t("vendorList.get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
