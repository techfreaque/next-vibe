/**
 * Catalog Product Update Repository
 * Updates fields on an existing catalog product
 */

import { and, eq, sql } from "drizzle-orm";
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

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { categoryInScope } from "@/products/category/shared/scope";

import { catalogProducts } from "../../../db";
import type { CatalogUpdateRequestOutput } from "./definition";
import { scopedTranslation } from "./i18n";

export class CatalogUpdateRepository {
  static async updateProduct(
    productId: string,
    userId: string,
    data: CatalogUpdateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<{ result: { id: string; name: string } }>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const { fields } = data;

      // Read the product's companyId for auth check
      // Company products belong to the company: its admins manage them,
      // whoever created them. Personal products only their owner.
      const [existing] = await db
        .select({
          companyId: catalogProducts.companyId,
          ownerUserId: catalogProducts.ownerUserId,
          currency: catalogProducts.currency,
        })
        .from(catalogProducts)
        .where(eq(catalogProducts.id, productId))
        .limit(1);

      if (
        !existing ||
        (!existing.companyId && existing.ownerUserId !== userId)
      ) {
        return fail({
          message: t("patch.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      // Verify ADMIN+ company membership when product belongs to a company
      if (existing.companyId) {
        const authResult = await CompanyAuthRepository.requireMember(
          userId,
          existing.companyId,
          CompanyMemberRole.ADMIN,
          logger,
          locale,
        );
        if (!authResult.success) {
          return authResult;
        }
      }

      if (!fields || Object.keys(fields).length === 0) {
        return fail({
          message: t("patch.errors.validation.title"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const updateValues: Partial<typeof catalogProducts.$inferInsert> = {};

      if (fields.name !== undefined) {
        updateValues.name = fields.name;
      }
      if (fields.productDescription !== undefined) {
        updateValues.description = fields.productDescription;
      }
      if (fields.sku !== undefined) {
        updateValues.sku = fields.sku;
      }
      if (fields.ean !== undefined) {
        updateValues.ean = fields.ean;
      }
      if (fields.type !== undefined) {
        updateValues.type = fields.type;
      }
      if (fields.unit !== undefined) {
        updateValues.unit = fields.unit;
      }
      if (fields.basePrice !== undefined) {
        updateValues.basePrice = fields.basePrice;
      }
      if (fields.purchasePrice !== undefined) {
        if (
          fields.purchasePriceCurrency &&
          fields.purchasePriceCurrency !==
            (fields.currency ?? existing.currency)
        ) {
          return fail({
            message: t("patch.purchasePrice.currencyChanged"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        updateValues.purchasePrice = fields.purchasePrice;
      }
      if (fields.currency !== undefined) {
        updateValues.currency = fields.currency;
      }
      if (fields.defaultTaxRate !== undefined) {
        updateValues.defaultTaxRate = fields.defaultTaxRate;
      }
      if (fields.categoryId !== undefined) {
        if (
          !(await categoryInScope(
            fields.categoryId,
            existing.companyId,
            userId,
          ))
        ) {
          return fail({
            message: t("patch.errors.validation.title"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        updateValues.categoryId = fields.categoryId;
      }
      if (fields.imageUrl !== undefined) {
        updateValues.imageUrl = fields.imageUrl;
      }
      if (fields.isActive !== undefined) {
        updateValues.isActive = fields.isActive;
      }

      const [product] = await db
        .update(catalogProducts)
        .set({
          ...updateValues,
          purchasePrice:
            updateValues.purchasePrice ??
            (fields.currency === undefined
              ? undefined
              : sql`case when ${catalogProducts.currency} = ${fields.currency}
                  then ${catalogProducts.purchasePrice} end`),
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(catalogProducts.id, productId),
            updateValues.purchasePrice === undefined
              ? undefined
              : eq(catalogProducts.currency, existing.currency),
          ),
        )
        .returning({ id: catalogProducts.id, name: catalogProducts.name });

      if (!product) {
        return fail({
          message: t("patch.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      return success({ result: { id: product.id, name: product.name } });
    } catch (error) {
      logger.error("Error updating catalog product", parseError(error));
      return fail({
        message: t("patch.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
