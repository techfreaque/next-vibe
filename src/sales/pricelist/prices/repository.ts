/**
 * Prices Repository
 * The unit prices a document would get on save, so forms can show them first.
 */

import "server-only";

import { and, eq, inArray } from "drizzle-orm";
import {
  type CountryLanguage,
  CurrenciesArr,
} from "next-vibe/core/i18n/core/config";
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
import { catalogProducts } from "@/products/db";

import { salesPricelists } from "../../db";
import { scopedTranslation } from "../i18n";
import { authorizePricelistCompany } from "../shared/access";
import {
  PriceSource,
  productInScope,
  resolveUnitPrice,
} from "../shared/pricing";
import type { PricesRequestOutput, PricesResponseOutput } from "./definition";

export class PricesRepository {
  static async prices(
    userId: string,
    data: PricesRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PricesResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await authorizePricelistCompany(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      const { companyId } = access.data;
      const [company] = await db
        .select({ currency: companies.currency })
        .from(companies)
        .where(eq(companies.id, companyId))
        .limit(1);
      const currency =
        data.currency ??
        CurrenciesArr.find((code) => code === company?.currency) ??
        "EUR";
      const products = await db
        .select({ id: catalogProducts.id, name: catalogProducts.name })
        .from(catalogProducts)
        .where(
          and(
            inArray(
              catalogProducts.id,
              data.items.map((item) => item.productId),
            ),
            productInScope({ companyId, userId }),
          ),
        );
      const names = new Map(products.map((row) => [row.id, row.name]));
      const lists = await db
        .select({ id: salesPricelists.id, name: salesPricelists.name })
        .from(salesPricelists)
        .where(eq(salesPricelists.companyId, companyId));
      const listNames = new Map(lists.map((row) => [row.id, row.name]));
      const prices: PricesResponseOutput["prices"] = [];
      for (const item of data.items) {
        const price = await resolveUnitPrice(db, {
          companyId,
          userId,
          partnerId: data.partnerId,
          pricelistId: data.pricelistId,
          productId: item.productId,
          quantity: item.quantity,
          currency,
        });
        prices.push({
          productId: item.productId,
          productName: names.get(item.productId) ?? null,
          quantity: item.quantity,
          unitPrice: price?.unitPrice ?? null,
          pricelistName:
            price?.pricelistId && price.source !== PriceSource.LIST_PRICE
              ? (listNames.get(price.pricelistId) ?? null)
              : null,
        });
      }
      return success({ priceCurrency: currency, prices });
    } catch (error) {
      logger.error("Failed to read prices", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
