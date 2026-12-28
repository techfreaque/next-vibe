/**
 * Pricelist Item Add Repository
 * A rule carries exactly one of a fixed price or a discount. The end date
 * includes the whole day.
 */

import "server-only";

import { eq } from "drizzle-orm";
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

import { salesPricelistItems } from "../../../../db";
import { validSalesReferences } from "../../../../order/shared/orders";
import { scopedTranslation } from "../../../i18n";
import {
  authorizePricelist,
  pricelistItemSummary,
} from "../../../shared/access";
import type {
  PricelistItemAddRequestOutput,
  PricelistItemAddResponseOutput,
} from "./definition";

const DAY_MS = 86_400_000;

export class PricelistItemAddRepository {
  static async addItem(
    userId: string,
    pricelistId: string,
    data: PricelistItemAddRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PricelistItemAddResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const hasFixed = data.fixedPrice !== undefined;
      const hasDiscount = data.discountPercent !== undefined;
      if (hasFixed === hasDiscount) {
        return fail({
          message: t("errors.priceOrDiscount"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const validTo = data.validTo
        ? new Date(data.validTo.getTime() + DAY_MS - 1)
        : null;
      if (data.validFrom && validTo && validTo < data.validFrom) {
        return fail({
          message: t("errors.validity"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const access = await authorizePricelist(
        pricelistId,
        userId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      const { pricelist } = access.data;
      if (!pricelist.isActive) {
        return fail({
          message: t("errors.archived"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const result = await db.transaction(async (tx) => {
        if (
          data.productId &&
          !(await validSalesReferences(tx, pricelist.companyId, userId, {
            productIds: [data.productId],
          }))
        ) {
          return null;
        }
        const [item] = await tx
          .insert(salesPricelistItems)
          .values({
            pricelistId: pricelist.id,
            productId: data.productId ?? null,
            minQuantity: data.minQuantity,
            fixedPrice: data.fixedPrice ?? null,
            discountPercent: data.discountPercent ?? null,
            validFrom: data.validFrom ?? null,
            validTo,
            sortOrder: data.sortOrder,
          })
          .returning();
        if (!item) {
          return null;
        }
        const [product] = item.productId
          ? await tx
              .select({ name: catalogProducts.name })
              .from(catalogProducts)
              .where(eq(catalogProducts.id, item.productId))
          : [];
        return { item, productName: product?.name ?? null };
      });
      if (!result) {
        return fail({
          message: t("errors.productNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      logger.info("Pricelist item added", {
        pricelistId: pricelist.id,
        itemId: result.item.id,
      });
      return success({
        item: pricelistItemSummary(result.item, result.productName),
      });
    } catch (error) {
      logger.error("Failed to add pricelist item", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
