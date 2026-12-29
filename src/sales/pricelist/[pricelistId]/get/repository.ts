/**
 * Pricelist Get Repository
 * Rules sorted the way price resolution checks them: product rules first,
 * then the highest from-quantity, then the sort order.
 */

import "server-only";

import { eq, inArray } from "drizzle-orm";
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
import { catalogProducts } from "@/products/db";

import { salesPricelistItems } from "../../../db";
import { scopedTranslation } from "../../i18n";
import {
  authorizePricelist,
  canWritePricelists,
  pricelistItemSummary,
  pricelistSummary,
} from "../../shared/access";
import type { PricelistGetResponseOutput } from "./definition";

export class PricelistGetRepository {
  static async getPricelist(
    userId: string,
    pricelistId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PricelistGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await authorizePricelist(
        pricelistId,
        userId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      const { pricelist, role } = access.data;
      const items = await db
        .select()
        .from(salesPricelistItems)
        .where(eq(salesPricelistItems.pricelistId, pricelist.id));
      items.sort(
        (left, right) =>
          Number(right.productId !== null) - Number(left.productId !== null) ||
          (left.productId ?? "").localeCompare(right.productId ?? "") ||
          right.minQuantity - left.minQuantity ||
          left.sortOrder - right.sortOrder,
      );
      const productIds = [
        ...new Set(
          items.flatMap((item) => (item.productId ? [item.productId] : [])),
        ),
      ];
      const products = productIds.length
        ? await db
            .select({ id: catalogProducts.id, name: catalogProducts.name })
            .from(catalogProducts)
            .where(inArray(catalogProducts.id, productIds))
        : [];
      const names = new Map(products.map((row) => [row.id, row.name]));
      return success({
        canWrite: canWritePricelists(role) && pricelist.isActive,
        pricelist: pricelistSummary(pricelist),
        items: items.map((item) =>
          pricelistItemSummary(
            item,
            item.productId ? (names.get(item.productId) ?? null) : null,
          ),
        ),
      });
    } catch (error) {
      logger.error("Failed to load pricelist", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
