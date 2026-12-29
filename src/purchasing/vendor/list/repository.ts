/**
 * Vendor List Repository
 * Lists vendors for a company (or all user's companies when companyId is absent)
 */

import "server-only";

import { and, asc, eq, ilike, inArray, isNull, or, sql } from "drizzle-orm";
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

import {
  activeCompanyOperationsMembership,
  companies,
  companyMembers,
} from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";
import { documentSearchPattern } from "@/finance/document-list";

import { scopedTranslation } from "../../i18n";
import { loadVendorSpend, type MoneyTotal, yearPeriod } from "../spend";
import { VENDOR_LIST_MAX } from "./constants";
import type { VendorListGetRequestOutput } from "./definition";

interface VendorRow {
  id: string;
  name: string;
  code: string | null;
  email: string | null;
  phone: string | null;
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
  /** Paid from the bank this year, or billed when no payment is known. */
  paid: number | null;
  paidCurrency: string;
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
  const rows = vendors.map((vendor) => {
    const spend = byVendor.get(vendor.id);
    const totals = spend?.paidFromBank.length
      ? spend.paidFromBank
      : (spend?.billTotals ?? []);
    const main = totals.toSorted((a, b) => b.amount - a.amount)[0];
    return {
      ...vendor,
      paid: main?.amount ?? null,
      paidCurrency: main?.currency ?? vendor.defaultCurrency,
      billCount: spend?.billCount ?? 0,
      billTotals: spend?.billTotals ?? [],
      paidFromBank: spend?.paidFromBank ?? [],
      paymentsWithoutBill: spend?.paymentsWithoutBill ?? 0,
      lastBillDate: spend?.lastBillDate ?? null,
    };
  });
  // Who gets the most money stands first.
  return rows.toSorted(
    (a, b) =>
      (b.paid ?? 0) - (a.paid ?? 0) ||
      b.billCount - a.billCount ||
      a.name.localeCompare(b.name),
  );
}

/** The named company, or every active company the person belongs to. */
async function readableCompanies(
  companyId: string | undefined,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<string[]>> {
  if (companyId) {
    const auth = await CompanyAuthRepository.requireMember(
      userId,
      companyId,
      CompanyMemberRole.VIEWER,
      logger,
      locale,
    );
    return auth.success ? success([companyId]) : auth;
  }
  const rows = await db
    .select({ companyId: companyMembers.companyId })
    .from(companyMembers)
    .innerJoin(companies, eq(companies.id, companyMembers.companyId))
    .where(
      and(
        eq(companyMembers.userId, userId),
        activeCompanyOperationsMembership(),
        // Deactivated companies stay out of "all my companies" lists.
        eq(companies.isActive, true),
      ),
    );
  return success(rows.map((row) => row.companyId));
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
      const companyIds = await readableCompanies(
        data.companyId,
        userId,
        logger,
        locale,
      );
      if (!companyIds.success) {
        return companyIds;
      }
      if (companyIds.data.length === 0) {
        return success({ vendors: [], spendYear: year });
      }
      const search = data.search?.trim();
      const term = search ? documentSearchPattern(search) : undefined;
      const vendors = await db
        .select({
          id: contactPartners.id,
          name: contactPartners.name,
          code: contactPartners.code,
          email: contactPartners.email,
          phone: contactPartners.phone,
          vatNumber: contactPartners.vatNumber,
          defaultCurrency: sql<string>`coalesce(${contactPartners.defaultCurrency}, 'EUR')`,
          defaultPaymentTermsDays: contactPartners.vendorPaymentTermsDays,
          isActive: contactPartners.isActive,
          createdAt: contactPartners.createdAt,
        })
        .from(contactPartners)
        .where(
          and(
            inArray(contactPartners.companyId, companyIds.data),
            eq(contactPartners.isVendor, true),
            isNull(contactPartners.parentId),
            data.isActive === undefined
              ? undefined
              : eq(contactPartners.isActive, data.isActive),
            term
              ? or(
                  ilike(contactPartners.name, term),
                  ilike(contactPartners.code, term),
                  ilike(contactPartners.email, term),
                  ilike(contactPartners.phone, term),
                  ilike(contactPartners.vatNumber, term),
                )
              : undefined,
          ),
        )
        .orderBy(asc(contactPartners.name), asc(contactPartners.id))
        .limit(VENDOR_LIST_MAX);

      return success({
        vendors: await withSpend(vendors, companyIds.data, year),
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
