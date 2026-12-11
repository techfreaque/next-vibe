/**
 * Vendor Price List Repository
 * Prices of the company's vendors with vendor and product names, newest
 * product first; archived prices only on request.
 */

import "server-only";

import { and, asc, desc, eq, ilike, or } from "drizzle-orm";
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
import { contactPartners } from "@/contacts/db";
import { catalogProducts } from "@/products/db";

import { purchasingVendorPrices } from "../../db";
import { scopedTranslation } from "../i18n";
import { calendarDay } from "../pick";
import { canWritePurchasing, resolveCompany } from "../shared";
import type {
  VendorPriceListRequestOutput,
  VendorPriceListResponseOutput,
} from "./definition";

function escapeLike(value: string): string {
  return value.replaceAll(/[\\%_]/gu, (match) => `\\${match}`);
}

export class VendorPriceListRepository {
  static async listPrices(
    userId: string,
    data: VendorPriceListRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<VendorPriceListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await resolveCompany(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      if (!access.data) {
        return success({
          selectedCompanyId: null,
          canWrite: false,
          prices: [],
        });
      }
      const { companyId, role } = access.data;
      const today = calendarDay(new Date());
      const term = data.search ? `%${escapeLike(data.search)}%` : undefined;
      const rows = await db
        .select({
          id: purchasingVendorPrices.id,
          vendorId: purchasingVendorPrices.vendorId,
          vendorName: contactPartners.name,
          productId: purchasingVendorPrices.productId,
          productName: catalogProducts.name,
          vendorProductCode: purchasingVendorPrices.vendorProductCode,
          vendorProductName: purchasingVendorPrices.vendorProductName,
          price: purchasingVendorPrices.price,
          currency: purchasingVendorPrices.currency,
          minQuantity: purchasingVendorPrices.minQuantity,
          leadTimeDays: purchasingVendorPrices.leadTimeDays,
          isPreferred: purchasingVendorPrices.isPreferred,
          validFrom: purchasingVendorPrices.validFrom,
          validTo: purchasingVendorPrices.validTo,
          isActive: purchasingVendorPrices.isActive,
        })
        .from(purchasingVendorPrices)
        .innerJoin(
          contactPartners,
          eq(contactPartners.id, purchasingVendorPrices.vendorId),
        )
        .leftJoin(
          catalogProducts,
          eq(catalogProducts.id, purchasingVendorPrices.productId),
        )
        .where(
          and(
            eq(purchasingVendorPrices.companyId, companyId),
            data.includeArchived
              ? undefined
              : eq(purchasingVendorPrices.isActive, true),
            data.productId
              ? eq(purchasingVendorPrices.productId, data.productId)
              : undefined,
            data.vendorId
              ? eq(purchasingVendorPrices.vendorId, data.vendorId)
              : undefined,
            term
              ? or(
                  ilike(contactPartners.name, term),
                  ilike(catalogProducts.name, term),
                  ilike(purchasingVendorPrices.vendorProductCode, term),
                  ilike(purchasingVendorPrices.vendorProductName, term),
                )
              : undefined,
          ),
        )
        .orderBy(
          asc(catalogProducts.name),
          desc(purchasingVendorPrices.isPreferred),
          asc(contactPartners.name),
          asc(purchasingVendorPrices.minQuantity),
        )
        .limit(1000);
      return success({
        selectedCompanyId: companyId,
        canWrite: canWritePurchasing(role),
        prices: rows.map((row) => ({
          ...row,
          productName: row.productName ?? row.vendorProductName ?? "",
          validFrom: row.validFrom ? calendarDay(row.validFrom) : null,
          validTo: row.validTo ? calendarDay(row.validTo) : null,
          isExpired:
            row.isActive &&
            row.validTo !== null &&
            calendarDay(row.validTo) < today,
        })),
      });
    } catch (error) {
      logger.error("Failed to list vendor prices", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
